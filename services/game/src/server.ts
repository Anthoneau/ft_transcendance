import { WebSocketServer, WebSocket, RawData } from "ws";
import { GameEngine } from './GameEngine.js';

const PORT = 7777;
const wss = new WebSocketServer({ port: PORT });
const FRAME_RATE = 1000 / 60;

let gameEngine: GameEngine | null;
gameEngine = null;
let flagGameEngineReady = false;
let lastUpdate = Date.now();

wss.on('connection', (socket: WebSocket) => {
	socket.on('message', (data: RawData) => {
		const raw = data.toString();
		let msg;
		try {
			msg = JSON.parse(raw);
		} catch {
			console.warn("Invalid JSON");
			return ;
		}

		if (msg.type === 'canvas_info' && msg.payload){
			const {width, height} = msg.payload;
			gameEngine = new GameEngine(height, width);
			flagGameEngineReady = true;
			socket.send(JSON.stringify({type: 'info_backend', payload: "le backend a recu les informations du canvas, l'objet est crée"}));
			if (flagGameEngineReady){
				socket.send(JSON.stringify({type: 'info_backend', payload: "le flag pour l'objet est vrai"}));
				setInterval(() => {
					const now = Date.now();
					const rawDt = (now - lastUpdate) / 1000;
					const dt = Math.min(rawDt, 0.05);
					socket.send(JSON.stringify(gameEngine?.getState(dt)));
					lastUpdate = now;
				}, FRAME_RATE);
			}
		}
		else if (msg.type === 'input_left' && msg.payload){
			gameEngine?.getInputLeft(msg.payload);
			socket.send(JSON.stringify({type: 'info_backend', payload: "le backend recoit les inputs"}));
		}
		else if (msg.type === 'input_right' && msg.payload){
			gameEngine?.getInputRight(msg.payload);
			socket.send(JSON.stringify({type: 'info_backend', payload: "le backend recoit les inputs"}));
		}
	});

	socket.on('close', () => {
    	console.log('[game] Client disconnected');
		flagGameEngineReady = false;
		gameEngine = null;
  	});
});