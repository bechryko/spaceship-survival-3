import {
  Asteroid,
  ASTEROID_OUTLINE_WIDTH,
  AsteroidBlueprint,
  AsteroidData,
  AsteroidType,
  DEFAULT_ASTEROID_VELOCITY,
  iceAsteroidBlueprint,
  pushAsteroid,
  regularAsteroidBlueprint,
  spawnAsteroid
} from '../../asteroids';
import { GameState } from '../../hud';
import { Point } from '../../models';
import { between, randomAngle, randomPointInCircle } from '../../utils';

// =====================================================================================
// Blueprints
// =====================================================================================

export const regularChristmasAsteroidBlueprint: AsteroidBlueprint = {
  ...regularAsteroidBlueprint,
  type: AsteroidType.CHRISTMAS_REGULAR,
  sizeIncreases: [
    {
      start: 0,
      increase: 1.5,
      max: 75,
      type: 'max'
    }
  ],
  color: {
    hue: {
      min: 230,
      max: 250
    },
    saturation: {
      min: 8,
      max: 14
    },
    lightness: {
      min: 34,
      max: 56
    }
  }
};

export const snowballChristmasAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.CHRISTMAS_SNOWBALL,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 175,
  maxSize: 200,
  sizeIncreases: [
    {
      start: 25,
      increase: 2,
      max: 100,
      type: 'both'
    },
    {
      start: 175,
      increase: 0.5,
      max: 100,
      type: 'both'
    }
  ],
  vertexCount: 72,
  maxReachIn: 0,
  minFullRadiusVertices: 72,
  color: {
    hue: 0,
    saturation: 0,
    lightness: 100
  },
  craters: {
    count: 0,
    size: 0
  }
};

export const startingChristmasAsteroidDataProvider: Partial<Record<AsteroidType, () => AsteroidData>> = {
  [AsteroidType.CHRISTMAS_SNOWBALL]: () => ({
    snowballLook: createSnowballLook()
  })
};

// =====================================================================================
// Models
// =====================================================================================

export interface SnowballLook {
  sparkles: SnowballSparkle[];
  /** Tiny grains of darker snow that give the surface some texture. */
  grains: Point[];
  /** Animation clock in seconds, for the sparkles. */
  phase: number;
}

interface SnowballSparkle {
  x: number;
  y: number;
  /** Half the length of its glint. */
  size: number;
  /** Shifts its twinkling, so they don't all blink together. */
  offset: number;
}

// =====================================================================================
// Constants
// =====================================================================================

const SNOWBALL_SURFACE_RADIUS = 0.84; // grains and sparkles stay inside this, away from the outline
const SNOWBALL_SPARKLE_COUNT = 5;
const SNOWBALL_GRAIN_COUNT = 40;

const SNOWBALL_MIN_ICE_ASTEROID_RELEASE = 3;
const SNOWBALL_MAX_ICE_ASTEROID_RELEASE = 5;
const SNOWBALL_MAX_ICE_ASTEROID_DISTANCE_MULTIPLIER = 0.5;
const SNOWBALL_MIN_ICE_ASTEROID_SPEED = 75;
const SNOWBALL_MAX_ICE_ASTEROID_SPEED = 175;

const SNOWBALL_LIGHT_X = -0.32; // where the light spot is, relative to the ball's centre and radius
const SNOWBALL_LIGHT_Y = -0.36;
const SNOWBALL_OUTLINE_COLOR = 'hsl(214 36% 66%)';
const SNOWBALL_HALO_COLOR = '190, 220, 255';
export const SNOWBALL_HALO_RADIUS_MULTIPLIER = 1.35;

const SNOWBALL_GRAIN_COLOR = 'rgba(120, 150, 195, 0.22)';
const SNOWBALL_SPARKLE_SPEED = 2.2;

// =====================================================================================
// Create
// =====================================================================================

function createSnowballLook(): SnowballLook {
  const sparkles: SnowballSparkle[] = [];
  for (let i = 0; i < SNOWBALL_SPARKLE_COUNT; i++) {
    const [x, y] = randomPointInCircle(SNOWBALL_SURFACE_RADIUS);
    sparkles.push({ x, y, size: between(0.06, 0.13, { floor: false }), offset: randomAngle() });
  }

  const grains: Point[] = [];
  for (let i = 0; i < SNOWBALL_GRAIN_COUNT; i++) {
    grains.push(randomPointInCircle(SNOWBALL_SURFACE_RADIUS));
  }

  return { sparkles, grains, phase: between(0, 100, { floor: false }) };
}

// =====================================================================================
// Destroy
// =====================================================================================

export function onSnowballAsteroidDestroyed(asteroid: Asteroid, state: GameState): void {
  for (let i = 0; i < between(SNOWBALL_MIN_ICE_ASTEROID_RELEASE, SNOWBALL_MAX_ICE_ASTEROID_RELEASE); i++) {
    const angle = randomAngle();
    const distanceMultiplier = Math.min(
      between(0, 1, { squaredDistribution: true, floor: false }),
      SNOWBALL_MAX_ICE_ASTEROID_DISTANCE_MULTIPLIER
    );
    const distance = asteroid.r * distanceMultiplier;

    const iceShard = spawnAsteroid(state, {
      blueprint: iceAsteroidBlueprint,
      x: asteroid.x + Math.cos(angle) * distance,
      y: asteroid.y + Math.sin(angle) * distance,
      velocity: asteroid.velocity,
      notPrimaryAsteroid: true
    });
    pushAsteroid(
      iceShard,
      between(SNOWBALL_MIN_ICE_ASTEROID_SPEED, SNOWBALL_MAX_ICE_ASTEROID_SPEED) * distanceMultiplier,
      angle
    );
  }
}

// =====================================================================================
// Draw
// =====================================================================================

export function drawSnowball(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  const { x, y, r, angle } = asteroid;
  const look = asteroid.data.snowballLook!;

  ctx.save();

  // A faint glow just outside the edge: snow is bright
  ctx.globalCompositeOperation = 'lighter';
  const haloRadius = r * SNOWBALL_HALO_RADIUS_MULTIPLIER;
  const halo = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
  halo.addColorStop(0, `rgba(${SNOWBALL_HALO_COLOR}, 0)`);
  halo.addColorStop(1 / SNOWBALL_HALO_RADIUS_MULTIPLIER, `rgba(${SNOWBALL_HALO_COLOR}, 0.22)`);
  halo.addColorStop(1, `rgba(${SNOWBALL_HALO_COLOR}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // The ball. The light stays put while the ball turns, so the shading doesn't spin with it.
  const body = ctx.createRadialGradient(
    x + r * SNOWBALL_LIGHT_X,
    y + r * SNOWBALL_LIGHT_Y,
    0,
    x + r * SNOWBALL_LIGHT_X,
    y + r * SNOWBALL_LIGHT_Y,
    r * 1.45
  );
  body.addColorStop(0, 'hsl(210 60% 99%)');
  body.addColorStop(0.5, 'hsl(212 52% 92%)');
  body.addColorStop(1, 'hsl(217 44% 76%)');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  // Everything on the surface is drawn in the ball's own frame, so it turns with it
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);

  ctx.fillStyle = SNOWBALL_GRAIN_COLOR;
  for (const [gx, gy] of look.grains) {
    ctx.beginPath();
    ctx.arc(gx, gy, 0.012, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // The outline
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = ASTEROID_OUTLINE_WIDTH;
  ctx.strokeStyle = SNOWBALL_OUTLINE_COLOR;
  ctx.stroke();

  // The sparkles, on top of everything
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  for (const sparkle of look.sparkles) {
    const twinkle = (0.5 + 0.5 * Math.sin(look.phase * SNOWBALL_SPARKLE_SPEED + sparkle.offset)) ** 2;
    const { x, y, size } = sparkle;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 1.6);
    glow.addColorStop(0, `rgba(255, 255, 255, ${0.55 * twinkle})`);
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, size * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}
