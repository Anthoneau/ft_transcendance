import Jwt from 'jsonwebtoken';
import 'dotenv/config';
const jwt = Jwt;
export function authentificateToken(req, reply, done) {
    const token = req.cookies.access_token;
    const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
    if (!accessTokenSecret) {
        req.log.error('ACCESS_TOKEN_SECRET is not set in environment variables');
        return reply.code(500).send({ error: 'internal_error', message: 'Server misconfiguration' });
    }
    if (!token) {
        return reply.code(401).send({ error: 'unauthorized', message: 'No token provided' });
    }
    jwt.verify(token, accessTokenSecret, (err, user) => {
        if (err) {
            return reply.code(403).send({ error: 'forbidden', message: 'Invalid token' });
        }
        req.user = user;
        done();
    });
}
