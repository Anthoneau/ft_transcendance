import Fastify, { FastifyInstance } from 'fastify'
import { addUser, getUsers,
  getUserHashPassword,
  getUserIdAndToken,
  getUserTokenVersion,
  ModifyUserTokenVersion,
  getUserTwoFa} from './db.js'
import { hashPassword, verifyPassword } from './utils.js'
import Jwt from 'jsonwebtoken';
import 'dotenv/config'
import cookie from '@fastify/cookie'

const jwt = Jwt;
const server: FastifyInstance = Fastify({
  logger: true
})


// Main route
const setupRoutes = () => {
  server.post('/userTokenVersion', async (req, res) =>{
    const id = req.body?.id;
    if (!id) return res.code(400).send({error: 'no id in the request'});
    const version = await getUserTokenVersion(id);
    // console.log(version);
    res.code(200).send({message: "token version found", token_version: version})
  })
  server.post('/userTwoFa', async (req, res) =>{
    const id = req.body?.id;
    if (!id) return res.code(400).send({error: 'no id in the request'});
    const fa = await getUserTwoFa(id);
    // console.log(version);
    res.code(200).send({message: "two fa status found", twoFa: fa})
  })
  
  server.post('/modifyUserTokenVersion', async (req, res) =>{
    const id = req.body?.id;
    if (!id) return res.code(400).send({error: 'no id in the request'});
    ModifyUserTokenVersion(id);
    const version = getUserTokenVersion(id);
    res.code(200).send({message: "token version updated", token_version: version})
  })

  server.post('/userIdAndTokenVersion', async (req, res) =>{
    const email = req.body?.email;
    if (typeof email === undefined)
      return res.code(400).send({ error: "bad request" })
    const data: [number, number]|undefined = await getUserIdAndToken(email);
    if (typeof data === undefined)
      return res.code(400).send({error: "email not found" })
    return res.code(200).send({ message: "tokenversion and id founded", id: data[0], token_version: data[1] });
  })

  server.post('/verify_password', async (request, reply) => {
    interface RequestBody {
      email: string;
      password: string;
    }
    console.log("cheking password")
    const { email, password} = request.body as RequestBody;
    const userPasswordHash = await getUserHashPassword(email);
    if (await verifyPassword(password, userPasswordHash)) {
      return reply.code(200).send({message: "the password is valid", valid: true })
    }
    else
      return reply.code(401).send({ valid: false, error: "Invalid password" })
  })

  server.post('/register', async (request, reply) => {
    interface RegisterBody {
      username?: string;
      email?: string;
      password?: string;
    }
    const { username, email, password } = request.body as RegisterBody; // pick specific fields

    if (!username) return reply.code(400).send({ error: 'username required' });
    else if (!email) return reply.code(400).send({ error: 'email required' });
    else if (!password) return reply.code(400).send({ error: 'password required' });

    try {
      const hash_password = await hashPassword(password)
      await addUser(username, email, hash_password) // await the Promise
      return reply.code(201).send({ message: 'new user registered' })
    } catch (err: any) {
      if (err?.code === 'SQLITE_CONSTRAINT') {
        const msg = err.message || ''
        if (msg.includes('users.username')) {
          return reply.code(409).send({ error: 'The username is already used'})
        }
        if (msg.includes('users.email')) {
          return reply.code(409).send({ error: 'The email is already used'})
        }
        return reply.code(409).send({ error: 'User already exists'})
      }
      request.log.error(err)
      return reply.code(500).send({ error: 'internal error'})
    }
  })
}

const startServer = async () => {
  try {
    await server.register(cookie)
    // If startServer is the only place you call it, also:
    await server.listen({
      port: 3000,
      host: '0.0.0.0'
    })
    server.log.info(`Server listening on port 3000`);
  } catch (err) {
    server.log.error(err)
  }
}
export { setupRoutes, startServer }