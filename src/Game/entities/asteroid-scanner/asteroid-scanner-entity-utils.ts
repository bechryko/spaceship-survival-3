import type { Polygon } from 'spaceship-survival-3/Game/models';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { entityGlobalConstants } from '../entity-global-constants';
import type { AsteroidScanner } from './asteroid-scanner-entity';

/** Where the cone starts: in front of the ship's nose. */
const ASTEROID_SCANNER_NOSE_OFFSET = 32;

const ASTEROID_SCANNER_FADE_IN = 0.2; // seconds
const ASTEROID_SCANNER_FADE_OUT = 0.3;

/** The cone as a triangle in game coordinates: its tip in front of the ship's nose, opening up the screen. */
export function getAsteroidScannerCone(owner: Spaceship): Polygon {
  const tipY = owner.y - ASTEROID_SCANNER_NOSE_OFFSET;
  const halfWidth =
    entityGlobalConstants.asteroidScanner.range * Math.tan(entityGlobalConstants.asteroidScanner.angle / 2);

  return [
    [owner.x, tipY],
    [owner.x + halfWidth, tipY - entityGlobalConstants.asteroidScanner.range],
    [owner.x - halfWidth, tipY - entityGlobalConstants.asteroidScanner.range]
  ];
}

/** How strong the scanner is, from 0 to 1: it fades in as it starts and out as it ends. */
export function getAsteroidScannerIntensity(scanner: AsteroidScanner): number {
  if (scanner.age >= scanner.duration) {
    return 0;
  }

  return Math.min(
    1,
    scanner.age / ASTEROID_SCANNER_FADE_IN,
    (scanner.duration - scanner.age) / ASTEROID_SCANNER_FADE_OUT
  );
}
