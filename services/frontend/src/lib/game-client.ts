const BALL_RADIUS = 8;
const PADDLE_HEIGHT = 125;
const PADDLE_WIDTH = 15;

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

	constructor() {
		this.wssUrl = `wss://${window.location.host}/wss/game`;
		this.canvas = null;
		this.ctx = null;
		this.inputStateLeft = { up: false, down: false };
		this.inputStateRight = { up: false, down: false };
		this.gameState = null;
		this.quarter = null;
		this.mid = null;
	}

	init() {
		this.draw();
		document.addEventListener("keyup", this.handleKeyboardUp);
        document.addEventListener("keydown", this.handleKeyboardDown);
	}

	connectIfCanvasPresent() {
		this.canvas = document.getElementById("pongCanvas") as HTMLCanvasElement | null;

		if (!this.canvas){
			return false;
		}

		this.quarter = this.canvas.width / 6;
		this.mid = this.canvas.width / 2;

		if (this.socket && (this.socket.readyState == WebSocket.OPEN || this.socket.readyState == WebSocket.CONNECTING)){
			return true;
		}

		this.socket = new WebSocket(this.wssUrl);
		this.socket.addEventListener('open', () => {
			this.socket.send(JSON.stringify({
				type: "canvas_info",
				payload: {
					height: this.canvas!.height,
					width: this.canvas!.width,
				},
			}));
		});

		this.socket.addEventListener("message", (event) => {
			try {
				const msg = JSON.parse(event.data);
				if (msg.type === 'gameState' && msg.payload){
					const previousScore = this.gameState ? { left: this.gameState.score.left, right: this.gameState.score.right } : null;
					this.gameState = msg.payload;
					this.draw();
					
					// Check if game just ended (someone just reached 10)
					if (previousScore && this.gameState) {
						if ((this.gameState.score.left >= 10 && previousScore.left < 10) ||
						    (this.gameState.score.right >= 10 && previousScore.right < 10)) {
							this.handleGameEnd();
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

	sendInput(left: boolean){
		if (left){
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
			this.sendInput(false);
		}
		if (keyName === "ArrowDown"){
			event.preventDefault();
			this.inputStateRight.down = false;
			this.sendInput(false);
		}
		if (keyName === "w"){
			this.inputStateLeft.up = false;
			this.sendInput(true);
		}
		if (keyName === "s"){
			this.inputStateLeft.down = false;
			this.sendInput(true);
		}
	}

	handleKeyboardDown = (event: KeyboardEvent) => {
		const keyName = event.key;
		if (keyName === "ArrowUp"){
			event.preventDefault();
			this.inputStateRight.up = true;
			this.sendInput(false);
		}
		if (keyName === "ArrowDown"){
			event.preventDefault();
			this.inputStateRight.down = true;
			this.sendInput(false);
		}
		if (keyName === "w"){
			this.inputStateLeft.up = true;
			this.sendInput(true);
		}
		if (keyName === "s"){
			this.inputStateLeft.down = true;
			this.sendInput(true);
		}
	}

	draw_field(){
		if (!this.ctx)
			return ;
		this.ctx.beginPath();
		this.ctx.fillStyle = "#151516";
		this.ctx.fillRect(0, 0, this.canvas?.width!, this.canvas?.height!);

		this.ctx.beginPath();
		this.ctx.lineWidth = 10;
		this.ctx.setLineDash([60, 30]);
		this.ctx.moveTo(this.canvas?.width! / 2, 0);
		this.ctx.lineTo(this.canvas?.width! / 2, this.canvas?.height!);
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
			this.canvas?.width! - (PADDLE_WIDTH * 2),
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
		this.ctx.textAlign = "center"; 
		this.ctx.font = "48px 'Press Start 2P'";
		this.ctx.fillText(this.gameState.score.left.toString(), this.mid! - this.quarter!, 80);
		this.ctx.fillText(this.gameState.score.right.toString(), this.mid! + this.quarter!, 80);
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
			const winner = scoreLeft >= 10 ? 'left' : 'right';
			const winnerName = winner === 'left' ? match.player1 : match.player2;

			// Post result to tournament API
			this.postTournamentResult(match, scoreLeft, scoreRight, winner, winnerName);
		} else {
			// Regular game - just show scores
			this.showGameEndScreen(scoreLeft, scoreRight, null, null);
		}
	}

	async postTournamentResult(match: any, scoreLeft: number, scoreRight: number, winner: string, winnerName: string) {
		const TOURNAMENT_API = 'http://localhost:3004';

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
		`;
		
		const isTournament = winnerName && tournamentId;
		
		modal.innerHTML = `
			<div style="
				background: white;
				border: 4px solid black;
				padding: 40px;
				max-width: 600px;
				width: 90%;
				text-align: center;
			">
				<h1 style="font-size: 48px; font-weight: bold; margin-bottom: 30px;">GAME OVER</h1>
				
				<div style="
					margin-bottom: 30px;
					padding: 20px;
					background: #f3f4f6;
					border: 2px solid black;
				">
					<h2 style="font-size: 24px; font-weight: bold; margin-bottom: 15px;">Final Score</h2>
					<div style="display: flex; justify-content: space-around; font-size: 32px; font-weight: bold;">
						<div style="${scoreLeft >= 10 ? 'color: #16a34a;' : ''}">
							<p style="font-size: 18px; margin-bottom: 10px;">Left Player</p>
							<p>${scoreLeft}</p>
						</div>
						<div style="font-size: 24px;">-</div>
						<div style="${scoreRight >= 10 ? 'color: #16a34a;' : ''}">
							<p style="font-size: 18px; margin-bottom: 10px;">Right Player</p>
							<p>${scoreRight}</p>
						</div>
					</div>
				</div>

				${isTournament ? `
					<div style="
						margin-bottom: 30px;
						padding: 20px;
						background: #dcfce7;
						border: 2px solid #16a34a;
					">
						<h2 style="font-size: 28px; font-weight: bold; color: #16a34a; margin-bottom: 10px;">WINNER</h2>
						<p style="font-size: 36px; font-weight: bold;">${winnerName}</p>
						<p style="font-size: 14px; color: #6b7280; margin-top: 15px;">Match result recorded to tournament</p>
						<p style="font-size: 14px; color: #6b7280;">Scores being deployed to blockchain...</p>
					</div>

					<div style="display: flex; flex-direction: column; gap: 15px;">
						<a href="/tournament" 
						   style="
							   display: block;
							   background: #2563eb;
							   color: white;
							   padding: 15px;
							   font-size: 18px;
							   font-weight: bold;
							   text-decoration: none;
						   ">
							View Tournament Brackets
						</a>
						<a href="/tournament" 
						   onclick="sessionStorage.setItem('viewLeaderboard', '${tournamentId}'); return true;"
						   style="
							   display: block;
							   background: #16a34a;
							   color: white;
							   padding: 15px;
							   font-size: 18px;
							   font-weight: bold;
							   text-decoration: none;
						   ">
							View Leaderboard
						</a>
					</div>
				` : `
					<div style="display: flex; flex-direction: column; gap: 15px;">
						<a href="/game" 
						   style="
							   display: block;
							   background: #2563eb;
							   color: white;
							   padding: 15px;
							   font-size: 18px;
							   font-weight: bold;
							   text-decoration: none;
						   ">
							Play Again
						</a>
						<a href="/" 
						   style="
							   display: block;
							   background: #6b7280;
							   color: white;
							   padding: 15px;
							   font-size: 18px;
							   font-weight: bold;
							   text-decoration: none;
						   ">
							Back to Home
						</a>
					</div>
				`}
			</div>
		`;
		
		document.body.appendChild(modal);
	}

	disconnect(){
		if (this.socket && this.socket.readyState == WebSocket.OPEN){
			this.socket.close();
		}
		document.removeEventListener("keyup", this.handleKeyboardUp);
        document.removeEventListener("keydown", this.handleKeyboardDown);
		this.inputStateLeft.up = false;
		this.inputStateLeft.down = false;
		this.inputStateRight.up = false;
		this.inputStateRight.down = false;
	}
}

export const gameClient = new GameClient();
