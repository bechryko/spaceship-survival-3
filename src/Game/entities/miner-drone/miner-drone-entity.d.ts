import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import { EntityType } from '../entity-type';

export interface MinerDrone {
  type: EntityType.MINER_DRONE;
  active: boolean;
  x: number;
  y: number;
  r: number;
  age: number;
  teethAngle: number;
  teethSpeed: number;
  durability: number;
  isCharged: boolean;
  isDrilling: boolean;
  timeSinceLastDrill: number;
  drillTargets: Asteroid[];
  drilledBefore: WeakSet<Asteroid>;
}
