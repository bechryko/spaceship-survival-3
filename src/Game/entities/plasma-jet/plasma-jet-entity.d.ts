import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface PlasmaJet {
  type: EntityType.PLASMA_JET;
  active: boolean;
  owner: Spaceship;
  isActivated: boolean;
  usedTime: number;
  intensity: number;
  affected: Asteroid[];
}
