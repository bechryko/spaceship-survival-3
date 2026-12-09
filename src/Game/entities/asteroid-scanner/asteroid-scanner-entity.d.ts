import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface AsteroidScanner {
  type: EntityType.ASTEROID_SCANNER;
  active: boolean;
  /** The ship that used the scanner: the cone comes out of its nose, and it gets the knowledge. */
  owner: Spaceship;
  /** Seconds since the scanner started. */
  age: number;
  /** How long it scans for. */
  duration: number;
  /** The asteroids in the cone this frame. */
  scanned: Asteroid[];
}
