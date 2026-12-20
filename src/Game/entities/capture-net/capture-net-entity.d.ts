import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import { EntityType } from '../entity-type';

export interface CaptureNet {
  type: EntityType.CAPTURE_NET;
  active: boolean;
  age: number;
  held: HeldAsteroid[];
  impacts: NetImpact[];
  released: boolean;
}

interface HeldAsteroid {
  asteroid: Asteroid;
  x: number;
  y: number;
  velocity: number;
  velocityX: number;
  heldFor: number;
}

interface NetImpact {
  x: number;
  y: number;
  age: number;
}
