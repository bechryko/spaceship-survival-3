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
  seed?: number;
  affected: WeakSet<Asteroid>;
  look: ShockwaveLook;
  contactCallback: (wave: Shockwave, asteroid: Asteroid) => void;
}

export type ShockwaveLook = 'normal' | 'snowstorm';
