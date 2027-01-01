import type { Polygon } from '../models';
import { withAlpha } from './hex-colors';

/**
 * A soft spot of light that fades out like real light does. `squash` flattens it vertically,
 * for the disc of a galaxy seen at an angle.
 */
export function drawGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  hexColor: string,
  intensity: number = 1,
  squash: number = 1,
  innerRadius: number = 0
): void {
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);

  for (const t of [0, 0.15, 0.35, 0.6, 1]) {
    const total = 1 - innerRadius;
    const t2 = innerRadius + t * total;
    gradient.addColorStop(t, withAlpha(hexColor, (1 - t2) ** 2));
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);
  ctx.globalAlpha = intensity;
  ctx.fillStyle = gradient;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

export function teardropPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  halfWidth: number,
  length: number,
  direction: 1 | -1 = 1
): void {
  ctx.beginPath();
  ctx.moveTo(x - halfWidth, y);
  ctx.quadraticCurveTo(x - halfWidth * 0.6, y + length * 0.55 * direction, x, y + length * direction);
  ctx.quadraticCurveTo(x + halfWidth * 0.6, y + length * 0.55 * direction, x + halfWidth, y);
  ctx.closePath();
}

export function polygonPath(ctx: CanvasRenderingContext2D, polygon: Polygon): void {
  polygon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
}
