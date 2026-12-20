import type { GameState } from 'spaceship-survival-3/Game/core';
import { entityGlobalConstants } from '../entity-global-constants';
import { EntityType } from '../entity-type';
import { spawnEntity } from '../spawn-entity';
import type { PlasmaProjectile } from './plasma-projectile-entity';

export function releasePlasmaProjectiles(state: GameState, x: number, y: number, directionCount: number): void {
  for (let i = 0; i < directionCount; i++) {
    spawnEntity<PlasmaProjectile>(
      {
        type: EntityType.PLASMA_PROJECTILE,
        x,
        y,
        originX: x,
        originY: y,
        angle: entityGlobalConstants.plasmaProjectile.startAngle + (i / directionCount) * Math.PI * 2,
        age: 0
      },
      state
    );
  }
}
