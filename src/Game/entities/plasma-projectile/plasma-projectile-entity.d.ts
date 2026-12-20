import { EntityType } from '../entity-type';

export interface PlasmaProjectile {
  type: EntityType.PLASMA_PROJECTILE;
  active: boolean;
  x: number;
  y: number;
  originX: number;
  originY: number;
  angle: number;
  age: number;
}
