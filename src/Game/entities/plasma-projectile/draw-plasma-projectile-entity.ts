import { spaceshipGlobalConstants } from 'spaceship-survival-3/Game/spaceships';
import { hash, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { PlasmaProjectile } from './plasma-projectile-entity';

const PLASMA_EDGE_COLOR = '#8017ff';

const PLASMA_TRAIL_SEGMENTS = 14;
const PLASMA_TRAIL_WOBBLE = 3.2; // how far the trail sways sideways at its tail
const PLASMA_TRAIL_WOBBLE_SPEED = 28;
const PLASMA_TRAIL_WOBBLE_WAVES = 10; // radians of the sway along the trail
const PLASMA_TRAIL_LAYERS = [
  { width: 13, color: PLASMA_EDGE_COLOR, alpha: 0.35 },
  { width: 7.5, color: spaceshipGlobalConstants.engineBoost.flameColor, alpha: 0.6 },
  { width: 3, color: spaceshipGlobalConstants.engineBoost.flameCoreColor, alpha: 0.95 }
];

// Embers drifting off the trail
const PLASMA_EMBER_COUNT = 5;
const PLASMA_EMBER_DRIFT_SPEED = 2;
const PLASMA_EMBER_SPREAD = 9;
const PLASMA_EMBER_MIN_RADIUS = 0.8;
const PLASMA_EMBER_RADIUS_RANGE = 1.2;

// The glowing head
const PLASMA_HEAD_RADIUS = 22;
const PLASMA_HEAD_PULSE_RATE = 40;
const PLASMA_HEAD_PULSE_AMOUNT = 0.12;

// The flash where the projectiles are released
const PLASMA_MUZZLE_FLASH_TIME = 0.15;
const PLASMA_MUZZLE_FLASH_RADIUS = 28;
const PLASMA_MUZZLE_FLASH_ALPHA = 0.5;

export function drawPlasmaProjectile(ctx: CanvasRenderingContext2D, projectile: PlasmaProjectile): void {
  const directionX = Math.sin(projectile.angle);
  const directionY = -Math.cos(projectile.angle);

  // The trail is as long as it can be, but no longer than the way the projectile has come
  const traveled = Math.hypot(projectile.x - projectile.originX, projectile.y - projectile.originY);
  const trail = Math.min(entityGlobalConstants.plasmaProjectile.trailLength, traveled);
  const tailX = projectile.x - directionX * trail;
  const tailY = projectile.y - directionY * trail;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (trail > 1) {
    // Points along the trail, swaying sideways more and more towards the tail
    const points: [number, number][] = [];
    for (let i = 0; i <= PLASMA_TRAIL_SEGMENTS; i++) {
      const t = i / PLASMA_TRAIL_SEGMENTS; // 0 at the tail, 1 at the head
      const sway =
        Math.sin(projectile.age * PLASMA_TRAIL_WOBBLE_SPEED - t * PLASMA_TRAIL_WOBBLE_WAVES) *
        PLASMA_TRAIL_WOBBLE *
        (1 - t);
      points.push([
        tailX + (projectile.x - tailX) * t - directionY * sway,
        tailY + (projectile.y - tailY) * t + directionX * sway
      ]);
    }

    for (const { width, color, alpha } of PLASMA_TRAIL_LAYERS) {
      const flame = ctx.createLinearGradient(tailX, tailY, projectile.x, projectile.y);
      flame.addColorStop(0, withAlpha(color, 0));
      flame.addColorStop(1, withAlpha(color, alpha));

      ctx.strokeStyle = flame;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    // Embers drifting backwards along the trail while fading
    for (let i = 0; i < PLASMA_EMBER_COUNT; i++) {
      const seed = i + projectile.angle * 10;
      const drift = (projectile.age * PLASMA_EMBER_DRIFT_SPEED + i / PLASMA_EMBER_COUNT) % 1; // 0 at the head
      const side = (hash(seed * 3.7) - 0.5) * PLASMA_EMBER_SPREAD * drift;

      ctx.fillStyle = withAlpha(spaceshipGlobalConstants.engineBoost.flameCoreColor, (1 - drift) * 0.8);
      ctx.beginPath();
      ctx.arc(
        projectile.x - directionX * trail * drift - directionY * side,
        projectile.y - directionY * trail * drift + directionX * side,
        PLASMA_EMBER_MIN_RADIUS + PLASMA_EMBER_RADIUS_RANGE * hash(seed * 1.9),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // The head, pulsing
  const headRadius =
    PLASMA_HEAD_RADIUS * (1 + PLASMA_HEAD_PULSE_AMOUNT * Math.sin(projectile.age * PLASMA_HEAD_PULSE_RATE));
  const head = ctx.createRadialGradient(projectile.x, projectile.y, 0, projectile.x, projectile.y, headRadius);
  head.addColorStop(0, withAlpha('#ffffff', 0.95));
  head.addColorStop(0.3, withAlpha(spaceshipGlobalConstants.engineBoost.flameCoreColor, 0.9));
  head.addColorStop(0.6, withAlpha(spaceshipGlobalConstants.engineBoost.flameColor, 0.55));
  head.addColorStop(1, withAlpha(PLASMA_EDGE_COLOR, 0));
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(projectile.x, projectile.y, headRadius, 0, Math.PI * 2);
  ctx.fill();

  // The flash at the point of release
  if (projectile.age < PLASMA_MUZZLE_FLASH_TIME) {
    const t = projectile.age / PLASMA_MUZZLE_FLASH_TIME;
    const radius = PLASMA_MUZZLE_FLASH_RADIUS * (0.6 + 0.4 * t);
    const flash = ctx.createRadialGradient(
      projectile.originX,
      projectile.originY,
      0,
      projectile.originX,
      projectile.originY,
      radius
    );
    flash.addColorStop(
      0,
      withAlpha(spaceshipGlobalConstants.engineBoost.flameCoreColor, PLASMA_MUZZLE_FLASH_ALPHA * (1 - t))
    );
    flash.addColorStop(1, withAlpha(PLASMA_EDGE_COLOR, 0));
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(projectile.originX, projectile.originY, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
