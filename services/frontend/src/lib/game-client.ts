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
					this.gameState = msg.payload;
					this.draw();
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

		// Check if this is a tournament match
		const tournamentMatch = sessionStorage.getItem('tournamentMatch');
		if (tournamentMatch) {
			const match = JSON.parse(tournamentMatch);
			const scoreLeft = this.gameState.score.left;
			const scoreRight = this.gameState.score.right;
			const winner = scoreLeft >= 10 ? 'left' : 'right';

			// Small delay to let final score display
			setTimeout(() => {
				this.postTournamentResult(match, scoreLeft, scoreRight, winner);
			}, 2000);
		}
	}

	async postTournamentResult(match: any, scoreLeft: number, scoreRight: number, winner: string) {
		const TOURNAMENT_API = 'http://localhost:3004';

		try {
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

				// Show result and redirect
				setTimeout(() => {
					alert(`🎉 GAME OVER!\n\nWinner: ${winner === 'left' ? match.player1 : match.player2}\nScore: ${scoreLeft} - ${scoreRight}\n\nReturning to tournament...`);
					window.location.href = '/tournament';
				}, 100);
			} else {
				console.error('Failed to post tournament result');
				alert('Failed to record match result. Please record manually.');
			}
		} catch (error) {
			console.error('Error posting tournament result:', error);
			alert('Error recording match result.');
		}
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
