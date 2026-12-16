import { EntityType } from '../entity-type';

export interface Rocket {
  type: EntityType.ROCKET;
  active: boolean;
  x: number;
  y: number;
  speed: number;
  variant: RocketVariant;
}

export enum RocketVariant {
  NORMAL,
  POWERFUL,
  DEFROST,
  BIOMASS
}
