import { GameState } from '../core';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { destroySpaceship, isSpaceshipImmune } from '../spaceships';
import {
  between,
  boundingRadius,
  chance,
  clamp01,
  hslToHex,
  polygonsCollide,
  randomAngle,
  transformPolygon
} from '../utils';
import { Asteroid, AsteroidType } from './asteroid';
import { createIceShardBlueprint } from './asteroid-blueprints';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { AsteroidCreationModifiers, createAsteroid } from './create-asteroid';
import { destroyAsteroid } from './destroy-asteroid';

// Difficulty milestone constants
const DOUBLE_ASTEROIDS_THRESHOLD = 125;
export const ASTEROID_WAVE_MIN_SPAWN_TIMER = 3;
export const ASTEROID_WAVE_MAX_SPAWN_TIMER = 7;

const TRIPLE_ASTEROID_THRESHOLD = 200;
export const TRIPLE_ASTEROID_CHANCE = 0.5;

const ICE_ASTEROID_ICE_SHARD_MIN_VELOCITY = 45;
const ICE_ASTEROID_ICE_SHARD_MAX_VELOCITY = 75;

const CHRISTMAS_BULB_ASTEROID_SHATTER_EXPLOSION_RADIUS_MULTIPLIER = 0.85;

export function tickAsteroids(state: GameState, deltaTime: number): boolean {
  state.spawnTimer.timer += deltaTime;

  if (state.spawnTimer.timer >= state.spawnTimer.spawnTime) {
    spawnAsteroid(state);
    state.spawnTimer.asteroidWaveSpawn--;

    if (state.spawnTimer.asteroidWaveSpawn === 0) {
      spawnAsteroid(state);

      if (state.statistics.asteroidsSpawned >= TRIPLE_ASTEROID_THRESHOLD && chance(TRIPLE_ASTEROID_CHANCE)) {
        spawnAsteroid(state);
      }
    }

    if (state.statistics.asteroidsSpawned === DOUBLE_ASTEROIDS_THRESHOLD || state.spawnTimer.asteroidWaveSpawn === 0) {
      state.spawnTimer.asteroidWaveSpawn = between(ASTEROID_WAVE_MIN_SPAWN_TIMER, ASTEROID_WAVE_MAX_SPAWN_TIMER);
    }
  }

  const hitIndexes: number[] = [];
  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    asteroid.y += asteroid.velocity * deltaTime;
    asteroid.x += asteroid.velocityHorizontal * deltaTime;

    if (asteroid.data.christmasLights) {
      asteroid.data.christmasLights.forEach(lights => (lights.phase += deltaTime));
    }

    state.players.forEach((player, index) => {
      if (!player.alive) {
        return;
      }

      const { hitbox } = player.shape;
      const lx = asteroid.x - player.x;
      const ly = asteroid.y - player.y;

      const hit =
        lx ** 2 + ly ** 2 <= (boundingRadius(hitbox) + asteroid.r) ** 2 &&
        polygonsCollide(hitbox, transformPolygon(asteroid.shape, asteroid.r, asteroid.angle, lx, ly));
      if (hit) {
        if (asteroid.type === AsteroidType.CHRISTMAS_BULB) {
          destroyAsteroid(
            asteroid,
            state,
            CHRISTMAS_BULB_ASTEROID_SHATTER_EXPLOSION_RADIUS_MULTIPLIER,
            hslToHex(asteroid.color)
          );
        } else if (isSpaceshipImmune(player, asteroid)) {
          destroyAsteroid(asteroid, state);
        } else {
          hitIndexes.push(index);
        }
      }
    });

    if (asteroid.type === AsteroidType.ICE) {
      asteroid.data.iceShardBreakOffTimer! = Math.max(0, asteroid.data.iceShardBreakOffTimer! - deltaTime);

      if (asteroid.data.iceShardBreakOffTimer! === 0) {
        asteroid.data.iceShardBreakOffTimer! = between(
          asteroidGlobalConstants.iceAsteroid.minBreakOffTime,
          asteroidGlobalConstants.iceAsteroid.maxBreakOffTime,
          { floor: false }
        );

        const iceShard = spawnAsteroid(state, false, {
          blueprint: createIceShardBlueprint(asteroid),
          x: asteroid.x,
          y: asteroid.y,
          velocity: asteroid.velocity,
          notPrimaryAsteroid: true
        });
        pushAsteroid(
          iceShard,
          state,
          between(ICE_ASTEROID_ICE_SHARD_MIN_VELOCITY, ICE_ASTEROID_ICE_SHARD_MAX_VELOCITY),
          randomAngle()
        );
      }
    }
  }

  state.asteroids
    .filter(asteroid => asteroid.active)
    .filter(
      asteroid =>
        (asteroid.x < -asteroid.r * 2 && asteroid.velocityHorizontal <= 0) ||
        (asteroid.x > GAME_WIDTH + asteroid.r * 2 && asteroid.velocityHorizontal >= 0) ||
        (asteroid.y < -asteroid.r * 2 && asteroid.velocity <= 0) ||
        asteroid.y > GAME_HEIGHT + asteroid.r * 2
    )
    .forEach(a => {
      a.active = false;
    });

  hitIndexes.forEach(index => {
    destroySpaceship(state.players[index], state);
  });

  return hitIndexes.length > 0;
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
    state.spawnTimer.spawnTime = getAsteroidSpawnTimer(state.statistics.asteroidsSpawned);
    state.spawnTimer.timer = 0;
  }

  return asteroid;
}

const IRON_ASTEROID_PUSH_FORCE_MULTIPLIER = 0.25;

export function pushAsteroid(asteroid: Asteroid, state: GameState, force: number, angle: number): void {
  if (asteroid.type === AsteroidType.CHRISTMAS_BULB && force > 0) {
    destroyAsteroid(
      asteroid,
      state,
      CHRISTMAS_BULB_ASTEROID_SHATTER_EXPLOSION_RADIUS_MULTIPLIER,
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

// Difficulty milestone constants
const ASTEROID_SPAWN_SLOW_THRESHOLD = 50;
const ASTEROID_SPAWN_FAST_THRESHOLD = 75;
export const ASTEROID_SPAWN_SLOW_INTERVAL = 1;
export const ASTEROID_SPAWN_FAST_INTERVAL = 0.75;

function getAsteroidSpawnTimer(asteroidsSpawned: number): number {
  const progress =
    (asteroidsSpawned - ASTEROID_SPAWN_SLOW_THRESHOLD) /
    (ASTEROID_SPAWN_FAST_THRESHOLD - ASTEROID_SPAWN_SLOW_THRESHOLD);
  return (
    ASTEROID_SPAWN_SLOW_INTERVAL + (ASTEROID_SPAWN_FAST_INTERVAL - ASTEROID_SPAWN_SLOW_INTERVAL) * clamp01(progress)
  );
}
