import type { Point } from 'spaceship-survival-3/Game/models';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface Overcharge {
  type: EntityType.OVERCHARGE;
  active: boolean;
  owner: Spaceship;
  charge: number;
  animation: number;
  previousPosition?: Point;
  strikes: ElectricStrike[];
}

export interface ElectricStrike {
  age: number;
  target: Point;
  variants: BoltVariant[];
}

export interface BoltVariant {
  main: Point[];
  branches: Point[][];
}
