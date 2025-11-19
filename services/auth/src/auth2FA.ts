import { FastifyInstance } from 'fastify';
import { getPasswordHash, getUserIdByEmail, save2FACode, verify2FACode, clear2FACode, addAuthData } from './db.js';
import { hashPassword, verifyPassword } from './authUtils.js';
import { generateCode, sendEmail } from './email.js';
import { get_user_idAndTokenVersion } from './utils.js';
import Jwt from 'jsonwebtoken';

const jwt = Jwt;

export function setup2FARoutes(server: FastifyInstance) {
  
  // Route pour créer des données d'authentification (utilisée lors de l'inscription)
  server.post('/auth/create', async (request, reply) => {
    interface CreateAuthBody {
      user_id?: number;
      email?: string;
      password?: string;
    }

    const { user_id, email, password } = request.body as CreateAuthBody;

    if (!user_id) return reply.code(400).send({ error: 'user_id required' });
    if (!email) return reply.code(400).send({ error: 'email required' });
    if (!password) return reply.code(400).send({ error: 'password required' });

    try {
      const passwordHash = await hashPassword(password);
      await addAuthData(user_id, email, passwordHash);
      return reply.code(201).send({ message: 'Auth data created successfully' });
    } catch (err: any) {
      if (err?.code === 'SQLITE_CONSTRAINT') {
        return reply.code(409).send({ error: 'auth_data_exists', message: 'Auth data already exists for this user' });
      }
      request.log.error(err);
      return reply.code(500).send({ error: 'internal_error', message: 'Could not create auth data' });
    }
  });

  // Route pour initier la connexion avec 2FA
  server.post('/auth/login_2fa', async (request, reply) => {
    interface Login2FABody {
      email?: string;
      password?: string;
    }

    const { email, password } = request.body as Login2FABody;

    if (!email) return reply.code(400).send({ error: 'email required' });
    if (!password) return reply.code(400).send({ error: 'password required' });

    // Vérifier le mot de passe dans notre base de données dédiée
    const passwordHash = await getPasswordHash(email);
    
    if (!passwordHash) {
      return reply.code(403).send({ error: 'Wrong password or email' });
    }

    const isValid = await verifyPassword(password, passwordHash);
    
    if (!isValid) {
      return reply.code(403).send({ error: 'Wrong password or email' });
    }

    // Générer et envoyer le code 2FA
    const code = generateCode();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5); // Code valide 5 minutes

    await save2FACode(email, code, expiresAt);

    // Envoyer l'email
    const emailSent = await sendEmail(email, code);

    if (!emailSent) {
      return reply.code(500).send({ error: 'Could not send email' });
    }

    return reply.code(200).send({ 
      message: '2FA code sent to your email',
      requires_2fa: true 
    });
  });

  // Route pour vérifier le code 2FA et obtenir les tokens
  server.post('/auth/verify_2fa', async (request, reply) => {
    interface Verify2FABody {
      email?: string;
      code?: string;
    }

    const { email, code } = request.body as Verify2FABody;

    if (!email) return reply.code(400).send({ error: 'email required' });
    if (!code) return reply.code(400).send({ error: 'code required' });

    // Vérifier le code 2FA
    const isValid = await verify2FACode(email, code);

    if (!isValid) {
      return reply.code(403).send({ error: 'Invalid or expired 2FA code' });
    }

    // Effacer le code 2FA après utilisation
    await clear2FACode(email);

    // Récupérer l'ID utilisateur et la version du token depuis le service users
    const data: { id?: number, token_version?: number, error?: string } | undefined = await get_user_idAndTokenVersion(email);
    
    if (!data || !data.id) {
      return reply.code(500).send({ error: "Issue while getting user id" });
    }

    // Créer les tokens JWT
    const userPayload = { sub: data.id, version: data.token_version };
    const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
    const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

    if (!accessTokenSecret || !refreshTokenSecret) {
      request.log.error('ACCESS_TOKEN_SECRET || REFRESH_TOKEN_SECRET is not set');
      return reply.code(500).send({ error: 'internal_error', message: 'Server misconfiguration' });
    }

    const accessToken = jwt.sign({ sub: data.id }, accessTokenSecret, {
      algorithm: 'HS256',
      expiresIn: '15m'
    });

    const refreshToken = jwt.sign(userPayload, refreshTokenSecret, {
      algorithm: 'HS256',
      expiresIn: '7d'
    });

    // Définir le cookie HTTP-only
    reply.setCookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60
    });

    return reply.code(200).send({ 
      access_token: accessToken,
      message: '2FA verification successful'
    });
  });

  // Route pour renvoyer un code 2FA
  server.post('/auth/resend_2fa', async (request, reply) => {
    interface Resend2FABody {
      email?: string;
    }

    const { email } = request.body as Resend2FABody;

    if (!email) return reply.code(400).send({ error: 'email required' });

    // Générer un nouveau code
    const code = generateCode();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5);

    await save2FACode(email, code, expiresAt);

    // Envoyer l'email
    const emailSent = await sendEmail(email, code);

    if (!emailSent) {
      return reply.code(500).send({ error: 'Could not send email' });
    }

    return reply.code(200).send({ message: '2FA code resent to your email' });
  });
}
