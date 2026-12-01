import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import { EntityType } from '../entity-type';

export interface Shockwave {
  type: EntityType.SHOCKWAVE;
  active: boolean;
  x: number;
  y: number;
  speed: number;
  radius: number;
  maxRadius: number;
  slowed: WeakSet<Asteroid>;
  contactCallback: (wave: Shockwave, asteroid: Asteroid) => void;
}
