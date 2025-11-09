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
    server.get('/', async (req, rep) => {
        return rep.code(200).send({ succes: true });
    });
    server.post('/login', async (request, reply) => {
        const { email, password } = request.body;
        if (!email)
            return reply.code(400).send({ error: 'email required' });
        if (!password)
            return reply.code(400).send({ error: 'password required' });
        //verify password and email
        //...
        const response = await fetch('http://users:3000/verify_password', {
            method: 'POST', // ✅ You must specify the method
            headers: {
                'Content-Type': 'application/json' // ✅ Tell the server you're sending JSON
            },
            body: JSON.stringify({ email, password }) // ✅ Send the data, stringified
        });
        //Check if the HTTP request itself was successful (e.g., 200 OK)
        if (!response.ok) {
            // This means the service returned a 403, 404, 500, etc.
            return reply.code(403).send({ error: "Wrong password or email" });
        }
        //Correctly parse the JSON body from the response
        const responseData = await response.json();
        if (!responseData.valid) {
            return reply.code(403).send({ error: responseData.error || "Wrong password or email" });
        }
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
    server.post('/jwt_check', async (req, reply) => {
        const token = req.cookies.access_token;
        const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
        if (!accessTokenSecret) {
            req.log.error('ACCESS_TOKEN_SECRET is not set in environment variables');
            return reply.code(500).send({ error: 'internal_error', message: 'Server misconfiguration' });
        }
        if (!token) {
            return reply.code(401).send({ error: 'unauthorized', message: 'No token provided' });
        }
        try {
            const user_email = jwt.verify(token, accessTokenSecret);
            return reply.code(200).send({ email: user_email });
        }
        catch (err) {
            return reply.code(403).send({ error: 'forbidden', message: 'Invalid token' });
        }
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
