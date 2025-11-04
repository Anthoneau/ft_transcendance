import Fastify from 'fastify';
import Jwt from 'jsonwebtoken';
import 'dotenv/config';
import cookie from '@fastify/cookie';
const jwt = Jwt;
const server = Fastify({
    logger: true
});
// Main route
const setupRoutes = () => {
    server.get('/all', async (request, reply) => {
    });
    server.post('/login', async (request, reply) => {
        const { email, password } = request.body;
        if (!email)
            return reply.code(400).send({ error: 'email required' });
        if (!password)
            return reply.code(400).send({ error: 'password required' });
        // Dummy user lookup
        const userPayload = { sub: email };
        const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
        if (!accessTokenSecret) {
            request.log.error('ACCESS_TOKEN_SECRET is not set in environment variables');
            return reply.code(500).send({ error: 'internal_error', message: 'Server misconfiguration' });
        }
        const accessToken = jwt.sign(userPayload, accessTokenSecret, {
            algorithm: 'HS256',
            expiresIn: '15m'
        });
        // Set HTTP-only cookie
        reply.setCookie('access_token', accessToken, {
            httpOnly: true,
            secure: false, // set to false only in local dev without HTTPS
            sameSite: 'lax',
            path: '/',
            maxAge: 10 * 60 // x min
        });
        return reply.send({ accessToken }); // optional (can remove if you don’t want JS access)
    });
    server.post('/jwt_check', (req, reply) => {
        const token = req.cookies.access_token;
        const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
        if (!accessTokenSecret) {
            req.log.error('ACCESS_TOKEN_SECRET is not set in environment variables');
            return reply.code(500).send({ error: 'internal_error', message: 'Server misconfiguration' });
        }
        if (!token) {
            return reply.code(401).send({ error: 'unauthorized', message: 'No token provided' });
        }
        jwt.verify(token, accessTokenSecret, (err, user_email) => {
            if (err) {
                return reply.code(403).send({ error: 'forbidden', message: 'Invalid token' });
            }
            return reply.code(200).send({ email: user_email });
        });
    });
};
const startServer = async () => {
    try {
        await server.register(cookie);
        // If startServer is the only place you call it, also:
        await server.listen({
            port: 3000,
            host: '0.0.0.0'
        });
        server.log.info(`Server listening on port 3000`);
    }
    catch (err) {
        server.log.error(err);
    }
};
export { setupRoutes, startServer };
