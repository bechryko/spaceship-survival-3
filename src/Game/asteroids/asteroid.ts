import { Circle, HSLColor, Point } from '../models';
import { AsteroidShape } from './asteroid-hitbox';

export enum AsteroidType {
  // Level 1
  REGULAR = 'regular',

  // Level 2
  ICE = 'ice',
  IRON = 'iron',
  STARGRAZING = 'stargrazing',
  ACTIVE = 'active',
  MAGNETIC = 'magnetic',

  // Non-primary
  ICE_SHARD = 'ice-shard',

  // Christmas event
  CHRISTMAS_SNOWBALL = 'christmas:snowball',
  CHRISTMAS_BULB = 'christmas:bulb-ornament'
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
  glow?: {
    innerRadiusMultiplier: number;
    radiusMultiplier: number;
    color: HSLColor<number>;
  };
  verticalCullRadiusMultiplier: number;
  active: boolean;
  data: AsteroidData;
}

export interface AsteroidData {
  iceShardBreakOffTimer?: number;
  isAnalyzed?: boolean;
  activity?: ActiveAsteroidActivity;
  christmasLights?: ChristmasLights[];
  snowballLook?: SnowballLook;
}

export interface ActiveAsteroidActivity {
  isVenting: boolean;
  age: number;
  duration: number;
  angle: number;
  seed: number;
}

// =====================================================================================
// Christmas event
// =====================================================================================

export interface ChristmasLights {
  start: Point;
  end: Point;
  sag: number;
  bulbs: ChristmasLightBulb[];
  phase: number;
}

export interface ChristmasLightBulb {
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
