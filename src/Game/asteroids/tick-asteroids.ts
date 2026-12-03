import { GameState } from '../core';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { destroySpaceship, isSpaceshipImmune } from '../spaceships';
import { between, boundingRadius, chance, hslToHex, polygonsCollide, randomAngle, transformPolygon } from '../utils';
import { Asteroid, AsteroidType } from './asteroid';
import { createIceShardBlueprint } from './asteroid-blueprints';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { destroyAsteroid } from './destroy-asteroid';
import { tickActiveAsteroid } from './level-2';
import { pushAsteroid, spawnAsteroid } from './modify-asteroid';

const ICE_ASTEROID_ICE_SHARD_MIN_VELOCITY = 45;
const ICE_ASTEROID_ICE_SHARD_MAX_VELOCITY = 75;

export function tickAsteroids(state: GameState, deltaTime: number): boolean {
  state.spawnTimer.timer += deltaTime;

  if (state.spawnTimer.timer >= state.spawnTimer.spawnTime) {
    spawnAsteroid(state);
    state.spawnTimer.asteroidWaveSpawn--;

    const { asteroidsSpawned } = state.statistics;
    const waveLevel = state.asteroidWaveLevels.findLast(lvl => lvl.threshold <= asteroidsSpawned);

    if (state.spawnTimer.asteroidWaveSpawn === 0) {
      spawnAsteroid(state);

      for (
        let asteroids = 3;
        waveLevel!.biggerWaveChances[asteroids] !== undefined && chance(waveLevel!.biggerWaveChances[asteroids]);
        asteroids++
      ) {
        spawnAsteroid(state);
      }
    }

    if (waveLevel && state.spawnTimer.asteroidWaveSpawn <= 0) {
      state.spawnTimer.asteroidWaveSpawn = between(waveLevel.minSpawnTimer, waveLevel.maxSpawnTimer);
    }
  }

  const hitIndexes = new Set<number>();
  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    tickAsteroid(asteroid, state, deltaTime).forEach(idx => hitIndexes.add(idx));
  }

  state.asteroids
    .filter(asteroid => asteroid.active)
    .filter(
      asteroid =>
        (asteroid.x < -asteroid.r * 2 && asteroid.velocityHorizontal <= 0) ||
        (asteroid.x > GAME_WIDTH + asteroid.r * 2 && asteroid.velocityHorizontal >= 0) ||
        (asteroid.y < -asteroid.r * 2 && asteroid.velocity <= 0) ||
        asteroid.y > GAME_HEIGHT + asteroid.r * asteroid.verticalCullRadiusMultiplier
    )
    .forEach(a => {
      a.active = false;
    });

  hitIndexes.forEach(index => {
    destroySpaceship(state.players[index], state);
  });

  return hitIndexes.size > 0;
}

function tickAsteroid(asteroid: Asteroid, state: GameState, deltaTime: number): number[] {
  const hitIndexes: number[] = [];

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
          asteroidGlobalConstants.christmasBulb.shatterExplosionRadiusMultiplier,
          hslToHex(asteroid.color)
        );
      } else if (isSpaceshipImmune(player, asteroid)) {
        destroyAsteroid(asteroid, state);
      } else {
        hitIndexes.push(index);
      }
    }
  });

  switch (asteroid.type) {
    case AsteroidType.ICE:
      tickIceAsteroid(asteroid, state, deltaTime);
      break;
    case AsteroidType.ACTIVE:
      tickActiveAsteroid(asteroid, state, deltaTime);
      break;
  }

  return hitIndexes;
}

function tickIceAsteroid(asteroid: Asteroid, state: GameState, deltaTime: number): void {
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
