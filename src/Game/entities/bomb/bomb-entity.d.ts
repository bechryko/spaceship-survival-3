import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import type { EntityType } from '../entity-type';

export interface Bomb {
  type: EntityType.BOMB;
  active: boolean;
  x: number;
  y: number;
  r: number;
  age: number;
  explosionTime: number;
  owner: Spaceship;
}
