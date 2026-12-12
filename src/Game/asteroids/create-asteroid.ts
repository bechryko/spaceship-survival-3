import { isEventActive, SS3Event } from 'spaceship-survival-3/events';
import type { GameState } from '../core';
import { GAME_WIDTH } from '../game-size';
import type { HSLColor, Point, Polygon, Range } from '../models';
import {
  between,
  chance,
  choose,
  getNumberOrRangeValue,
  randomAngle,
  randomPointInCircle,
  rotateAndScalePolygon
} from '../utils';
import {
  type Asteroid,
  AsteroidType,
  type ChristmasLightBulb,
  type ChristmasLights,
  type SnowballLook,
  type SnowballSparkle
} from './asteroid';
import { type AsteroidBlueprint, startingAsteroidDataProvider } from './asteroid-blueprints';
import { createCraters } from './asteroid-craters';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { createAsteroidShape } from './asteroid-hitbox';
import { getOutlinePoint } from './asteroid-utils';
import { createOpalVeins } from './level-2';

const DEFAULT_VERTICAL_CULL_RADIUS_MULTIPLIER = 2;

const MIN_X_DISTANCE_FROM_LAST = GAME_WIDTH / 4;
const MIN_X_DISTANCE_FROM_SECOND_TO_LAST = GAME_WIDTH / 6;

const ASTEROID_CHRISTMAS_LIGHTS_CHANCE = 0.6;
const ASTEROID_CHRISTMAS_LIGHTS_ADDITIONAL_CHANCE = 0.2;
const ASTEROID_CHRISTMAS_LIGHTS_MAX_AMOUNT = 4;

export interface AsteroidCreationModifiers {
  blueprint?: AsteroidBlueprint;
  x?: number;
  y?: number;
  velocity?: number;
  velocityHorizontal?: number;
  notPrimaryAsteroid?: boolean;
}

let lastX: number | null = null;
let secondToLastX: number | null = null;

export function createAsteroid(
  state: GameState,
  didSpawnNaturally: boolean,
  creationModifiers: AsteroidCreationModifiers,
  object: Partial<Asteroid> = {}
): Asteroid {
  const { asteroidsSpawned } = state.statistics;
  const blueprint = creationModifiers.blueprint ?? getBlueprint(state, asteroidsSpawned);
  const { minSizeIncrease, maxSizeIncrease } = calculateSizeIncrease(blueprint, state);
  const r = between(blueprint.minSize + minSizeIncrease, blueprint.maxSize + maxSizeIncrease);

  let x: number;
  if (creationModifiers.x) {
    x = creationModifiers.x;
  } else {
    x = pickSpawnX(r, lastX, secondToLastX);
  }

  if (didSpawnNaturally) {
    [lastX, secondToLastX] = [x, lastX];
  }

  const velocity = creationModifiers.velocity ?? getNumberOrRangeValue(blueprint.velocity);

  let negativeMargin = -r;
  switch (blueprint.type) {
    case AsteroidType.STARGRAZING:
      negativeMargin -= velocity * asteroidGlobalConstants.stargrazingAsteroid.delay;
      break;
    case AsteroidType.CHRISTMAS_SNOWBALL:
      negativeMargin *= asteroidGlobalConstants.christmasSnowball.haloRadiusMultiplier;
      break;
  }

  const y = creationModifiers.y ?? negativeMargin;
  const velocityHorizontal = creationModifiers.velocityHorizontal ?? 0;
  const data = { ...(startingAsteroidDataProvider[blueprint.type]?.() ?? {}) };

  Object.assign(object, <Asteroid>{
    type: blueprint.type,
    x,
    y,
    r,
    velocity,
    velocityHorizontal,
    sizeLevel: blueprint.sizeLevel ?? 1,
    animationClock: between(0, 1000),
    hitbox: {
      angle: randomAngle()
    },
    color: getColorValue(blueprint.color),
    verticalCullRadiusMultiplier: blueprint.verticalCullRadiusMultiplier ?? DEFAULT_VERTICAL_CULL_RADIUS_MULTIPLIER,
    scan: 0,
    active: true,
    data
  });

  const hitbox = object.hitbox!;
  hitbox.shape = createAsteroidShape(blueprint);
  hitbox.rotatedScaledShape = rotateAndScalePolygon(hitbox.shape, hitbox.angle, r);

  object.craters = createCraters(blueprint, hitbox.rotatedScaledShape, r);

  if (blueprint.glow) {
    object.glow = {
      innerRadiusMultiplier: 1 - blueprint.maxReachIn,
      radiusMultiplier: getNumberOrRangeValue(blueprint.glow.radiusMultiplier, false),
      color: blueprint.glow.color === 'currentcolor' ? object.color! : getColorValue(blueprint.color)
    };
  } else {
    delete object.glow;
  }

  if (
    !creationModifiers.notPrimaryAsteroid &&
    blueprint.type !== AsteroidType.STARGRAZING &&
    isEventActive(SS3Event.CHRISTMAS) &&
    chance(ASTEROID_CHRISTMAS_LIGHTS_CHANCE)
  ) {
    const lights: ChristmasLights[] = [createChristmasLights(hitbox.shape)];
    while (
      ASTEROID_CHRISTMAS_LIGHTS_MAX_AMOUNT > lights.length &&
      chance(ASTEROID_CHRISTMAS_LIGHTS_ADDITIONAL_CHANCE)
    ) {
      lights.push(createChristmasLights(hitbox.shape));
    }
    object.data!.christmasLights = lights;
  }

  if (object.data!.opalState) {
    object.data!.opalState.veins = createOpalVeins(hitbox.rotatedScaledShape, object.craters, r);
  }

  return object as Asteroid;
}

function getBlueprint(state: GameState, asteroidsSpawned: number): AsteroidBlueprint {
  const spawnChanceObject = state.asteroidSpawning.spawnChances.findLast(sco => sco.threshold <= asteroidsSpawned);
  const { level1, level2, level3 } = state.asteroidSpawning.blueprints;

  if (!spawnChanceObject) {
    return choose(level1);
  }

  let spawnNumber = Math.random();
  if (spawnNumber < spawnChanceObject.level2Chance) {
    return choose(level2);
  }
  spawnNumber -= spawnChanceObject.level2Chance;

  if (level3 && spawnNumber < spawnChanceObject.level3Chance) {
    return choose(level3);
  }

  return choose(level1);
}

export function calculateSizeIncrease(
  blueprint: AsteroidBlueprint,
  state: GameState
): { minSizeIncrease: number; maxSizeIncrease: number } {
  const { asteroidsSpawned } = state.statistics;

  let minSizeIncrease = 0;
  let maxSizeIncrease = 0;

  blueprint.sizeIncreases.forEach((sizeIncrease, index) => {
    const sizeIncreaseStart = state.asteroidSpawning.sizeIncreaseStartMap[blueprint.level]?.[index];

    if (sizeIncreaseStart === undefined || asteroidsSpawned <= sizeIncreaseStart) {
      return;
    }

    if (sizeIncrease.type === 'min' || sizeIncrease.type === 'both') {
      minSizeIncrease += Math.min(sizeIncrease.max, sizeIncrease.increase * (asteroidsSpawned - sizeIncreaseStart));
    }
    if (sizeIncrease.type === 'max' || sizeIncrease.type === 'both') {
      maxSizeIncrease += Math.min(sizeIncrease.max, sizeIncrease.increase * (asteroidsSpawned - sizeIncreaseStart));
    }
  });

  return { minSizeIncrease, maxSizeIncrease };
}

function pickSpawnX(r: number, previousX: number | null, beforePreviousX: number | null): number {
  const screenSideOffset = r / 2;
  const lowerBound = -screenSideOffset;
  const upperBound = GAME_WIDTH + screenSideOffset;
  const intervals: [number, number][] = [[lowerBound, upperBound]];

  const exclusions = [
    previousX !== null ? [previousX - MIN_X_DISTANCE_FROM_LAST, previousX + MIN_X_DISTANCE_FROM_LAST] : null,
    beforePreviousX !== null
      ? [beforePreviousX - MIN_X_DISTANCE_FROM_SECOND_TO_LAST, beforePreviousX + MIN_X_DISTANCE_FROM_SECOND_TO_LAST]
      : null
  ].filter((zone): zone is [number, number] => zone !== null);

  for (const [start, end] of exclusions) {
    const nextIntervals: [number, number][] = [];

    for (const [left, right] of intervals) {
      if (end <= left || start >= right) {
        nextIntervals.push([left, right]);
        continue;
      }

      if (start > left) {
        nextIntervals.push([left, start]);
      }
      if (end < right) {
        nextIntervals.push([end, right]);
      }
    }

    intervals.splice(0, intervals.length, ...nextIntervals);
  }

  const totalLength = intervals.reduce((sum, [start, end]) => sum + end - start, 0);

  if (totalLength === 0) {
    return chance() ? lowerBound : upperBound;
  }

  let pick = Math.random() * totalLength;

  for (const [start, end] of intervals) {
    const length = end - start;

    if (pick < length) {
      return start + pick;
    }

    pick -= length;
  }

  console.warn('Using random asteroid position as all valid positions are excluded due to previous spawn positions.');
  return between(lowerBound, upperBound);
}

function getColorValue(colorBlueprint: HSLColor<number | Range>): HSLColor<number> {
  return {
    hue: getNumberOrRangeValue(colorBlueprint.hue),
    saturation: getNumberOrRangeValue(colorBlueprint.saturation),
    lightness: getNumberOrRangeValue(colorBlueprint.lightness)
  };
}

const SNOWBALL_SURFACE_RADIUS = 0.84; // grains and sparkles stay inside this, away from the outline
const SNOWBALL_SPARKLE_COUNT = 5;
const SNOWBALL_GRAIN_COUNT = 40;

export function createSnowballLook(): SnowballLook {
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

const CHRISTMAS_LIGHT_COLORS = ['#ff4d4d', '#ffd166', '#5ee27a', '#5aa9ff', '#ff8ad8'];

const LIGHTS_END_INSET = 1; // the wire ends just inside the outline, so its pins sit on the asteroid
const LIGHTS_MIN_SAG = 0;
const LIGHTS_MAX_SAG = 0.3;
const LIGHTS_BULBS_PER_UNIT_LENGTH = 4.2;
const LIGHTS_MIN_BULBS = 5;
const LIGHTS_FIRST_BULB_T = 0.1; // keeps the bulbs off the very ends of the wire
const LIGHTS_LAST_BULB_T = 0.9;

const BULB_BLINK_OFFSET_STEP = 0.9;

function createChristmasLights(shape: Polygon): ChristmasLights {
  const startAngle = randomAngle();
  const endAngle = startAngle + Math.PI + between(-0.7, 0.7, { floor: false });
  const outerStart = getOutlinePoint(shape, startAngle).point;
  const outerEnd = getOutlinePoint(shape, endAngle).point;
  const start: Point = [outerStart[0] * LIGHTS_END_INSET, outerStart[1] * LIGHTS_END_INSET];
  const end: Point = [outerEnd[0] * LIGHTS_END_INSET, outerEnd[1] * LIGHTS_END_INSET];

  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const count = Math.max(LIGHTS_MIN_BULBS, Math.round(length * LIGHTS_BULBS_PER_UNIT_LENGTH));

  const bulbs: ChristmasLightBulb[] = [];
  let previousColor = '';
  for (let i = 0; i < count; i++) {
    const colors = CHRISTMAS_LIGHT_COLORS.filter(color => color !== previousColor);
    const color = colors[Math.floor(Math.random() * colors.length)];
    previousColor = color;

    bulbs.push({
      t: LIGHTS_FIRST_BULB_T + ((LIGHTS_LAST_BULB_T - LIGHTS_FIRST_BULB_T) * i) / (count - 1),
      color,
      blinkOffset: i * BULB_BLINK_OFFSET_STEP
    });
  }

  return {
    start,
    end,
    sag: between(LIGHTS_MIN_SAG, LIGHTS_MAX_SAG, { floor: false }) * (chance() ? -1 : 1),
    bulbs,
    phase: between(0, 100, { floor: false })
  };
}
