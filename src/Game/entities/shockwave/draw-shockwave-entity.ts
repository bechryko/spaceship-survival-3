import { clamp01 } from 'spaceship-survival-3/Game/utils';
import type { Shockwave } from './shockwave-entity';

export function drawShockwave(ctx: CanvasRenderingContext2D, wave: Shockwave): void {
  if (wave.radius < 1) {
    return;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const t = clamp01(wave.radius / wave.maxRadius);
  const fade = 1 - t * t;

  // A soft band just inside the leading edge
  const inner = Math.max(0, wave.radius * 0.8);
  const band = ctx.createRadialGradient(wave.x, wave.y, inner, wave.x, wave.y, wave.radius);
  band.addColorStop(0, 'rgba(120, 200, 255, 0)');
  band.addColorStop(1, `rgba(120, 200, 255, ${0.16 * fade})`);
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
  ctx.fill();

  // Leading ring and a thinner one trailing it
  for (const [scale, width, strength] of [
    [1, 6 * (1 - t) + 2, 0.85],
    [0.93, 2, 0.4]
  ] as const) {
    ctx.beginPath();
    ctx.arc(wave.x, wave.y, wave.radius * scale, 0, Math.PI * 2);
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(170, 230, 255, ${strength * fade})`;
    ctx.stroke();
  }

  ctx.restore();
}
