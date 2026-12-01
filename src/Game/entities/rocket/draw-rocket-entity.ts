import type { Rocket } from './rocket-entity';

const ROCKET_FLAME_HEIGHT = 30;
const ROCKET_FLAME_WIDTH = 6;
const ROCKET_FLAME_Y_OFFSET = 6;
const ROCKET_FLAME_TOP_COLOR = 'rgba(255, 220, 120, 0.95)';
const ROCKET_FLAME_BOTTOM_COLOR = 'rgba(255, 90, 30, 0)';
const ROCKET_FIN_COLOR = '#9db4c0';
const ROCKET_BODY_COLOR = '#e8f1f2';
const ROCKET_NOSE_COLOR = '#ff5d5d';
const ROCKET_POWERFUL_FLAME_TOP_COLOR = 'rgba(36, 255, 160, 0.9)';
const ROCKET_POWERFUL_FLAME_BOTTOM_COLOR = 'rgba(138, 255, 204, 0)';
const ROCKET_POWERFUL_NOSE_COLOR = '#303eff';

export function drawRocket(ctx: CanvasRenderingContext2D, rocket: Rocket): void {
  const flameTopColor = rocket.isPowerful ? ROCKET_POWERFUL_FLAME_TOP_COLOR : ROCKET_FLAME_TOP_COLOR;
  const flameBottomColor = rocket.isPowerful ? ROCKET_POWERFUL_FLAME_BOTTOM_COLOR : ROCKET_FLAME_BOTTOM_COLOR;
  const noseColor = rocket.isPowerful ? ROCKET_POWERFUL_NOSE_COLOR : ROCKET_NOSE_COLOR;

  ctx.save();
  ctx.translate(rocket.x, rocket.y);

  // Flame
  const flameGradient = ctx.createLinearGradient(
    0,
    ROCKET_FLAME_Y_OFFSET,
    0,
    ROCKET_FLAME_Y_OFFSET + ROCKET_FLAME_HEIGHT
  );
  flameGradient.addColorStop(0, flameTopColor);
  flameGradient.addColorStop(1, flameBottomColor);
  ctx.fillStyle = flameGradient;
  ctx.beginPath();
  ctx.moveTo(-ROCKET_FLAME_WIDTH / 2, ROCKET_FLAME_Y_OFFSET);
  ctx.lineTo(0, ROCKET_FLAME_Y_OFFSET + ROCKET_FLAME_HEIGHT);
  ctx.lineTo(ROCKET_FLAME_WIDTH / 2, ROCKET_FLAME_Y_OFFSET);
  ctx.closePath();
  ctx.fill();

  // Fins
  ctx.fillStyle = ROCKET_FIN_COLOR;
  ctx.beginPath();
  ctx.moveTo(-2.5, 1);
  ctx.lineTo(-6, 8);
  ctx.lineTo(-2.5, 6);
  ctx.moveTo(2.5, 1);
  ctx.lineTo(6, 8);
  ctx.lineTo(2.5, 6);
  ctx.fill();

  // Body and nose
  ctx.fillStyle = ROCKET_BODY_COLOR;
  ctx.fillRect(-2.5, -8, 5, 14);
  ctx.fillStyle = noseColor;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(-2.5, -8);
  ctx.lineTo(2.5, -8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
