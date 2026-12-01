import { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface Laser {
  type: EntityType.LASER;
  active: boolean;
  owner: Spaceship;
  topY: number;
  width: number;
  totalTime: number;
  timeLeft: number;
}
