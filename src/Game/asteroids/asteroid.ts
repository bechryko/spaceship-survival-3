import { ChristmasLights, SnowballLook } from '../events/christmas';
import { Circle, HSLColor } from '../models';
import { AsteroidShape } from './hitbox';

export enum AsteroidType {
  REGULAR = 'regular',
  ICE = 'ice',
  ICE_SHARD = 'ice-shard',
  IRON = 'iron',

  // Christmas event
  CHRISTMAS_REGULAR = 'christmas:regular',
  CHRISTMAS_SNOWBALL = 'christmas:snowball'
}

export interface Asteroid {
  type: AsteroidType;
  x: number;
  y: number;
  r: number;
  velocity: number;
  velocityHorizontal: number;
  angle: number;
  shape: AsteroidShape;
  craters: readonly Circle[];
  color: HSLColor<number>;
  active: boolean;
  data: AsteroidData;
}

export interface AsteroidData {
  iceShardBreakOffTimer?: number;
  isAnalyzed?: boolean;
  christmasLights?: ChristmasLights[];
  snowballLook?: SnowballLook;
}
