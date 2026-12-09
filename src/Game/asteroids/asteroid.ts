import { Circle, HSLColor, Point, Polygon } from '../models';

export enum AsteroidType {
  // Level 1
  REGULAR = 'regular',

  // Level 2
  ICE = 'ice',
  IRON = 'iron',
  STARGRAZING = 'stargrazing',
  ACTIVE = 'active',
  MAGNETIC = 'magnetic',
  OPAL = 'opal',
  PLATINUM = 'platinum',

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
  animationClock: number;
  hitbox: {
    angle: number;
    shape: Polygon;
    /** Rotated and scaled points of the asteroid's polygon. */
    cachedShape?: Polygon;
  };
  craters: readonly Circle[];
  color: HSLColor<number>;
  glow?: {
    innerRadiusMultiplier: number;
    radiusMultiplier: number;
    color: HSLColor<number>;
  };
  verticalCullRadiusMultiplier: number;
  active: boolean;
  scan: number;
  data: AsteroidData;
}

export interface AsteroidData {
  iceShardBreakOffTimer?: number;
  activity?: ActiveAsteroidActivity;
  opalState?: OpalState;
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

export type OpalPhase = 'quiet' | 'glinting' | 'shining';

export interface OpalState {
  veins?: OpalVeinSegment[];
  phase: OpalPhase;
  timer: number;
  seed: number;
}

export interface OpalVeinSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  distance: number;
  hueOffset: number;
  phase: number;
  width: number;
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
