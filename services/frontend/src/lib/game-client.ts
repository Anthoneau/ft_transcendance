const BALL_RADIUS = 8;
const PADDLE_HEIGHT = 125;
const PADDLE_WIDTH = 15;
const LOGICAL_W = 1000;
const LOGICAL_H = 600;

type InputState = {
	up: boolean;
	down: boolean;
};

type GameState = {
	ball: {
		x: number;
		y: number;
	};
	right_paddle: number;
	left_paddle: number;
	score: {
		left: number;
		right: number;
	};
	finished: boolean;
	winner: string | null;
};

class GameClient {
	private wssUrl : string;
	private socket! : WebSocket;
	private canvas : HTMLCanvasElement | null;
	private ctx : CanvasRenderingContext2D | null | undefined;
	private inputStateLeft: InputState;
	private inputStateRight: InputState;
	private gameState: GameState | null;
	private quarter: number | null;
	private mid: number | null;
	private paused: boolean;
	private pauseModal: HTMLDivElement | null;
	private autoFinishTimer: number | null;
	private requestPause(pause: boolean) {
		if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return;
		this.socket.send(JSON.stringify({ type: "pause_set", payload: { paused: pause } }));
	}
	private handleVisibility = () => { if (document.hidden) { this.requestPause(true); } };
	private domObserver: MutationObserver | null;
	private handleBlur = () => { this.requestPause(true); }
	private handlePageHide = () => {
		this.requestPause(true);
		this.disconnect();
	};

	constructor() {
		this.wssUrl = `wss://${window.location.host}/wss/game`;
		this.canvas = null;
		this.ctx = null;
		this.inputStateLeft = { up: false, down: false };
		this.inputStateRight = { up: false, down: false };
		this.gameState = null;
		this.quarter = null;
		this.mid = null;
		this.paused = false;
		this.pauseModal = null;
		this.domObserver = null;
		this.autoFinishTimer = null;
	}

	init() {
		this.draw();
		document.addEventListener("keyup", this.handleKeyboardUp);
        document.addEventListener("keydown", this.handleKeyboardDown);
		document.addEventListener("visibilitychange", this.handleVisibility);
		window.addEventListener("blur", this.handleBlur);
		window.addEventListener("pagehide", this.handlePageHide);
	}

	fitCanvasToContainer(canvas: HTMLCanvasElement) {
		const parent = canvas.parentElement as HTMLElement;
		if (!parent) return;

		const rect = parent.getBoundingClientRect();
		const cssW = Math.max(1, Math.floor(rect.width));
		const cssH = Math.max(1, Math.floor(rect.height));

		const dpr = window.devicePixelRatio || 1;

		const pxW = Math.floor(cssW * dpr);
		const pxH = Math.floor(cssH * dpr);

		if (canvas.width !== pxW || canvas.height !== pxH) {
			canvas.width = pxW;
			canvas.height = pxH;
		}

		canvas.style.width = `${cssW}px`;
		canvas.style.height = `${cssH}px`;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		const scale = Math.min(cssW / LOGICAL_W, cssH / LOGICAL_H);
		const offsetX = (cssW - LOGICAL_W * scale) / 2;
		const offsetY = (cssH - LOGICAL_H * scale) / 2;

		ctx.setTransform(
			dpr * scale, 0,
			0, dpr * scale,
			dpr * offsetX, dpr * offsetY
		);
	}

	connectIfCanvasPresent() {
		this.canvas = document.getElementById("pongCanvas") as HTMLCanvasElement | null;
		if (!this.canvas) { return false; }
		if (this.canvas && this.canvas.offsetParent === null) { this.requestPause(true); }

		if (!this.domObserver) {
			this.domObserver = new MutationObserver(() => {
			const stillHere = document.getElementById("pongCanvas");
			if (!stillHere) {
				this.disconnect();
			}
			});
			this.domObserver.observe(document.body, { childList: true, subtree: true });
		}

		this.fitCanvasToContainer(this.canvas!);
		window.addEventListener("resize", () => this.fitCanvasToContainer(this.canvas!));

		const ro = new ResizeObserver(() => this.fitCanvasToContainer(this.canvas!));
		ro.observe(this.canvas.parentElement as Element);

		this.quarter = LOGICAL_W / 6;
		this.mid = LOGICAL_W / 2;

		if (this.socket && (this.socket.readyState == WebSocket.OPEN || this.socket.readyState == WebSocket.CONNECTING)){
			return true;
		}

		this.socket = new WebSocket(this.wssUrl);
		this.socket.addEventListener('open', () => {
			this.socket.send(JSON.stringify({
				type: "canvas_info",
				payload: {
					width: LOGICAL_W,
					height: LOGICAL_H,
				},
			}));
		});

		this.socket.addEventListener("message", (event) => {
			try {
				const msg = JSON.parse(event.data);
				//if (msg.type === "paused" && msg.payload) {
				//	this.paused = !!msg.payload.paused;
				//	if (this.paused)
				//		this.showPauseMenu();
				//	else
				//		this.hidePauseMenu();
				//}
				if (msg.type === 'gameState' && msg.payload){
					this.paused = !!msg.payload.paused;
					const previousScore = this.gameState ? { left: this.gameState.score.left, right: this.gameState.score.right } : null;
					const wasFinished = this.gameState ? this.gameState.finished : false;
					this.gameState = msg.payload;
					this.draw();
					
					// Check if game just finished
					if (!wasFinished && this.gameState.finished) {
						console.log('🎮 Game just finished!');
						// Check if this is a tournament match
						const tournamentMatch = sessionStorage.getItem('tournamentMatch');
						console.log('🎮 Tournament match in storage?', !!tournamentMatch, tournamentMatch);
						if (tournamentMatch) {
							// For tournament matches, set a 3-second timer to auto-finish
							console.log('🏆 Tournament match ended - setting 3-second auto-finish timer');
							this.autoFinishTimer = window.setTimeout(() => {
								console.log('⏰ 3 seconds elapsed - calling handleGameEnd()');
								this.handleGameEnd();
							}, 3000);
						} else {
							console.log('🎲 Regular game - waiting for R key');
						}
					}
				}
			} catch (_) {
			}
		});

		this.socket.addEventListener('close', () => {
			this.disconnect();
		});
		return true;
	}

	sendInput(left: boolean, reset: boolean){
		if (this.paused && !reset) return;

		if (reset){
			const message = {
				type: 'reset',
				payload: null,
			};
			this.socket.send(JSON.stringify(message));
		}
		else if (left){
			const message = {
				type: 'input_left',
				payload: this.inputStateLeft,
			};
			this.socket.send(JSON.stringify(message));
		}
		else{
			const message = {
				type: 'input_right',
				payload: this.inputStateRight,
			};
			this.socket.send(JSON.stringify(message));
		}
	}

	handleKeyboardUp = (event: KeyboardEvent) => {
		const keyName = event.key;
		if (keyName === "ArrowUp"){
			event.preventDefault();
			this.inputStateRight.up = false;
			this.sendInput(false, false);
		}
		if (keyName === "ArrowDown"){
			event.preventDefault();
			this.inputStateRight.down = false;
			this.sendInput(false, false);
		}
		if (keyName === "w"){
			this.inputStateLeft.up = false;
			this.sendInput(true, false);
		}
		if (keyName === "s"){
			this.inputStateLeft.down = false;
			this.sendInput(true, false);
		}
	}

	handleKeyboardDown = (event: KeyboardEvent) => {
		const keyName = event.key;
		if (event.key === "Escape") {
			event.preventDefault();
			if (this.socket && this.socket.readyState === WebSocket.OPEN)
				this.socket.send(JSON.stringify({ type: "pause" }));
		}
		if (this.paused)
			return;
		if (keyName === "ArrowUp"){
			event.preventDefault();
			this.inputStateRight.up = true;
			this.sendInput(false, false);
		}
		if (keyName === "ArrowDown"){
			event.preventDefault();
			this.inputStateRight.down = true;
			this.sendInput(false, false);
		}
		if (keyName === "w"){
			this.inputStateLeft.up = true;
			this.sendInput(true, false);
		}
		if (keyName === "s"){
			this.inputStateLeft.down = true;
			this.sendInput(true, false);
		}
		if (keyName === "r" && this.gameState && this.gameState.finished){
			event.preventDefault();
			// Check if this is a tournament match
			const tournamentMatch = sessionStorage.getItem('tournamentMatch');
			if (tournamentMatch) {
				// Cancel the auto-finish timer if R is pressed during countdown
				if (this.autoFinishTimer) {
					console.log('❌ R pressed - cancelling auto-finish');
					clearTimeout(this.autoFinishTimer);
					this.autoFinishTimer = null;
				}
			}
			// Allow restart for both tournament and regular games
			this.sendInput(false, true);
		}
	}

	draw_field(){
		if (!this.ctx)
			return ;
		this.ctx.beginPath();
		this.ctx.fillStyle = "#151516";
		this.ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

		this.ctx.beginPath();
		this.ctx.lineWidth = 10;
		this.ctx.setLineDash([60, 30]);
		this.ctx.moveTo(LOGICAL_W / 2, 0);
		this.ctx.lineTo(LOGICAL_W / 2, LOGICAL_H);
		this.ctx.strokeStyle = "#444445";
		this.ctx.stroke();
	}

	drawLeftPaddle(){
		if (!this.ctx || !this.gameState)
			return ;
		this.ctx.fillStyle = "white";
		this.ctx.fillRect(
			PADDLE_WIDTH,
			this.gameState.left_paddle - (PADDLE_HEIGHT / 2),
			PADDLE_WIDTH,
			PADDLE_HEIGHT
		);
	}
	
	drawRightPaddle(){
		if (!this.ctx || !this.gameState)
			return ;
		this.ctx.fillStyle = "white";
		this.ctx.fillRect(
			LOGICAL_W - (PADDLE_WIDTH * 2),
			this.gameState.right_paddle - (PADDLE_HEIGHT / 2),
			PADDLE_WIDTH,
			PADDLE_HEIGHT
		);
	}

	drawBall(){
		if (!this.ctx || !this.gameState)
			return ;
		this.ctx.fillStyle = "white";
		this.ctx.beginPath();
		this.ctx.arc(this.gameState.ball.x, this.gameState.ball.y, BALL_RADIUS, 0, 2 * Math.PI);
		this.ctx.fill();
	}

	drawPlayersScore(){
		if (!this.ctx || !this.gameState)
			return ;
		this.ctx.textAlign = "center";
		this.ctx.font = "20px 'Press Start 2P'";
		this.ctx.fillText('PLAYER 1', this.mid! - this.quarter!, 20);
		this.ctx.fillText('PLAYER 2', this.mid! + this.quarter!, 20);
		this.ctx.font = "48px 'Press Start 2P'";
		this.ctx.fillText(this.gameState.score.left.toString(), this.mid! - this.quarter!, 80);
		this.ctx.fillText(this.gameState.score.right.toString(), this.mid! + this.quarter!, 80);
	}

	drawWinner() {
		if (!this.ctx || !this.gameState) return;

		// Check if this is a tournament match
		const tournamentMatch = sessionStorage.getItem('tournamentMatch');
		const isTournament = !!tournamentMatch;

		this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
		this.ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
		this.ctx.textAlign = "center";
		this.ctx.font = "36px 'Press Start 2P'";
		const winnerText = (this.gameState.winner! === "left" ? "PLAYER 1 WINS!" : "PLAYER 2 WINS!");
		this.ctx.fillStyle = "white";
		this.ctx.fillText(winnerText, LOGICAL_W / 2, LOGICAL_H / 2);
		this.ctx.font = "24px 'Press Start 2P'";
		
		if (isTournament) {
			this.ctx.fillText("Press 'R' to restart (3s)", LOGICAL_W / 2, (LOGICAL_H / 2) + 50);
		} else {
			this.ctx.fillText("Click 'R' to launch a new match", LOGICAL_W / 2, (LOGICAL_H / 2) + 50);
		}
		this.ctx.textBaseline = "middle";
	}

	drawPauseMenu() {
		if (!this.ctx || !this.canvas) return;

		this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
		this.ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
		this.ctx.textAlign = "center";
		this.ctx.textBaseline = "middle";
		this.ctx.fillStyle = "white";
		this.ctx.font = "48px 'Press Start 2P'";
		this.ctx.fillText("PAUSED", LOGICAL_W / 2, LOGICAL_H / 2 - 40);
		this.ctx.font = "20px 'Press Start 2P'";
		this.ctx.fillText("ESC  Resume",  LOGICAL_W / 2, LOGICAL_H / 2 + 20);
	}

	showPauseMenu() { this.paused = true; this.draw(); }

	hidePauseMenu() { this.paused = false; this.draw(); }

	draw(){
		if (!this.canvas)
			return ;
		this.ctx = this.canvas.getContext("2d");
		if (!this.ctx || !this.gameState)
			return ;
		this.draw_field();
		this.drawLeftPaddle();
		this.drawRightPaddle();
		this.drawBall();
		this.drawPlayersScore();
		if (this.gameState.finished)
			this.drawWinner();
		if (this.paused)
		    this.drawPauseMenu();
	}

	handleGameEnd() {
		if (!this.gameState) return;

		const scoreLeft = this.gameState.score.left;
		const scoreRight = this.gameState.score.right;

		// Disconnect from game
		this.disconnect();

		// Check if this is a tournament match
		const tournamentMatch = sessionStorage.getItem('tournamentMatch');
		if (tournamentMatch) {
			const match = JSON.parse(tournamentMatch);
			const winner = scoreLeft >= 5 ? 'left' : 'right';
			const winnerName = winner === 'left' ? match.player1 : match.player2;

			// Post result to tournament API
			this.postTournamentResult(match, scoreLeft, scoreRight, winner, winnerName);
		} else {
			// Regular game - just show scores
			this.showGameEndScreen(scoreLeft, scoreRight, null, null);
		}
	}

	async postTournamentResult(match: any, scoreLeft: number, scoreRight: number, winner: string, winnerName: string) {
		const TOURNAMENT_API = `${window.location.protocol}//${window.location.host}/api/tournament`;

		try {
			console.log('📤 Posting match result to tournament API...');
			const response = await fetch(`${TOURNAMENT_API}/tournaments/matches`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					tournament_id: match.tournamentId,
					player_left_alias: match.player1,
					player_right_alias: match.player2,
					winner: winner,
					score_left: scoreLeft,
					score_right: scoreRight
				})
			});

			if (response.ok) {
				const result = await response.json();
				console.log('✅ Match result recorded:', result);
				
				// Clear tournament match data
				sessionStorage.removeItem('tournamentMatch');

				// Show game end screen with tournament info
				this.showGameEndScreen(scoreLeft, scoreRight, winnerName, match.tournamentId);
			} else {
				console.error('❌ Failed to post tournament result');
				alert('Failed to record match result to tournament.');
				this.showGameEndScreen(scoreLeft, scoreRight, winnerName, match.tournamentId);
			}
		} catch (error) {
			console.error('❌ Error posting tournament result:', error);
			alert('Error recording match result.');
			this.showGameEndScreen(scoreLeft, scoreRight, winnerName, match.tournamentId);
		}
	}

	showGameEndScreen(scoreLeft: number, scoreRight: number, winnerName: string | null, tournamentId: number | null) {
		// Create a modal overlay
		const modal = document.createElement('div');
		modal.id = 'game-end-modal';
		modal.style.cssText = `
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			background-color: rgba(0, 0, 0, 0.8);
			display: flex;
			align-items: center;
			justify-content: center;
			z-index: 10000;
			font-family: 'Press Start 2P', monospace;
		`;
		
		const isTournament = winnerName && tournamentId;
		const winnerIsLeft = scoreLeft >= 10;
		
		modal.innerHTML = `
			<div style="
				background: white;
				border: 4px solid black;
				padding: 40px;
				max-width: 600px;
				width: 90%;
				text-align: center;
			">
				<h1 style="font-size: 36px; font-weight: bold; margin-bottom: 30px; text-transform: uppercase; font-family: 'Press Start 2P', monospace; line-height: 1.5;">GAME OVER</h1>
				
				<div style="
					margin-bottom: 30px;
					padding: 20px;
					background: white;
					border: 4px solid black;
				">
					<h2 style="font-size: 18px; font-weight: bold; margin-bottom: 20px; text-transform: uppercase; font-family: 'Press Start 2P', monospace;">Final Score</h2>
					<div style="display: flex; justify-content: space-around; align-items: center; font-size: 28px; font-weight: bold; font-family: 'Press Start 2P', monospace;">
						<div style="flex: 1; ${winnerIsLeft ? 'color: #dc2626;' : 'color: black;'}">
							<p style="font-size: 14px; margin-bottom: 15px; text-transform: uppercase;">Player 1</p>
							<p>${scoreLeft}</p>
						</div>
						<div style="font-size: 24px; color: black;">-</div>
						<div style="flex: 1; ${!winnerIsLeft ? 'color: #2563eb;' : 'color: black;'}">
							<p style="font-size: 14px; margin-bottom: 15px; text-transform: uppercase;">Player 2</p>
							<p>${scoreRight}</p>
						</div>
					</div>
				</div>

				${isTournament ? `
					<div style="
						margin-bottom: 30px;
						padding: 20px;
						background: white;
						border: 4px solid black;
					">
						<h2 style="font-size: 24px; font-weight: bold; color: black; margin-bottom: 15px; text-transform: uppercase; font-family: 'Press Start 2P', monospace; line-height: 1.5;">WINNER</h2>
						<p style="font-size: 28px; font-weight: bold; font-family: 'Press Start 2P', monospace; color: ${winnerIsLeft ? '#dc2626' : '#2563eb'};">${winnerName}</p>
						<p style="font-size: 10px; color: #6b7280; margin-top: 15px; font-family: monospace; text-transform: uppercase;">Match result recorded</p>
						<p style="font-size: 10px; color: #6b7280; font-family: monospace; text-transform: uppercase;">Deploying to blockchain...</p>
					</div>

					<div style="display: flex; flex-direction: column; gap: 15px;">
						<a href="/tournament" 
						   style="
							   display: block;
							   background: black;
							   color: white;
							   padding: 15px;
							   font-size: 12px;
							   font-weight: bold;
							   text-decoration: none;
							   text-transform: uppercase;
							   font-family: 'Press Start 2P', monospace;
							   border: 2px solid black;
							   transition: all 0.2s;
						   "
						   onmouseover="this.style.background='white'; this.style.color='black';"
						   onmouseout="this.style.background='black'; this.style.color='white';">
							View Brackets
						</a>
						<a href="/leaderboard" 
						   style="
							   display: block;
							   background: white;
							   color: black;
							   padding: 15px;
							   font-size: 12px;
							   font-weight: bold;
							   text-decoration: none;
							   text-transform: uppercase;
							   font-family: 'Press Start 2P', monospace;
							   border: 2px solid black;
							   transition: all 0.2s;
						   "
						   onmouseover="this.style.background='black'; this.style.color='white';"
						   onmouseout="this.style.background='white'; this.style.color='black';">
							View Leaderboard
						</a>
					</div>
				` : `
					<div style="display: flex; flex-direction: column; gap: 15px;">
						<a href="/game" 
						   style="
							   display: block;
							   background: black;
							   color: white;
							   padding: 15px;
							   font-size: 12px;
							   font-weight: bold;
							   text-decoration: none;
							   text-transform: uppercase;
							   font-family: 'Press Start 2P', monospace;
							   border: 2px solid black;
						   "
						   onmouseover="this.style.background='white'; this.style.color='black';"
						   onmouseout="this.style.background='black'; this.style.color='white';">
							Play Again
						</a>
						<a href="/" 
						   style="
							   display: block;
							   background: white;
							   color: black;
							   padding: 15px;
							   font-size: 12px;
							   font-weight: bold;
							   text-decoration: none;
							   text-transform: uppercase;
							   font-family: 'Press Start 2P', monospace;
							   border: 2px solid black;
						   "
						   onmouseover="this.style.background='black'; this.style.color='white';"
						   onmouseout="this.style.background='white'; this.style.color='black';">
							Back to Home
						</a>
					</div>
				`}
			</div>
		`;
		
		document.body.appendChild(modal);
	}

	disconnect(){
		// Clear auto-finish timer if exists
		if (this.autoFinishTimer) {
			clearTimeout(this.autoFinishTimer);
			this.autoFinishTimer = null;
		}
		
		if (this.socket && this.socket.readyState == WebSocket.OPEN){
			this.socket.close();
		}
		if (this.domObserver) {
			this.domObserver.disconnect();
			this.domObserver = null;
		}
		document.removeEventListener("keyup", this.handleKeyboardUp);
        document.removeEventListener("keydown", this.handleKeyboardDown);
		document.removeEventListener("visibilitychange", this.handleVisibility);
		window.removeEventListener("blur", this.handleBlur);
		window.removeEventListener("pagehide", this.handlePageHide);
		this.hidePauseMenu();
		this.paused = false;
		this.inputStateLeft.up = false;
		this.inputStateLeft.down = false;
		this.inputStateRight.up = false;
		this.inputStateRight.down = false;
	}
}

export const gameClient = new GameClient();

/*
3. Petites améliorations gameplay / UX

Quelques idées simples qui apportent beaucoup :
	1.	Countdown au début
	•	3…2…1…GO avant que la balle parte (tu peux envoyer un message spécial ou gérer ça côté client avec un timer et ne pas afficher la balle tant que le compte à rebours n’est pas fini).
	2.	Serve alterné
	•	Quand un point est marqué, la balle repart du côté du joueur qui a pris le point, ou tu alternes à chaque round.
	3.	Pause / blur
	•	Quand l’onglet perd le focus → tu peux figer le jeu (dt = 0 côté serveur tant que personne ne joue / pas d’input récent, ou ne plus envoyer d’updates).
	4.	Léger polish visuel
	•	Petite animation quand un point est marqué (flash du fond, ball qui “pop” au centre).
	•	Couleurs différentes pour les paddles gauche/droite.
	•	Une police monospace un peu plus “retro” pour le score (par exemple "Courier New", monospace ou "Lucida Console", monospace) – ça reste du standard dispo dans le navigateur.
*/