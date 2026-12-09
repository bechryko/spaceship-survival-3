import { SpaceshipAbilities } from './abilities';
import { SpaceshipEffect } from './spaceship-effects';
import { SpaceshipShape } from './spaceship-hitbox';

export interface Spaceship {
  index: number;
  alive: boolean;
  x: number;
  y: number;
  speed: number;
  velocityHorizontal: number;
  cargo?: {
    platinum: number;
  };
  effects: SpaceshipEffect[];
  abilities: SpaceshipAbilities;
  controls: SpaceshipControls;
  color: string;
  shape: SpaceshipShape;
  hitboxBoundingRadius: number;
  asteroidKnowledge: number;
  host?: Spaceship;
}

export interface SpaceshipControls {
  left: boolean;
  right: boolean;
  leftKeyCode: string;
  rightKeyCode: string;
}
