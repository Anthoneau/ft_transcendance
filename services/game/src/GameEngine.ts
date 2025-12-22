const PADDLE_HEIGHT = 125;
const PADDLE_WIDTH = 15;
const PADDLE_MID_HEIGHT = PADDLE_HEIGHT / 2;
const PADDLE_SPEED = 300;
const MAX_SCORE = 5;
const MAX_BOUNCE_ANGLE = Math.PI / 4;
const BALL_SPEED = 300;
const BALL_RADIUS = 8;
const ITERATION_SPEED = 0.1;
const MAX_SPEED_MULT = 1000;

type InputState = {
	up: boolean;
	down: boolean;
};

type Paddle = {
  x: number;
  y: number;
}

export class GameEngine {
  private canvas_size : {height : number, width : number, midH: number, midW: number};
  private ball : {x : number, y : number, vx : number, vy: number};
  private right_paddle : Paddle;
  private left_paddle : Paddle;
  private score : {left : number, right : number};
  private inputLeft: InputState;
  private inputRight: InputState;
  private callCount: number;
  private finished: boolean;
  private winner: string | null;

  constructor(height: number, width: number) {
    this.canvas_size = {height: height, width: width, midH: height / 2, midW: width / 2};
    this.ball = {x: width/2, y: height/2, vx: BALL_SPEED, vy: 0};
    this.left_paddle = {x: PADDLE_WIDTH * 2, y: height / 2};
    this.right_paddle = {x: this.canvas_size.width - (PADDLE_WIDTH * 2), y: height / 2};
    this.score = {left: 0, right: 0};
    this.inputLeft = {up: false, down: false};
    this.inputRight = {up: false, down: false};
    this.callCount = 0;
    this.finished = false;
    this.winner = null;
  }

  getInputRight(input: InputState){
    this.inputRight= input;
  }

  getInputLeft(input: InputState){
    this.inputLeft = input
  }

  updatePaddle(input: InputState, paddle: number, dt: number){
    if (input.up && paddle - PADDLE_MID_HEIGHT > 0)
      paddle -= PADDLE_SPEED * dt;
    if (input.down && paddle + PADDLE_MID_HEIGHT < this.canvas_size.height)
      paddle += PADDLE_SPEED * dt;
    return paddle;
  }

  isFinished() {
    return this.score.left === MAX_SCORE || this.score.right === MAX_SCORE;
  }

  willHitWall(pos: number, delta: number, max: number): boolean {
    const next = pos + delta;
    return next - BALL_RADIUS < 0 || next + BALL_RADIUS > max;
  }

  touchPaddle(paddle: Paddle){
    const ballLeft = this.ball.x - BALL_RADIUS;
    const ballRight = this.ball.x + BALL_RADIUS;

    const compare = (greater: boolean, rhs: number) => {
      if (greater && (ballLeft >= rhs || ballRight >= rhs))
        return true;
      if (!greater && (ballLeft <= rhs || ballRight <= rhs))
        return true;
      return false;
    };

    const overlapX = 
      (this.ball.vx < 0 && compare(true, paddle.x - PADDLE_WIDTH) && compare(false, paddle.x)) ||
      (this.ball.vx > 0 && compare(true, paddle.x) && compare(false, paddle.x + PADDLE_WIDTH));

    const overlapY =
      (this.ball.y + BALL_RADIUS >= paddle.y - PADDLE_MID_HEIGHT &&
      this.ball.y - BALL_RADIUS <= paddle.y + PADDLE_MID_HEIGHT);

    return overlapX && overlapY;
  }

  updateBallVector(midPaddleY: number, dir: number){
    const relativeIntersectY = midPaddleY - this.ball.y;
    const normalizedRelativeIntersectionY = relativeIntersectY / PADDLE_MID_HEIGHT;
    const bounceAngle = normalizedRelativeIntersectionY * MAX_BOUNCE_ANGLE;
    const clamp = Math.min(ITERATION_SPEED * this.callCount, MAX_SPEED_MULT);
    const realSpeed = BALL_SPEED + clamp;
    this.ball.vx = dir * realSpeed * Math.cos(bounceAngle);
    this.ball.vy = realSpeed * -Math.sin(bounceAngle);
  }

  updateBallPos(dt:number){
    if (this.willHitWall(this.ball.y, this.ball.vy * dt, this.canvas_size.height))
      this.ball.vy *= -1;
    else if (this.touchPaddle(this.left_paddle)){
      this.callCount++;
      this.updateBallVector(this.left_paddle.y, 1);
    }
    else if (this.touchPaddle(this.right_paddle)){
      this.callCount++;
      this.updateBallVector(this.right_paddle.y, -1);
    }
    else if (this.ball.x - BALL_RADIUS <= 0 || this.ball.x + BALL_RADIUS >= this.canvas_size.width){
      if (this.ball.x - BALL_RADIUS <= 0)
        this.score.right += 1;
      else
        this.score.left += 1;
      this.ball.x = this.canvas_size.midW;
      this.ball.y = this.canvas_size.midH;
      this.ball.vx = BALL_SPEED * (this.ball.vx < 0 ? 1 : -1);
      this.ball.vy = 0;
      this.callCount = 0;
      return ;
    }
    this.ball.x += this.ball.vx * dt;
    this.ball.y += this.ball.vy * dt;
  }

  getState(dt: number){
    if (dt > 0){
      if (!this.isFinished()){
        this.right_paddle.y = this.updatePaddle(this.inputRight, this.right_paddle.y, dt);
        this.left_paddle.y = this.updatePaddle(this.inputLeft, this.left_paddle.y, dt);
        this.updateBallPos(dt);
      }
      else {
        this.finished = true;
        this.winner = (this.score.left === MAX_SCORE ? 'left' : 'right');
      }
    }
    let msg = {
      type: 'gameState',
      payload: {
        ball: {
          x: this.ball.x,
          y: this.ball.y,
        },
        right_paddle: this.right_paddle.y,
        left_paddle: this.left_paddle.y,
        score: {
          left: this.score.left,
          right: this.score.right
        },
        finished: this.finished,
        winner: this.winner,
        paused: false
      }
    };
    return msg;
  }
}