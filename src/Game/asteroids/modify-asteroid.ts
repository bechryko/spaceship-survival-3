import type { GameState } from '../core';
import { getDistanceToAsteroid } from '../entities/hit-tests';
import type { HSLColor, Polygon, Range } from '../models';
import { clamp01, getNumberOrRangeValue, hslToHex, randomAngle, rotateAndScalePolygon } from '../utils';
import { type Asteroid, type AsteroidData, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { AsteroidCreationModifiers, createAsteroid } from './create-asteroid';
import { destroyAsteroid } from './destroy-asteroid';

interface AsteroidTransform {
  type?: AsteroidType;
  velocity?: number | Range;
  color?: HSLColor<number | Range>;
  r?: number;
  shape?: Polygon;
  data?: AsteroidData;
}

export function transformAsteroid(asteroid: Asteroid, transform: AsteroidTransform): void {
  if (transform.type !== undefined) {
    asteroid.type = transform.type;
  }
  if (transform.velocity !== undefined) {
    asteroid.velocity = getNumberOrRangeValue(transform.velocity);
  }
  if (transform.color) {
    asteroid.color = {
      hue: getNumberOrRangeValue(transform.color.hue),
      saturation: getNumberOrRangeValue(transform.color.saturation),
      lightness: getNumberOrRangeValue(transform.color.lightness)
    };
  }
  if (transform.r) {
    asteroid.r = transform.r;
    asteroid.hitbox.rotatedScaledShape = rotateAndScalePolygon(
      asteroid.hitbox.shape,
      asteroid.hitbox.angle,
      asteroid.r
    );
  }
  if (transform.shape) {
    asteroid.hitbox.shape = transform.shape;
    asteroid.hitbox.rotatedScaledShape = rotateAndScalePolygon(
      asteroid.hitbox.shape,
      asteroid.hitbox.angle,
      asteroid.r
    );
  }
  if (transform.data) {
    asteroid.data = transform.data;
  }
}

export function spawnAsteroid(
  state: GameState,
  didSpawnNaturally = true,
  creationModifiers: AsteroidCreationModifiers = {}
): Asteroid {
  const inactiveAsteroid = state.asteroids.find(a => !a.active);
  let asteroid: Asteroid;

  if (inactiveAsteroid) {
    asteroid = createAsteroid(state, didSpawnNaturally, creationModifiers, inactiveAsteroid);
  } else {
    asteroid = createAsteroid(state, didSpawnNaturally, creationModifiers);
    state.asteroids.push(asteroid);
  }

  if (didSpawnNaturally) {
    state.statistics.asteroidsSpawned++;
    state.asteroidSpawning.timer.spawnTime = getAsteroidSpawnTimer(state);
    state.asteroidSpawning.timer.elapsed = 0;
  }

  return asteroid;
}

function getAsteroidSpawnTimer(state: GameState): number {
  const { slow, fast, slowThreshold, fastThreshold } = state.asteroidSpawning.interval;

  const progress = (state.statistics.asteroidsSpawned - slowThreshold) / (fastThreshold - slowThreshold);
  return slow + (fast - slow) * clamp01(progress);
}

const IRON_ASTEROID_PUSH_FORCE_MULTIPLIER = 0.25;

export function pushAsteroid(asteroid: Asteroid, state: GameState, force: number, angle: number): void {
  if (asteroid.type === AsteroidType.CHRISTMAS_BULB && force > 0) {
    destroyAsteroid(
      asteroid,
      state,
      asteroidGlobalConstants.christmasBulb.shatterExplosionRadiusMultiplier,
      hslToHex(asteroid.color)
    );
    return;
  }
  if (asteroid.type === AsteroidType.IRON) {
    force *= IRON_ASTEROID_PUSH_FORCE_MULTIPLIER;
  }

  asteroid.velocity += Math.sin(angle) * force;
  asteroid.velocityHorizontal += Math.cos(angle) * force;
}

const CENTER_CLOSENESS_DISTANCE = 3;

export function createCentralPush(
  x: number,
  y: number,
  state: GameState,
  radius: number,
  blastSpeed: number,
  minSpeedMultiplier: number = 0
): void {
  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    const dx = asteroid.x - x;
    const dy = asteroid.y - y;
    const isCenterClose = dx ** 2 + dy ** 2 <= CENTER_CLOSENESS_DISTANCE ** 2;

    const edgeDistance = getDistanceToAsteroid(asteroid, x, y);
    if (edgeDistance > radius) {
      continue;
    }

    const strength = 1 - (edgeDistance / radius) * (1 - minSpeedMultiplier);
    const angle = isCenterClose ? randomAngle() : Math.atan2(dy, dx);
    pushAsteroid(asteroid, state, blastSpeed * strength, angle);
  }
}
