import { GameState } from 'spaceship-survival-3/Game/core';
import { EntityType } from 'spaceship-survival-3/Game/entities';
import { Point } from 'spaceship-survival-3/Game/models';
import { findEffect, SpaceshipEffectType } from 'spaceship-survival-3/Game/spaceships';
import { between, boundingRadius, clamp, hash, randomAngle, withAlpha } from 'spaceship-survival-3/Game/utils';
import { ActiveAsteroidActivity, Asteroid } from '../asteroid';
import { pushAsteroid } from '../modify-asteroid';

// =====================================================================================
// Constants
// =====================================================================================

const MIN_QUIET_TIME = 0.5;
const MAX_QUIET_TIME = 2;

const ASTEROID_PUSH_ACCELERATION = 100;
const RECOIL_ACCELERATION = 50;
const ENTITY_PUSH_SPEED = 350;
const SPACESHIP_PUSH_X_ACCELERATION = 1500;
const BLOWN_ENTITY_RADIUS = 20;

const JET_MIN_DURATION = 0.5;
const JET_MAX_DURATION = 1.25;
const JET_RANGE_MULTIPLIER = 1.5;
const JET_HALF_ANGLE = 0.3; // radians
const JET_NOZZLE_WIDTH_MULTIPLIER = 0.1;
const JET_FALLOFF = 0.75; // the push is this much weaker at the far end of the jet
const JET_STRENGTH_ASTEROID_REFERENCE_RADIUS = 100;

const PLUME_PUFF_COUNT = 16;
const PLUME_PUFF_INNER_COLOR = '#bcff98';
const PLUME_PUFF_OUTER_COLOR = '#73cf41';
const PLUME_SPEED = 1.6; // how fast the gas streams along the jet, in jet lengths per second
const PLUME_FADE_IN = 0.15;
const PLUME_FADE_OUT = 0.4;
const PLUME_DUST_COLOR = '#ecfce2';

const VENT_GLOW_INNER_COLOR = '#b3ff81';
const VENT_GLOW_OUTER_COLOR = '#2a7322';

// =====================================================================================
// Tick
// =====================================================================================

export function tickActiveAsteroid(asteroid: Asteroid, state: GameState, deltaTime: number): void {
  const activity = asteroid.data.activity!;
  activity.age += deltaTime;

  if (!activity.isVenting) {
    if (activity.age >= activity.duration) {
      activity.isVenting = true;
      activity.age = 0;
      activity.duration = between(JET_MIN_DURATION, JET_MAX_DURATION, { floor: false });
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
  const jetRange = asteroid.r * JET_RANGE_MULTIPLIER;
  const nozzleHalfWidth = (asteroid.r * JET_NOZZLE_WIDTH_MULTIPLIER) / 2;

  for (const other of state.asteroids) {
    if (other === asteroid || !other.active) {
      continue;
    }

    const strength = getJetStrength(vent, angle, jetRange, nozzleHalfWidth, other.x, other.y, other.r);
    if (strength > 0) {
      const inertia = clamp(other.r / JET_STRENGTH_ASTEROID_REFERENCE_RADIUS, 0.7, 1.6);
      pushAsteroid(other, state, ((ASTEROID_PUSH_ACCELERATION * strength) / inertia) * deltaTime, angle);
    }
  }

  for (const entity of state.entities) {
    if (
      !entity.active ||
      !(
        entity.type === EntityType.BOMB ||
        entity.type === EntityType.ROCKET ||
        entity.type === EntityType.SCIENCE_PROBE
      )
    ) {
      continue;
    }

    const strength = getJetStrength(vent, angle, jetRange, nozzleHalfWidth, entity.x, entity.y, BLOWN_ENTITY_RADIUS);
    if (strength > 0) {
      entity.x += Math.cos(angle) * ENTITY_PUSH_SPEED * strength * deltaTime;
      entity.y += Math.sin(angle) * ENTITY_PUSH_SPEED * strength * deltaTime;
    }
  }

  for (const player of state.players) {
    if (!player.alive || findEffect(player, SpaceshipEffectType.SHIELD)) {
      continue;
    }

    const strength = getJetStrength(
      vent,
      angle,
      jetRange,
      nozzleHalfWidth,
      player.x,
      player.y,
      boundingRadius(player.shape.hitbox)
    );
    if (strength > 0) {
      player.velocityHorizontal += Math.cos(angle) * strength * SPACESHIP_PUSH_X_ACCELERATION * deltaTime;
    }
  }

  pushAsteroid(asteroid, state, RECOIL_ACCELERATION * deltaTime, angle + Math.PI);
}

// =====================================================================================
// Draw
// =====================================================================================

export function drawActiveAsteroidActivity(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  const { r } = asteroid;
  const activity = asteroid.data.activity!;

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

  const jetRange = asteroid.r * JET_RANGE_MULTIPLIER;

  const timer = activity.duration - activity.age;
  const envelope = activity.isVenting
    ? Math.min(clamp(activity.age / PLUME_FADE_IN, 0, 1), clamp(timer / PLUME_FADE_OUT, 0, 1))
    : 0;
  const clock = activity.isVenting ? activity.age : timer * 0.5;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const nozzleHalfWidth = (asteroid.r * JET_NOZZLE_WIDTH_MULTIPLIER) / 2;

  for (let i = 0; i < PLUME_PUFF_COUNT; i++) {
    // Each puff starts at the vent and moves out along the jet, then starts again
    const t = (((clock * PLUME_SPEED + i / PLUME_PUFF_COUNT + hash(i + activity.seed) * 0.1) % 1) + 1) % 1;
    const distance = t * jetRange;
    const spread = nozzleHalfWidth + distance * Math.tan(JET_HALF_ANGLE);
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
    const distance = t * jetRange * 1.05;
    const spread = nozzleHalfWidth + distance * Math.tan(JET_HALF_ANGLE);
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

/** Where the gas comes out: the point of the outline in the direction of the jet. It slides along the surface as the asteroid turns. */
function getVent(asteroid: Asteroid, activity: ActiveAsteroidActivity): Point {
  const distance = outlineDistance(asteroid.shape, activity.angle - asteroid.angle) * asteroid.r;
  return [asteroid.x + Math.cos(activity.angle) * distance, asteroid.y + Math.sin(activity.angle) * distance];
}

/** How far from the middle of the asteroid its outline is, in a direction, in unit space. */
function outlineDistance(shape: readonly Point[], angle: number): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let nearest = Infinity;

  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[j];
    const ex = shape[i][0] - ax;
    const ey = shape[i][1] - ay;
    const denominator = dx * ey - dy * ex;
    if (Math.abs(denominator) < 1e-9) continue;

    const distance = (ax * ey - ay * ex) / denominator;
    const position = (ax * dy - ay * dx) / denominator;
    if (distance > 0 && position >= 0 && position <= 1) {
      nearest = Math.min(nearest, distance);
    }
  }

  return Number.isFinite(nearest) ? nearest : 1;
}

/**
 * How strongly the jet reaches a round object, from 0 (not at all) to 1 (right at the vent). It is the cone from the
 * vent, widened by the object's radius, so an object only has to touch it.
 */
function getJetStrength(
  vent: Point,
  angle: number,
  jetRange: number,
  nozzleHalfWidth: number,
  x: number,
  y: number,
  radius: number
): number {
  const dx = x - vent[0];
  const dy = y - vent[1];
  const along = dx * Math.cos(angle) + dy * Math.sin(angle); // distance along the jet
  const across = Math.abs(dx * Math.sin(angle) - dy * Math.cos(angle)); // distance from its middle line

  if (along + radius < 0 || along - radius > jetRange) {
    return 0;
  }

  const halfWidth = nozzleHalfWidth + Math.max(0, along) * Math.tan(JET_HALF_ANGLE);
  if (across - radius > halfWidth) {
    return 0;
  }

  return 1 - JET_FALLOFF * clamp(along / jetRange, 0, 1);
}
