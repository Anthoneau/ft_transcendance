// Users Service - Fastify Backend
// Entry point for the users microservice
// This will be implemented with authentication, user management, and API routes

import Fastify from 'fastify';

const fastify = Fastify({
  logger: true
});

// TODO: Add routes
// TODO: Add database connection
// TODO: Add authentication middleware

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('Users service is running on port 3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
