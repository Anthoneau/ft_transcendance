import Fastify from 'fastify';
import { addUser, getUsers } from './db.js';
import { authentificateToken } from './authentificateToken.js';
import Jwt from 'jsonwebtoken';
import 'dotenv/config';
import cookie from '@fastify/cookie';
const jwt = Jwt;
const server = Fastify({
    logger: true
});
// // Log every incoming request (method, url, headers)
// server.addHook('onRequest', (req, reply, done) => {
//   server.log.info(
//     { method: req.method, url: req.url, headers: req.headers },
//     'Incoming request'
//   )
//   done()
// })
// // Log parsed body (after parsing)
// server.addHook('preHandler', (req, reply, done) => {
//   if (req.body) {
//     // Never log raw passwords in real apps
//     server.log.info({ body: req.body }, 'Request body')
//   }
//   done()
// })
// Main route
const setupRoutes = () => {
    server.get('/all', { onRequest: authentificateToken }, async (request, reply) => {
        const users = await getUsers();
        console.log(users);
        return reply.code(200).send(users);
    });
    server.post('/register', async (request, reply) => {
        const { username, email, password } = request.body; // pick specific fields
        if (!username)
            return reply.code(400).send({ error: 'username required' });
        else if (!email)
            return reply.code(400).send({ error: 'email required' });
        else if (!password)
            return reply.code(400).send({ error: 'password required' });
        try {
            await addUser(username, email, password); // await the Promise
            return reply.code(201).send({ response: 'new user registered' });
        }
        catch (err) {
            if (err?.code === 'SQLITE_CONSTRAINT') {
                const msg = err.message || '';
                if (msg.includes('users.username')) {
                    return reply.code(409).send({ error: 'username_taken', message: 'The username is already used' });
                }
                if (msg.includes('users.email')) {
                    return reply.code(409).send({ error: 'email_taken', message: 'The email is already used' });
                }
                return reply.code(409).send({ error: 'constraint_violation', message: 'User already exists' });
            }
            request.log.error(err);
            return reply.code(500).send({ error: 'internal_error', message: 'Could not register user' });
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
