import Fastify from 'fastify';
import { verify_password, get_user_idAndTokenVersion, get_token_version } from './utils.js';
import Jwt from 'jsonwebtoken';
import 'dotenv/config';
import cookie from '@fastify/cookie';
const jwt = Jwt;
const server = Fastify({
    logger: true
});
// Main route
const setupRoutes = () => {
    server.post('/login', async (request, reply) => {
        const { email, password } = request.body;
        if (!email)
            return reply.code(400).send({ error: 'email required' });
        if (!password)
            return reply.code(400).send({ error: 'password required' });
        //verify password and email
        const response = await verify_password(email, password);
        if (!response.valid) {
            return reply.code(403).send({ error: response.error || "Wrong password or email" });
        }
        //get the id of the user for the payload
        const data = await get_user_idAndTokenVersion(email);
        if (!data)
            return reply.code(500).send({ error: "Issue while getting user id" });
        // creating refresh and access jwt
        const userPayload = { sub: data.id, version: data.token_version };
        const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
        const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
        if (!accessTokenSecret || !refreshTokenSecret) {
            request.log.error('ACCESS_TOKEN_SECRET || REFRESH_TOKEN_SECRET  is not set in environment variables');
            return reply.code(500).send({ error: 'internal_error', message: 'Server misconfiguration' });
        }
        const accessToken = jwt.sign({ sub: data.id }, accessTokenSecret, {
            algorithm: 'HS256',
            expiresIn: '1m'
        });
        const refreshToken = jwt.sign(userPayload, refreshTokenSecret, {
            algorithm: 'HS256',
            expiresIn: '7d'
        });
        // Set HTTP-only cookie
        reply.setCookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: false, // set to false only in local dev without HTTPS
            sameSite: 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60 // 7 days
        });
        return reply.code(200).send({ 'access_token': accessToken }); // optional (can remove if you don’t want JS access)
    });
    server.post('/jwt_check', async (req, reply) => {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return reply.code(401).send({ error: "unauthorized", message: "No token provided" });
        }
        const token = authHeader.split(" ")[1]; // on récupère le token après "Bearer"
        const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
        if (!accessTokenSecret) {
            req.log.error("ACCESS_TOKEN_SECRET is not set in environment variables");
            return reply.code(500).send({ error: "internal_error", message: "Server misconfiguration" });
        }
        try {
            const payload = jwt.verify(token, accessTokenSecret);
            return reply.code(200).send({ id: payload.sub, version: payload.version });
        }
        catch (err) {
            return reply.code(403).send({ error: "forbidden", message: "Invalid token" });
        }
    });
    server.post('/refresh', async (req, res) => {
        const refreshToken = req.cookies?.refresh_token;
        const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
        const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
        if (!refreshTokenSecret || !accessTokenSecret) {
            req.log.error("ACCESS_TOKEN_SECRET or REFRESH_TOKEN_SECRET is not set");
            return res.code(500).send({ error: "internal_error", message: "Server misconfiguration" });
        }
        if (!refreshToken) {
            return res.code(401).send({ error: "unauthorized", message: "No refresh token provided" });
        }
        try {
            const payload = jwt.verify(refreshToken, refreshTokenSecret);
            //get the version
            const version = await get_token_version(payload.sub);
            if (!version || version !== payload.version)
                return res.code(403).send({ error: "forbidden", message: "Invalid verion token" });
            // Créer un nouvel access token
            const newAccessToken = jwt.sign({ sub: payload.sub }, accessTokenSecret, {
                algorithm: "HS256",
                expiresIn: "15m",
            });
            return res.code(200).send({ accessToken: newAccessToken });
        }
        catch (err) {
            return res.code(403).send({ error: "forbidden", message: "Invalid refresh token" });
        }
    });
    server.post('/logout', async (req, reply) => {
        const refreshToken = req.cookies?.refresh_token;
        const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
        const payload = jwt.verify(refreshToken, refreshTokenSecret);
        const response = await fetch("http://users:3000/modifyUserTokenVersion", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: payload.sub }),
        });
        reply.clearCookie('refresh_token', {
            path: '/'
        });
        return reply.code(200).send({ message: 'Logged out' });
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
