import { type Asteroid, AsteroidType } from '../asteroid';

export function hasIronImmunity(asteroid: Asteroid): boolean {
  return asteroid.type === AsteroidType.IRON && !asteroid.disabled;
}
