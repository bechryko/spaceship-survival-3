import { EntityType } from '../entity-type';

export interface Rocket {
  type: EntityType.ROCKET;
  active: boolean;
  x: number;
  y: number;
  speed: number;
  isPowerful?: boolean;
}
