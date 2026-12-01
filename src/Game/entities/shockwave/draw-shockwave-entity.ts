import { clamp01, hash } from 'spaceship-survival-3/Game/utils';
import type { Shockwave, ShockwaveLook } from './shockwave-entity';

const SNOWSTORM_PARTICLE_MAX_COUNT = 160;
const SNOWSTORM_PARTICLE_SPACING = 6;
const SNOWSTORM_TRAIL = 0.16;
const SNOWSTORM_SWIRL = 0.004;

export function drawShockwave(ctx: CanvasRenderingContext2D, wave: Shockwave): void {
  if (wave.radius < 1) {
    return;
  }

  const style = shockwaveLookStyleMap[wave.look];
  const t = clamp01(wave.radius / wave.maxRadius);
  const fade = 1 - t * t;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const band = ctx.createRadialGradient(wave.x, wave.y, wave.radius * 0.8, wave.x, wave.y, wave.radius);
  band.addColorStop(0, `rgba(${style.band}, 0)`);
  band.addColorStop(1, `rgba(${style.band}, ${style.bandOpacity * fade})`);
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
  ctx.fill();

  // The leading ring and a thinner one just behind it
  for (const [scale, width, strength] of [
    [1, 6 * (1 - t) + 2, 0.85],
    [0.93, 2, 0.4]
  ] as const) {
    ctx.beginPath();
    ctx.arc(wave.x, wave.y, wave.radius * scale, 0, Math.PI * 2);
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(${style.ring}, ${strength * fade})`;
    ctx.stroke();
  }

  ctx.restore();

  if (wave.look === 'snowstorm') {
    drawSnowstorm(ctx, wave);
  }
}

function drawSnowstorm(ctx: CanvasRenderingContext2D, snowstorm: Shockwave): void {
  const { x, y, radius, maxRadius } = snowstorm;
  if (radius < 8) {
    return;
  }
  const seed = snowstorm.seed ?? 0;
  const fade = (1 - clamp01(radius / maxRadius)) ** 1.2;
  const count = Math.min(SNOWSTORM_PARTICLE_MAX_COUNT, Math.round((Math.PI * 2 * radius) / SNOWSTORM_PARTICLE_SPACING));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';

  for (let i = 0; i < count; i++) {
    const angle = hash(i * 7.31 + seed) * Math.PI * 2 + radius * SNOWSTORM_SWIRL * (0.5 + hash(i + seed));
    const distance = radius * (1 - hash(i * 3.17 + seed) * SNOWSTORM_TRAIL);
    const px = x + Math.cos(angle) * distance;
    const py = y + Math.sin(angle) * distance;
    const alpha = fade * (0.3 + 0.7 * hash(i * 5.53 + seed));

    if (i % 7 === 0) {
      // Now and then, a flake big enough to show its shape: a small cross that turns with the storm
      const size = 2.2 + 2.2 * hash(i * 1.9 + seed);
      ctx.strokeStyle = `rgba(244, 250, 255, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let arm = 0; arm < 3; arm++) {
        const armAngle = angle + (arm * Math.PI) / 3;
        ctx.moveTo(px - Math.cos(armAngle) * size, py - Math.sin(armAngle) * size);
        ctx.lineTo(px + Math.cos(armAngle) * size, py + Math.sin(armAngle) * size);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = `rgba(244, 250, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, 0.8 + 1.5 * hash(i * 2.3 + seed), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

interface ShockwaveStyle {
  band: string;
  ring: string;
  bandOpacity: number;
}

const shockwaveLookStyleMap: Record<ShockwaveLook, ShockwaveStyle> = {
  normal: { band: '120, 200, 255', ring: '170, 230, 255', bandOpacity: 0.16 },
  snowstorm: { band: '214, 234, 255', ring: '244, 250, 255', bandOpacity: 0.2 }
};
