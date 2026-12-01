import { Circle, HSLColor, Point } from '../models';
import { AsteroidShape } from './asteroid-hitbox';

export enum AsteroidType {
  REGULAR = 'regular',
  ICE = 'ice',
  ICE_SHARD = 'ice-shard',
  IRON = 'iron',

  // Christmas event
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

export interface ChristmasLights {
  start: Point;
  end: Point;
  sag: number;
  bulbs: ChristmasBulb[];
  phase: number;
}

export interface ChristmasBulb {
  t: number;
  color: string;
  blinkOffset: number;
}

export interface SnowballLook {
  sparkles: SnowballSparkle[];
  grains: Point[];
  phase: number;
}

export interface SnowballSparkle {
  x: number;
  y: number;
  size: number;
  offset: number;
}
