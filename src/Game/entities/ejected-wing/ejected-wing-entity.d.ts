import type { Polygon } from 'spaceship-survival-3/Game/models';
import { EntityType } from '../entity-type';

export interface EjectedWing {
  type: EntityType.EJECTED_WING;
  active: boolean;
  x: number;
  y: number;
  polygon: Polygon;
  spinDirection: -1 | 1;
  color: string;
  age: number;
}
