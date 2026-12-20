import {
  clamp01,
  darken,
  easeOut,
  easeOutBack,
  hash,
  smoothstep,
  teardropPath,
  withAlpha
} from 'spaceship-survival-3/Game/utils';
import type { Shout } from './shout-visual-effect';

const SHOUT_RADIUS_MULTIPLIER = 0.7;
const SHOUT_OUTLINE_COLOR_DARKEN_RATE = 0.75;

// Short emphasis lines bursting out around the ship
const SHOUT_LINE_COUNT = 12;
const SHOUT_LINE_LIFETIME = 0.8; // fraction of the duration
const SHOUT_LINE_START_DISTANCE = 1.3; // in ship radii
const SHOUT_LINE_TRAVEL = 0.8; // in ship radii
const SHOUT_LINE_LENGTH = 16;
const SHOUT_LINE_WIDTH = 2.5;
const SHOUT_LINE_ANGLE_JITTER = 0.4;

// The exclamation mark popping up beside the ship
const SHOUT_MARK_POP_TIME = 0.2;
const SHOUT_MARK_FADE_START = 0.7;
const SHOUT_MARK_X_OFFSET = 1.5; // in ship radii
const SHOUT_MARK_Y_OFFSET = 1.8; // in ship radii
const SHOUT_MARK_ANGLE = 0.25;
const SHOUT_MARK_BODY_TOP = -9;
const SHOUT_MARK_BODY_HALF_WIDTH = 3.2;
const SHOUT_MARK_BODY_LENGTH = 14;
const SHOUT_MARK_DOT_Y = 8;
const SHOUT_MARK_DOT_RADIUS = 2.2;
const SHOUT_MARK_OUTLINE_WIDTH = 3;

export function drawShout(ctx: CanvasRenderingContext2D, shout: Shout): void {
  const { owner } = shout;

  const t = clamp01(shout.age / shout.duration);
  const radius = owner.hitboxBoundingRadius * SHOUT_RADIUS_MULTIPLIER;

  ctx.save();
  ctx.translate(owner.x, owner.y);
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';

  drawEmphasisLines(ctx, t, radius, owner.color);

  ctx.globalCompositeOperation = 'source-over';
  drawExclamationMark(ctx, shout, t, radius, owner.color);

  ctx.restore();
}

function drawEmphasisLines(ctx: CanvasRenderingContext2D, t: number, shipRadius: number, color: string): void {
  const lineT = clamp01(t / SHOUT_LINE_LIFETIME);
  if (lineT >= 1) {
    return;
  }

  const ease = easeOut(lineT);
  ctx.lineWidth = SHOUT_LINE_WIDTH;
  ctx.strokeStyle = withAlpha(color, 1 - lineT);
  ctx.beginPath();

  for (let i = 0; i < SHOUT_LINE_COUNT; i++) {
    const angle = (i / SHOUT_LINE_COUNT) * Math.PI * 2 + (hash(i * 4.7) - 0.5) * SHOUT_LINE_ANGLE_JITTER;
    const start = shipRadius * (SHOUT_LINE_START_DISTANCE + SHOUT_LINE_TRAVEL * ease);
    const end = start + SHOUT_LINE_LENGTH * (0.7 + 0.6 * hash(i * 2.3)) * (1 - lineT);

    ctx.moveTo(Math.cos(angle) * start, Math.sin(angle) * start);
    ctx.lineTo(Math.cos(angle) * end, Math.sin(angle) * end);
  }

  ctx.stroke();
}

function drawExclamationMark(
  ctx: CanvasRenderingContext2D,
  shout: Shout,
  t: number,
  shipRadius: number,
  color: string
): void {
  const scale = easeOutBack(clamp01(shout.age / SHOUT_MARK_POP_TIME));

  ctx.save();
  ctx.globalAlpha = 1 - smoothstep(SHOUT_MARK_FADE_START, 1, t);
  ctx.translate(shipRadius * SHOUT_MARK_X_OFFSET, -shipRadius * SHOUT_MARK_Y_OFFSET);
  ctx.rotate(SHOUT_MARK_ANGLE);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineWidth = SHOUT_MARK_OUTLINE_WIDTH;
  ctx.strokeStyle = darken(color, SHOUT_OUTLINE_COLOR_DARKEN_RATE);
  ctx.fillStyle = color;

  teardropPath(ctx, 0, SHOUT_MARK_BODY_TOP, SHOUT_MARK_BODY_HALF_WIDTH, SHOUT_MARK_BODY_LENGTH);
  ctx.stroke();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, SHOUT_MARK_DOT_Y, SHOUT_MARK_DOT_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fill();

  ctx.restore();
}
