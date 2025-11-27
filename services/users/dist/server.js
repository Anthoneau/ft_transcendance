"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = exports.setupRoutes = void 0;
const cookie_1 = __importDefault(require("@fastify/cookie"));
require("dotenv/config");
const fastify_1 = __importDefault(require("fastify"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_js_1 = require("./db.js");
const utils_js_1 = require("./utils.js");
const jwt = jsonwebtoken_1.default;
const server = (0, fastify_1.default)({
    logger: true,
});
server.addHook("preHandler", async (req, reply) => {
    req.userId = req.headers["x-user-id"]; // string
});
// Main route
const setupRoutes = () => {
    //fetch user data based on his id
    server.get("/me", async (req, reply) => {
        const userId = req.headers["x-user-id"];
        // const userId = req.user.id; // extrait depuis le JWT côté auth middleware
        if (!userId)
            console.log("no userId in request");
        const user = await (0, db_js_1.getUserById)(userId);
        if (!user)
            return reply.code(404).send({ error: "User not found" });
        reply.code(200).send(user);
    });
    server.patch("/me", async (req, reply) => {
        const userId = req.headers["x-user-id"];
        const { username, email } = req.body;
        const updated = await (0, db_js_1.updateUser)(userId, { username, email });
        reply.code(200).send({ message: "User updated", updated });
    });
    //fetch the user data based on the email but can be expends to other key
    server.post("/users/search", async (req, res) => {
        const { email } = req.body;
        if (!email) {
            return res.code(400).send({ error: "email is required" });
        }
        try {
            const user = await (0, db_js_1.getUserByEmail)(email);
            if (!user) {
                return res.code(404).send({ error: "User not found" });
            }
            return res.code(200).send(user);
        }
        catch (err) {
            console.error("POST /users/search", err);
            return res.code(500).send({ error: "internal error" });
        }
    });
    server.post("/modifyUserTokenVersion", async (req, res) => {
        const id = req.body?.id;
        if (!id)
            return res.code(400).send({ error: "no id in the request" });
        (0, db_js_1.ModifyUserTokenVersion)(id);
        const version = (0, db_js_1.getUserTokenVersion)(id);
        res
            .code(200)
            .send({ message: "token version updated", token_version: version });
    });
    server.post("/verify_password", async (request, reply) => {
        console.log("cheking password");
        const { email, password } = request.body;
        const userPasswordHash = await (0, db_js_1.getUserHashPassword)(email);
        if (await (0, utils_js_1.verifyPassword)(password, userPasswordHash)) {
            return reply
                .code(200)
                .send({ message: "the password is valid", valid: true });
        }
        else
            return reply.code(401).send({ valid: false, error: "Invalid password" });
    });
    server.post("/register", async (request, reply) => {
        const { username, email, password } = request.body; // pick specific fields
        if (!username)
            return reply.code(400).send({ error: "username required" });
        else if (!email)
            return reply.code(400).send({ error: "email required" });
        else if (!password)
            return reply.code(400).send({ error: "password required" });
        try {
            const hash_password = await (0, utils_js_1.hashPassword)(password);
            await (0, db_js_1.addUser)(username, email, hash_password); // await the Promise
            return reply.code(201).send({ message: "new user registered" });
        }
        catch (err) {
            if (err?.code === "SQLITE_CONSTRAINT") {
                const msg = err.message || "";
                if (msg.includes("users.username")) {
                    return reply
                        .code(409)
                        .send({ error: "The username is already used" });
                }
                if (msg.includes("users.email")) {
                    return reply.code(409).send({ error: "The email is already used" });
                }
                return reply.code(409).send({ error: "User already exists" });
            }
            request.log.error(err);
            return reply.code(500).send({ error: "internal error" });
        }
    });
};
exports.setupRoutes = setupRoutes;
const startServer = async () => {
    try {
        await server.register(cookie_1.default);
        // If startServer is the only place you call it, also:
        await server.listen({
            port: 3000,
            host: "0.0.0.0",
        });
        server.log.info(`Server listening on port 3000`);
    }
    catch (err) {
        server.log.error(err);
    }
};
exports.startServer = startServer;
// server.get('/users/:id', async (req: any, res: any) => {
//     const id = Number(req.params.id);
//     // Vérification basique de l'ID
//     if (isNaN(id)) {
//       return res.code(400).send({ error: "Invalid user id" });
//     }
//     try {
//       const user = await getUserById(id);
//       if (!user) {
//         return res.code(404).send({ error: "User not found" });
//       }
//       return res.code(200).send({
//         message: "User found",
//         user: user
//       });
//     } catch (err) {
//       console.error("GET /users/:id error:", err);
//       return res.code(500).send({ error: "Internal server error" });
//     }
//   });
