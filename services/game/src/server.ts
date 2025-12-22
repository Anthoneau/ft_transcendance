import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { WebSocket, RawData } from 'ws';
import { GameEngine } from './GameEngine.js';

const PORT = 7777;
const FRAME_RATE = 1000 / 60;
const fastify = Fastify();

let gameEngine: GameEngine | null = null;
let flagGameEngineReady = false;
let lastUpdate = Date.now();
let intervalId: NodeJS.Timeout;
let width: number;
let height: number;

async function start() {
  await fastify.register(websocket);

  fastify.get('/wss/game', { websocket: true }, (connection, req) => {
    const socket = connection.socket as WebSocket;
    const startGameLoop = () => {
      if (flagGameEngineReady) {
        intervalId = setInterval(() => {
          const now = Date.now();
          const rawDt = (now - lastUpdate) / 1000;
          const dt = Math.min(rawDt, 0.05);

          socket.send(JSON.stringify(gameEngine?.getState(dt)));
          lastUpdate = now;
        }, FRAME_RATE);
      }
    };

    socket.on('message', (data: RawData) => {
      const raw = data.toString();
      let msg: any;

      try {
        msg = JSON.parse(raw);
      } catch {
        console.warn('Invalid JSON');
        return;
      }

      if (msg.type === 'canvas_info' && msg.payload) {
        width = msg.payload.width;
        height = msg.payload.height;
        gameEngine = new GameEngine(height, width);
        flagGameEngineReady = true;
        lastUpdate = Date.now();
        startGameLoop();
      } else if (msg.type === 'input_left' && msg.payload) {
        gameEngine?.getInputLeft(msg.payload);
      } else if (msg.type === 'input_right' && msg.payload) {
        gameEngine?.getInputRight(msg.payload);
      } else if (msg.type === 'reset') {
        clearInterval(intervalId);
        gameEngine = null;
        flagGameEngineReady = false;
        gameEngine = new GameEngine(height, width);
        flagGameEngineReady = true;
        lastUpdate = Date.now();
        startGameLoop();
      }
    });

    socket.on('close', () => {
      flagGameEngineReady = false;
      gameEngine = null;
    });
  });

  await fastify.listen({ port: PORT, host: '0.0.0.0' });
}

start().catch(err => {
  console.error(err);
  process.exit(1);
});