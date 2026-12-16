import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import { EntityType } from '../entity-type';

export interface BioJelly {
  type: EntityType.BIO_JELLY;
  active: boolean;
  x: number;
  y: number;
  age: number;
  area: number;
  shownArea: number;
  caught: Set<Asteroid>;
  dissolvingFor?: number;
}

interface JellyRipple {
  x: number;
  y: number;
  age: number;
}
