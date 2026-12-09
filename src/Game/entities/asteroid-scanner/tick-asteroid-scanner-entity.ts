import { getAsteroidPolygon } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { EPSILON, polygonsCollide } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { AsteroidScanner } from './asteroid-scanner-entity';
import { getAsteroidScannerCone } from './asteroid-scanner-entity-utils';

export function tickAsteroidScanner(scanner: AsteroidScanner, state: GameState, deltaTime: number): void {
  scanner.age += deltaTime;
  scanner.scanned = [];

  if (scanner.age >= scanner.duration) {
    scanner.active = false;
    return;
  }

  const cone = getAsteroidScannerCone(scanner.owner);

  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    if (!polygonsCollide(getAsteroidPolygon(asteroid), cone)) {
      continue;
    }

    scanner.scanned.push(asteroid);

    const scanBefore = asteroid.scan;
    asteroid.scan += entityGlobalConstants.asteroidScanner.scanSpeed * deltaTime;

    // A knowledge point for each whole number passed (more than one if a long frame jumped over several)
    const gained = Math.floor(asteroid.scan + EPSILON) - Math.floor(scanBefore + EPSILON);

    if (gained > 0) {
      scanner.owner.asteroidKnowledge += gained;
    }
  }
}
