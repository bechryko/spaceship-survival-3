import type { Point } from 'spaceship-survival-3/Game/models';
import { AbilityAlmanac, AbilityClass, Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { easeOutCubic, hash } from 'spaceship-survival-3/Game/utils';
import type { PlasmaJet } from './plasma-jet-entity';

const PLASMA_JET_EDGE_SEGMENTS = 18;
const PLASMA_JET_STREAK_COUNT = 22;

export function drawPlasmaJet(ctx: CanvasRenderingContext2D, plasmaJet: PlasmaJet, time: number): void {
  const plasmaJetStats = AbilityAlmanac[AbilityClass.SCIENTIST].e;

  const spaceship = plasmaJet.owner;
  const k = plasmaJet.intensity;
  const range = plasmaJetStats.range * easeOutCubic(plasmaJet.intensity);
  if (k <= 0 || range < 2) {
    return;
  }

  const nozzleY = spaceship.y - plasmaJetStats.noseOffset;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Three layers, from a wide violet haze to a thin white-hot core. Each fades out toward the far end.
  const layers = [
    { width: 1, color: '150, 90, 255', alpha: 0.5, seed: 0 },
    { width: 0.6, color: '100, 170, 255', alpha: 0.55, seed: 3 },
    { width: 0.22, color: '225, 250, 255', alpha: 0.85, seed: 6 }
  ];

  for (const layer of layers) {
    const gradient = ctx.createLinearGradient(0, nozzleY, 0, nozzleY - range);
    gradient.addColorStop(0, `rgba(${layer.color}, ${layer.alpha * k})`);
    gradient.addColorStop(0.55, `rgba(${layer.color}, ${layer.alpha * 0.4 * k})`);
    gradient.addColorStop(1, `rgba(${layer.color}, 0)`);
    ctx.fillStyle = gradient;
    tracePlasma(ctx, spaceship, range, layer.width, time, layer.seed);
    ctx.fill();
  }

  // Streaks of plasma running outward along the jet
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < PLASMA_JET_STREAK_COUNT; i++) {
    const u = (((time * 0.9 + hash(i) + i / PLASMA_JET_STREAK_COUNT) % 1) + 1) % 1;
    const distance = u * range;
    const lateral =
      (hash(i + 50) - 0.5) *
      2 *
      (plasmaJetStats.nozzleHalfWidth + distance * Math.tan(plasmaJetStats.halfAngle)) *
      0.85;
    const x = spaceship.x + lateral;
    const y = nozzleY - distance;

    ctx.strokeStyle = `rgba(200, 235, 255, ${(1 - u) * 0.8 * k})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - lateral * 0.04, y + 10 + 14 * u);
    ctx.stroke();
  }

  // Bright flare at the nozzle
  const flareRadius = (16 + 5 * Math.sin(time * 30)) * k;
  if (flareRadius > 0.5) {
    const flare = ctx.createRadialGradient(spaceship.x, nozzleY, 0, spaceship.x, nozzleY, flareRadius);
    flare.addColorStop(0, `rgba(255, 255, 255, ${0.9 * k})`);
    flare.addColorStop(0.4, `rgba(140, 190, 255, ${0.6 * k})`);
    flare.addColorStop(1, 'rgba(120, 90, 255, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(spaceship.x, nozzleY, flareRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // A flickering glow on every asteroid the plasma is hitting
  for (const asteroid of plasmaJet.affected) {
    const radius = asteroid.r * 1.25;
    const glow = ctx.createRadialGradient(asteroid.x, asteroid.y, 0, asteroid.x, asteroid.y, radius);
    glow.addColorStop(0, `rgba(170, 130, 255, ${(0.18 + 0.1 * Math.sin(time * 20 + asteroid.x * 0.1)) * k})`);
    glow.addColorStop(1, 'rgba(120, 90, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(asteroid.x, asteroid.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * The jet's outline with edges that ripple like a flame. `width` scales its width, so the same
 * outline can be used for the narrower inner layers.
 */
function tracePlasma(
  ctx: CanvasRenderingContext2D,
  spaceship: Spaceship,
  range: number,
  width: number,
  time: number,
  seed: number
) {
  const plasmaJetStats = AbilityAlmanac[AbilityClass.SCIENTIST].e;

  const nozzleY = spaceship.y - plasmaJetStats.noseOffset;
  const edge = (side: -1 | 1) =>
    Array.from({ length: PLASMA_JET_EDGE_SEGMENTS + 1 }, (_, k) => {
      const t = k / PLASMA_JET_EDGE_SEGMENTS;
      const ripple =
        Math.sin(time * 14 + k * 0.8 + seed + (side === 1 ? 2 : 0)) * 3 + Math.sin(time * 23 + k * 1.7 + seed) * 2;
      return [
        spaceship.x +
          side *
            ((plasmaJetStats.nozzleHalfWidth + range * t * Math.tan(plasmaJetStats.halfAngle)) * width +
              ripple * t * width),
        nozzleY - range * t
      ] as Point;
    });

  const left = edge(-1);
  const right = edge(1).reverse();

  ctx.beginPath();
  [...left, ...right].forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}
