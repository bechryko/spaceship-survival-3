import { clamp01, drawGlow, easeOut, hash, lighten, withAlpha } from 'spaceship-survival-3/Game/utils';
import type { Rebuild } from './rebuild-visual-effect';

const REBUILD_CORE_COLOR_LIGHTEN = 0.6;

// Rings of energy gathering onto the ship
const REBUILD_RING_COUNT = 3;
const REBUILD_RING_DELAY = 0.1; // fraction of the duration
const REBUILD_RING_LIFETIME = 0.45; // fraction of the duration
const REBUILD_RING_START_DISTANCE = 3.2; // in ship radii
const REBUILD_RING_END_DISTANCE = 1.1; // in ship radii
const REBUILD_RING_WIDTH = 2.5;
const REBUILD_RING_FADE_IN_RATE = 5;

// Pieces flying in to be put back together
const REBUILD_PIECE_COUNT = 16;
const REBUILD_PIECE_MAX_DELAY = 0.25; // fraction of the duration
const REBUILD_PIECE_LIFETIME = 0.5; // fraction of the duration
const REBUILD_PIECE_MIN_START_DISTANCE = 2.2; // in ship radii
const REBUILD_PIECE_MAX_START_DISTANCE = 4; // in ship radii
const REBUILD_PIECE_TARGET_SPREAD = 0.5; // in ship radii
const REBUILD_PIECE_TRAIL_LENGTH = 0.12; // as flight progress
const REBUILD_PIECE_TRAIL_WIDTH = 1.5;
const REBUILD_PIECE_MIN_SIZE = 2;
const REBUILD_PIECE_MAX_SIZE = 4;
const REBUILD_PIECE_SPIN = 4;
const REBUILD_PIECE_FADE_IN_RATE = 6;
const REBUILD_PIECE_FADE_OUT_START = 0.85;

// The flash when everything clicks into place
const REBUILD_FLASH_START = 0.6; // fraction of the duration
const REBUILD_FLASH_GLOW_RADIUS = 2.6; // in ship radii
const REBUILD_FLASH_GLOW_INTENSITY = 0.9;
const REBUILD_FLASH_RING_START_DISTANCE = 1.1; // in ship radii
const REBUILD_FLASH_RING_TRAVEL = 1.3; // in ship radii
const REBUILD_FLASH_RING_MAX_WIDTH = 3;
const REBUILD_FLASH_RING_MIN_WIDTH = 0.5;

export function drawRebuild(ctx: CanvasRenderingContext2D, rebuild: Rebuild): void {
  const { owner } = rebuild;

  const t = clamp01(rebuild.age / rebuild.duration);
  const radius = owner.hitboxBoundingRadius;
  const coreColor = lighten(owner.color, REBUILD_CORE_COLOR_LIGHTEN);

  ctx.save();
  ctx.translate(owner.x, owner.y);
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';

  drawRings(ctx, t, radius, owner.color);
  drawPieces(ctx, t, radius, owner.color, coreColor);
  drawFlash(ctx, t, radius, owner.color, coreColor);

  ctx.restore();
}

function drawRings(ctx: CanvasRenderingContext2D, t: number, shipRadius: number, color: string): void {
  ctx.lineWidth = REBUILD_RING_WIDTH;

  for (let i = 0; i < REBUILD_RING_COUNT; i++) {
    const ringT = (t - i * REBUILD_RING_DELAY) / REBUILD_RING_LIFETIME;
    if (ringT <= 0 || ringT >= 1) {
      continue;
    }

    // They speed up as they are pulled in
    const distance =
      REBUILD_RING_START_DISTANCE + (REBUILD_RING_END_DISTANCE - REBUILD_RING_START_DISTANCE) * ringT * ringT;
    const alpha = clamp01(ringT * REBUILD_RING_FADE_IN_RATE) * (1 - ringT ** 3);

    ctx.beginPath();
    ctx.arc(0, 0, shipRadius * distance, 0, Math.PI * 2);
    ctx.strokeStyle = withAlpha(color, alpha);
    ctx.stroke();
  }
}

function drawPieces(
  ctx: CanvasRenderingContext2D,
  t: number,
  shipRadius: number,
  color: string,
  coreColor: string
): void {
  for (let i = 0; i < REBUILD_PIECE_COUNT; i++) {
    const delay = hash(i * 5.53) * REBUILD_PIECE_MAX_DELAY;
    const progress = (t - delay) / REBUILD_PIECE_LIFETIME;
    if (progress <= 0 || progress >= 1) {
      continue;
    }

    const startAngle = hash(i * 7.31) * Math.PI * 2;
    const startDistance =
      shipRadius *
      (REBUILD_PIECE_MIN_START_DISTANCE +
        (REBUILD_PIECE_MAX_START_DISTANCE - REBUILD_PIECE_MIN_START_DISTANCE) * hash(i * 3.17));
    const startX = Math.cos(startAngle) * startDistance;
    const startY = Math.sin(startAngle) * startDistance;

    const targetAngle = hash(i * 2.9) * Math.PI * 2;
    const targetDistance = shipRadius * REBUILD_PIECE_TARGET_SPREAD * hash(i * 1.7);
    const targetX = Math.cos(targetAngle) * targetDistance;
    const targetY = Math.sin(targetAngle) * targetDistance;

    // They speed up as they are pulled in
    const x = startX + (targetX - startX) * progress * progress;
    const y = startY + (targetY - startY) * progress * progress;
    const trailProgress = Math.max(0, progress - REBUILD_PIECE_TRAIL_LENGTH);
    const trailX = startX + (targetX - startX) * trailProgress * trailProgress;
    const trailY = startY + (targetY - startY) * trailProgress * trailProgress;

    const alpha =
      clamp01(progress * REBUILD_PIECE_FADE_IN_RATE) *
      (1 - clamp01((progress - REBUILD_PIECE_FADE_OUT_START) / (1 - REBUILD_PIECE_FADE_OUT_START)));

    ctx.beginPath();
    ctx.moveTo(trailX, trailY);
    ctx.lineTo(x, y);
    ctx.lineWidth = REBUILD_PIECE_TRAIL_WIDTH;
    ctx.strokeStyle = withAlpha(color, alpha * 0.7);
    ctx.stroke();

    const size = REBUILD_PIECE_MIN_SIZE + (REBUILD_PIECE_MAX_SIZE - REBUILD_PIECE_MIN_SIZE) * hash(i * 4.1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(startAngle + progress * REBUILD_PIECE_SPIN);
    ctx.fillStyle = withAlpha(coreColor, alpha);
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.restore();
  }
}

function drawFlash(
  ctx: CanvasRenderingContext2D,
  t: number,
  shipRadius: number,
  color: string,
  coreColor: string
): void {
  const flashT = (t - REBUILD_FLASH_START) / (1 - REBUILD_FLASH_START);
  if (flashT <= 0) {
    return;
  }

  const fade = 1 - flashT;

  drawGlow(ctx, 0, 0, shipRadius * REBUILD_FLASH_GLOW_RADIUS, color, REBUILD_FLASH_GLOW_INTENSITY * fade ** 1.5);

  ctx.beginPath();
  ctx.arc(
    0,
    0,
    shipRadius * (REBUILD_FLASH_RING_START_DISTANCE + REBUILD_FLASH_RING_TRAVEL * easeOut(flashT)),
    0,
    Math.PI * 2
  );
  ctx.lineWidth = REBUILD_FLASH_RING_MIN_WIDTH + (REBUILD_FLASH_RING_MAX_WIDTH - REBUILD_FLASH_RING_MIN_WIDTH) * fade;
  ctx.strokeStyle = withAlpha(coreColor, fade);
  ctx.stroke();
}
