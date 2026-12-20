import {
  boundingRadius,
  clamp01,
  drawGlow,
  easeOut,
  hash,
  polygonPath,
  withAlpha
} from 'spaceship-survival-3/Game/utils';
import type { ArmorBreak } from './armor-break-visual-effect';

const ARMOR_BREAK_SHARD_COLOR = '#dfe8f2';
const ARMOR_BREAK_FLASH_COLOR = '#ffd9a0';

// The outline of the armor, flying outwards
const ARMOR_BREAK_RING_START_SCALE = 1.22; // of the hull, where the armor was
const ARMOR_BREAK_RING_TRAVEL = 0.8; // of the hull
const ARMOR_BREAK_RING_WIDTH = 3;

// The flash of the armor giving way
const ARMOR_BREAK_GLOW_RADIUS = 2.4; // in hull radii
const ARMOR_BREAK_GLOW_INTENSITY = 0.8;

// Pieces of the plating
const ARMOR_BREAK_SHARD_COUNT = 10;
const ARMOR_BREAK_SHARD_START_DISTANCE = 1.1; // in hull radii
const ARMOR_BREAK_SHARD_TRAVEL = 55;
const ARMOR_BREAK_SHARD_ANGLE_JITTER = 0.5;
const ARMOR_BREAK_SHARD_LENGTH = 7;
const ARMOR_BREAK_SHARD_WIDTH = 2.5;
const ARMOR_BREAK_SHARD_SPIN = 6;

export function drawArmorBreak(ctx: CanvasRenderingContext2D, armorBreak: ArmorBreak): void {
  const { owner } = armorBreak;

  const t = clamp01(armorBreak.age / armorBreak.duration);
  const radius = boundingRadius(owner.shape.hull);
  const fade = 1 - t;

  ctx.save();
  ctx.translate(owner.x, owner.y);
  ctx.globalCompositeOperation = 'lighter';

  drawGlow(
    ctx,
    0,
    0,
    radius * ARMOR_BREAK_GLOW_RADIUS,
    ARMOR_BREAK_FLASH_COLOR,
    ARMOR_BREAK_GLOW_INTENSITY * fade ** 2
  );

  // The armor's outline expanding away from the hull
  const scale = ARMOR_BREAK_RING_START_SCALE + ARMOR_BREAK_RING_TRAVEL * easeOut(t);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.beginPath();
  polygonPath(ctx, owner.shape.hull);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = (ARMOR_BREAK_RING_WIDTH * fade) / scale;
  ctx.strokeStyle = withAlpha(ARMOR_BREAK_FLASH_COLOR, fade);
  ctx.stroke();
  ctx.restore();

  // Shards of plating flying out and spinning
  for (let i = 0; i < ARMOR_BREAK_SHARD_COUNT; i++) {
    const angle = (i / ARMOR_BREAK_SHARD_COUNT) * Math.PI * 2 + (hash(i * 4.7) - 0.5) * ARMOR_BREAK_SHARD_ANGLE_JITTER;
    const distance =
      radius * ARMOR_BREAK_SHARD_START_DISTANCE + ARMOR_BREAK_SHARD_TRAVEL * easeOut(t) * (0.7 + 0.6 * hash(i * 2.3));
    const spin = angle + t * ARMOR_BREAK_SHARD_SPIN * (hash(i * 1.9) - 0.5) * 2;

    ctx.save();
    ctx.translate(Math.cos(angle) * distance, Math.sin(angle) * distance);
    ctx.rotate(spin);
    ctx.fillStyle = withAlpha(ARMOR_BREAK_SHARD_COLOR, fade ** 1.5);
    ctx.fillRect(
      -ARMOR_BREAK_SHARD_LENGTH / 2,
      -ARMOR_BREAK_SHARD_WIDTH / 2,
      ARMOR_BREAK_SHARD_LENGTH,
      ARMOR_BREAK_SHARD_WIDTH
    );
    ctx.restore();
  }

  ctx.restore();
}
