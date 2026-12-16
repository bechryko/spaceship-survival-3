import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface CelluloseShield {
  type: EntityType.CELLULOSE_SHIELD;
  active: boolean;
  owner: Spaceship;
  age: number;
  distance: number;
  x: number;
  isLockedIn?: boolean;
  hitFor?: number;
  burstFor?: number;
}
