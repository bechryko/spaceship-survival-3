import { entityGlobalConstants } from '../entity-global-constants';
import type { Explosion } from './explosion-entity';

export function tickExplosion(explosion: Explosion, deltaTime: number): void {
  explosion.age += deltaTime;

  if (explosion.age >= entityGlobalConstants.explosion.duration) {
    explosion.active = false;
  }
}
