import type { GameState } from '../core';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { destroySpaceship, getSpaceshipPolygon, ignoreSpaceship, isSpaceshipImmune } from '../spaceships';
import { between, chance, hslToHex, polygonsCollide } from '../utils';
import { type Asteroid, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { getAsteroidPolygon } from './asteroid-utils';
import { destroyAsteroid } from './destroy-asteroid';
import { tickActiveAsteroid, tickIceAsteroid, tickMagneticAsteroid, tickOpalAsteroid } from './level-2';
import { spawnAsteroid } from './modify-asteroid';

export function tickAsteroids(state: GameState, deltaTime: number): boolean {
  const asteroidSpawnTimer = state.asteroidSpawning.timer;
  asteroidSpawnTimer.elapsed += deltaTime;

  if (asteroidSpawnTimer.elapsed >= asteroidSpawnTimer.spawnTime) {
    spawnAsteroid(state);
    asteroidSpawnTimer.waveSpawn--;

    const { asteroidsSpawned } = state.statistics;
    const waveLevel = state.asteroidSpawning.waveLevels.findLast(lvl => lvl.threshold <= asteroidsSpawned);

    if (asteroidSpawnTimer.waveSpawn === 0) {
      spawnAsteroid(state);

      for (
        let asteroids = 3;
        waveLevel!.biggerWaveChances[asteroids] !== undefined && chance(waveLevel!.biggerWaveChances[asteroids]);
        asteroids++
      ) {
        spawnAsteroid(state);
      }
    }

    if (waveLevel && asteroidSpawnTimer.waveSpawn <= 0) {
      asteroidSpawnTimer.waveSpawn = between(waveLevel.minSpawnTimer, waveLevel.maxSpawnTimer);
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
  asteroid.animationClock += deltaTime;

  const hitIndexes: number[] = [];

  asteroid.y += asteroid.velocity * deltaTime;
  asteroid.x += asteroid.velocityHorizontal * deltaTime;

  if (asteroid.data.christmasLights) {
    asteroid.data.christmasLights.forEach(lights => (lights.phase += deltaTime));
  }

  state.players.forEach((player, index) => {
    if (!player.alive || ignoreSpaceship(player)) {
      return;
    }

    const { hitboxBoundingRadius } = player;
    const hit =
      (asteroid.x - player.x) ** 2 + (asteroid.y - player.y) ** 2 <= (hitboxBoundingRadius + asteroid.r) ** 2 &&
      polygonsCollide(getSpaceshipPolygon(player), getAsteroidPolygon(asteroid));
    if (hit) {
      if (asteroid.type === AsteroidType.CHRISTMAS_BULB) {
        destroyAsteroid(
          asteroid,
          state,
          asteroidGlobalConstants.christmasBulb.shatterExplosionRadiusMultiplier,
          hslToHex(asteroid.color)
        );
      } else if (isSpaceshipImmune(player, asteroid, state)) {
        destroyAsteroid(asteroid, state);
      } else {
        hitIndexes.push(index);
      }
    }
  });

  if (!asteroid.disabled) {
    switch (asteroid.type) {
      case AsteroidType.ICE:
        tickIceAsteroid(asteroid, state, deltaTime);
        break;
      case AsteroidType.ACTIVE:
        tickActiveAsteroid(asteroid, state, deltaTime);
        break;
      case AsteroidType.MAGNETIC:
        tickMagneticAsteroid(asteroid, state, deltaTime);
        break;
      case AsteroidType.OPAL:
        tickOpalAsteroid(asteroid, deltaTime);
        break;
    }
  }

  return hitIndexes;
}
