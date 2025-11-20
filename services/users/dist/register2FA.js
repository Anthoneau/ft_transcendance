"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupRegister2FARoutes = setupRegister2FARoutes;
function setupRegister2FARoutes(server) {
    // Route pour enregistrer un utilisateur avec 2FA
    server.post('/register_2fa', async (request, reply) => {
        const { username, email, password } = request.body;
        if (!username)
            return reply.code(400).send({ error: 'username required' });
        if (!email)
            return reply.code(400).send({ error: 'email required' });
        if (!password)
            return reply.code(400).send({ error: 'password required' });
        try {
            // 1. Créer l'utilisateur dans le service users (sans le hash du mot de passe)
            const registerResponse = await fetch("http://users:3000/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password: "placeholder" })
            });
            if (!registerResponse.ok) {
                const errorData = await registerResponse.json();
                return reply.code(registerResponse.status).send(errorData);
            }
            // 2. Récupérer l'ID de l'utilisateur créé
            const userIdResponse = await fetch("http://users:3000/userIdAndTokenVersion", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            });
            if (!userIdResponse.ok) {
                return reply.code(500).send({ error: 'Could not retrieve user id' });
            }
            const userData = await userIdResponse.json();
            const userId = userData.id;
            // 3. Créer les données d'authentification dans le service auth
            const authResponse = await fetch("http://auth:3000/auth/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: userId, email, password })
            });
            if (!authResponse.ok) {
                const errorData = await authResponse.json();
                return reply.code(authResponse.status).send(errorData);
            }
            return reply.code(201).send({
                message: 'User registered successfully with 2FA enabled',
                user_id: userId
            });
        }
        catch (err) {
            request.log.error(err);
            return reply.code(500).send({ error: 'internal_error', message: 'Could not register user' });
        }
    });
}
