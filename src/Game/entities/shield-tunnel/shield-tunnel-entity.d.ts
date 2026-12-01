import { EntityType } from '../entity-type';

export interface ShieldTunnel {
  type: EntityType.SHIELD_TUNNEL;
  active: boolean;
  x1: number;
  x2: number;
  age: number;
  duration: number;
  shatter?: { x: number; y: number; age: number };
}
