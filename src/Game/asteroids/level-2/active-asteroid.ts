import type { GameState } from 'spaceship-survival-3/Game/core';
import { EntityType } from 'spaceship-survival-3/Game/entities';
import type { Point } from 'spaceship-survival-3/Game/models';
import {
  findEffect,
  ignoreSpaceship,
  SpaceshipEffectType,
  spaceshipGlobalConstants
} from 'spaceship-survival-3/Game/spaceships';
import { between, clamp, hash, randomAngle, withAlpha } from 'spaceship-survival-3/Game/utils';
import type { ActiveAsteroidActivity, Asteroid } from '../asteroid';
import { asteroidGlobalConstants } from '../asteroid-global-constants';
import { getOutlinePoint } from '../asteroid-utils';
import { pushAsteroid } from '../modify-asteroid';

// =====================================================================================
// Constants
// =====================================================================================

const MIN_QUIET_TIME = 0.75;
const MAX_QUIET_TIME = 2;

const ASTEROID_PUSH_ACCELERATION = 100;
const RECOIL_ACCELERATION = 50;
const ENTITY_PUSH_SPEED = 350;
const SPACESHIP_PUSH_ACCELERATION = 1500;
const BLOWN_ENTITY_RADIUS = 20;

const BLOW_MIN_DURATION = 0.5;
const BLOW_MAX_DURATION = 1.25;
const BLOW_RANGE_MULTIPLIER = 1.5;
const BLOW_HALF_ANGLE = 0.3; // radians
const BLOW_NOZZLE_WIDTH_MULTIPLIER = 0.1;
const BLOW_FALLOFF = 0.75; // the push is this much weaker at the far end of the blow
const BLOW_STRENGTH_ASTEROID_REFERENCE_RADIUS = 100;

const PLUME_PUFF_COUNT = 16;
const PLUME_PUFF_INNER_COLOR = '#bcff98';
const PLUME_PUFF_OUTER_COLOR = '#73cf41';
const PLUME_SPEED = 1.6; // how fast the gas streams along the blow, in total blow lengths per second
const PLUME_FADE_IN = 0.15;
const PLUME_FADE_OUT = 0.4;
const PLUME_DUST_COLOR = '#ecfce2';

const VENT_GLOW_INNER_COLOR = '#b3ff81';
const VENT_GLOW_OUTER_COLOR = '#2a7322';

const BLOWABLE_ENTITY_TYPES = new Set([
  EntityType.BOMB,
  EntityType.ROCKET,
  EntityType.SCIENCE_PROBE,
  EntityType.MINER_DRONE
]);

// =====================================================================================
// Creation
// =====================================================================================

export function initAsteroidActivity(): ActiveAsteroidActivity {
  return {
    isVenting: false,
    age: 0,
    duration: between(
      asteroidGlobalConstants.active.minStartingQuietTime,
      asteroidGlobalConstants.active.maxStartingQuietTime,
      {
        floor: false
      }
    ),
    angle: 0,
    seed: between(0, 1000)
  };
}

// =====================================================================================
// Tick
// =====================================================================================

export function tickActiveAsteroid(asteroid: Asteroid, state: GameState, deltaTime: number): void {
  const activity = asteroid.data.activity;
  if (!activity) {
    return;
  }

  activity.age += deltaTime;

  if (!activity.isVenting) {
    if (activity.age >= activity.duration) {
      activity.isVenting = true;
      activity.age = 0;
      activity.duration = between(BLOW_MIN_DURATION, BLOW_MAX_DURATION, { floor: false });
      activity.angle = randomAngle();
    }
  } else {
    blow(asteroid, activity, state, deltaTime);

    for (const entity of state.entities) {
      if (
        !entity.active ||
        entity.type !== EntityType.SCIENCE_PROBE ||
        !(entity.target === asteroid && entity.phase === 'analyzing')
      ) {
        continue;
      }

      entity.phase = 'lost';
      entity.lostTime = 0;
    }

    if (activity.age >= activity.duration) {
      activity.isVenting = false;
      activity.age = 0;
      activity.duration = between(MIN_QUIET_TIME, MAX_QUIET_TIME, { floor: false });
    }
  }
}

function blow(asteroid: Asteroid, activity: ActiveAsteroidActivity, state: GameState, deltaTime: number): void {
  const vent = getVent(asteroid, activity);
  const { angle } = activity;
  const blowRange = asteroid.r * BLOW_RANGE_MULTIPLIER;
  const nozzleHalfWidth = (asteroid.r * BLOW_NOZZLE_WIDTH_MULTIPLIER) / 2;

  for (const other of state.asteroids) {
    if (other === asteroid || !other.active) {
      continue;
    }

    const strength = getBlowStrength(vent, angle, blowRange, nozzleHalfWidth, other.x, other.y, other.r);
    if (strength > 0) {
      const inertia = clamp(other.r / BLOW_STRENGTH_ASTEROID_REFERENCE_RADIUS, 0.7, 1.6);
      pushAsteroid(other, state, ((ASTEROID_PUSH_ACCELERATION * strength) / inertia) * deltaTime, angle);
    }
  }

  for (const anyEntity of state.entities) {
    if (!anyEntity.active || !BLOWABLE_ENTITY_TYPES.has(anyEntity.type)) {
      continue;
    }

    const entity = anyEntity as { x: number; y: number };
    const strength = getBlowStrength(vent, angle, blowRange, nozzleHalfWidth, entity.x, entity.y, BLOWN_ENTITY_RADIUS);
    if (strength > 0) {
      entity.x += Math.cos(angle) * ENTITY_PUSH_SPEED * strength * deltaTime;
      entity.y += Math.sin(angle) * ENTITY_PUSH_SPEED * strength * deltaTime;
    }
  }

  for (const player of state.players) {
    if (!player.alive || ignoreSpaceship(player) || findEffect(player, SpaceshipEffectType.SHIELD)) {
      continue;
    }

    const strength = getBlowStrength(
      vent,
      angle,
      blowRange,
      nozzleHalfWidth,
      player.x,
      player.y,
      player.hitboxBoundingRadius
    );
    if (strength > 0) {
      player.velocityHorizontal += Math.cos(angle) * strength * SPACESHIP_PUSH_ACCELERATION * deltaTime;

      if (player.y < spaceshipGlobalConstants.defaultY) {
        player.velocity += Math.sin(angle) * strength * SPACESHIP_PUSH_ACCELERATION * deltaTime;
      }
    }
  }

  pushAsteroid(asteroid, state, RECOIL_ACCELERATION * deltaTime, angle + Math.PI);
}

// =====================================================================================
// Draw
// =====================================================================================

export function drawActiveAsteroidActivity(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  const { r } = asteroid;
  const activity = asteroid.data.activity;
  if (!activity) {
    return;
  }

  if (activity.isVenting) {
    const [ventX, ventY] = getVent(asteroid, activity);
    const flicker = 0.85 + 0.15 * Math.sin(activity.age * 40);
    drawVentGlow(ctx, ventX, ventY, r * (0.2 + 0.25), 0.85 * flicker);
    drawGasPlume(ctx, asteroid, activity);
  }
}

function drawGasPlume(ctx: CanvasRenderingContext2D, asteroid: Asteroid, activity: ActiveAsteroidActivity): void {
  const [ventX, ventY] = getVent(asteroid, activity);
  const dirX = Math.cos(activity.angle);
  const dirY = Math.sin(activity.angle);
  const sideX = -dirY;
  const sideY = dirX;

  const blowRange = asteroid.r * BLOW_RANGE_MULTIPLIER;

  const timer = activity.duration - activity.age;
  const envelope = activity.isVenting
    ? Math.min(clamp(activity.age / PLUME_FADE_IN, 0, 1), clamp(timer / PLUME_FADE_OUT, 0, 1))
    : 0;
  const clock = activity.isVenting ? activity.age : timer * 0.5;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const nozzleHalfWidth = (asteroid.r * BLOW_NOZZLE_WIDTH_MULTIPLIER) / 2;

  for (let i = 0; i < PLUME_PUFF_COUNT; i++) {
    const t = (((clock * PLUME_SPEED + i / PLUME_PUFF_COUNT + hash(i + activity.seed) * 0.1) % 1) + 1) % 1;
    const distance = t * blowRange;
    const spread = nozzleHalfWidth + distance * Math.tan(BLOW_HALF_ANGLE);
    const offset = (hash(i * 3.7 + activity.seed) - 0.5) * 1.6 * spread * 0.7;
    const px = ventX + dirX * distance + sideX * offset;
    const py = ventY + dirY * distance + sideY * offset;
    const radius = 7 + spread * 0.55;
    const alpha = (1 - t) ** 1.3 * 0.2 * envelope;
    if (alpha < 0.004) {
      continue;
    }

    const puff = ctx.createRadialGradient(px, py, 0, px, py, radius);
    puff.addColorStop(0, withAlpha(PLUME_PUFF_INNER_COLOR, alpha));
    puff.addColorStop(1, withAlpha(PLUME_PUFF_OUTER_COLOR, 0));
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fast specks of ice and dust carried along by the gas
  for (let i = 0; i < 26; i++) {
    const t = (((clock * PLUME_SPEED * 1.8 + hash(i * 1.3 + activity.seed)) % 1) + 1) % 1;
    const distance = t * blowRange * 1.05;
    const spread = nozzleHalfWidth + distance * Math.tan(BLOW_HALF_ANGLE);
    const offset = (hash(i * 6.1 + activity.seed) - 0.5) * 2 * spread * 0.85;

    ctx.fillStyle = withAlpha(PLUME_DUST_COLOR, (1 - t) * 0.7 * envelope);
    ctx.beginPath();
    ctx.arc(
      ventX + dirX * distance + sideX * offset,
      ventY + dirY * distance + sideY * offset,
      0.8 + 1.2 * hash(i + activity.seed),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  drawVentGlow(ctx, ventX, ventY, 26, 0.7 * envelope);

  ctx.restore();
}

/** A pale green glow, used for the vent. */
function drawVentGlow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, alpha: number): void {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, withAlpha(VENT_GLOW_INNER_COLOR, alpha));
  glow.addColorStop(0.4, withAlpha(VENT_GLOW_OUTER_COLOR, alpha * 0.4));
  glow.addColorStop(1, withAlpha(VENT_GLOW_OUTER_COLOR, 0));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =====================================================================================
// Helper functions
// =====================================================================================

function getVent(asteroid: Asteroid, activity: ActiveAsteroidActivity): Point {
  const distance = getOutlinePoint(asteroid.hitbox.shape, activity.angle - asteroid.hitbox.angle).distance * asteroid.r;
  return [asteroid.x + Math.cos(activity.angle) * distance, asteroid.y + Math.sin(activity.angle) * distance];
}

/**
 * How strongly the blow reaches a round object, from 0 (not at all) to 1 (right at the vent). It is the cone from the
 * vent, widened by the object's radius, so an object only has to touch it.
 */
function getBlowStrength(
  vent: Point,
  angle: number,
  blowRange: number,
  nozzleHalfWidth: number,
  x: number,
  y: number,
  radius: number
): number {
  const dx = x - vent[0];
  const dy = y - vent[1];
  const along = dx * Math.cos(angle) + dy * Math.sin(angle); // distance along the blow
  const across = Math.abs(dx * Math.sin(angle) - dy * Math.cos(angle)); // distance from its middle line

  if (along + radius < 0 || along - radius > blowRange) {
    return 0;
  }

  const halfWidth = nozzleHalfWidth + Math.max(0, along) * Math.tan(BLOW_HALF_ANGLE);
  if (across - radius > halfWidth) {
    return 0;
  }

  return 1 - BLOW_FALLOFF * clamp(along / blowRange, 0, 1);
}
