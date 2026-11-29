import { isEventActive, SS3Event } from 'spaceship-survival-3/events';
import {
  ASTEROID_CHRISTMAS_LIGHTS_ADDITIONAL_CHANCE,
  ASTEROID_CHRISTMAS_LIGHTS_CHANCE,
  ASTEROID_CHRISTMAS_LIGHTS_MAX_AMOUNT,
  ChristmasLights,
  createChristmasLights,
  SNOWBALL_HALO_RADIUS_MULTIPLIER,
  startingChristmasAsteroidDataProvider
} from '../events/christmas';
import { GAME_WIDTH, GameState } from '../hud';
import { between, chance, getNumberOrRangeValue, randomAngle } from '../utils';
import { Asteroid, AsteroidType } from './asteroid';
import { AsteroidBlueprint, startingAsteroidDataProvider } from './blueprints';
import { createCraters } from './craters';
import { createAsteroidShape } from './hitbox';

const MIN_X_DISTANCE_FROM_LAST = GAME_WIDTH / 4;
const MIN_X_DISTANCE_FROM_SECOND_TO_LAST = GAME_WIDTH / 6;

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
  const { minSizeIncrease, maxSizeIncrease } = calculateSizeIncrease(blueprint, asteroidsSpawned);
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

  const negativeMargin = blueprint.type !== AsteroidType.CHRISTMAS_SNOWBALL ? -r : -r * SNOWBALL_HALO_RADIUS_MULTIPLIER;
  const y = creationModifiers.y ?? negativeMargin;
  const velocity = creationModifiers.velocity ?? getNumberOrRangeValue(blueprint.velocity);
  const velocityHorizontal = creationModifiers.velocityHorizontal ?? 0;
  const startingDataProvider = {
    ...startingAsteroidDataProvider,
    ...startingChristmasAsteroidDataProvider
  };
  const data = { ...(startingDataProvider[blueprint.type]?.() ?? {}) };

  Object.assign(object, <Asteroid>{
    type: blueprint.type,
    x,
    y,
    r,
    velocity,
    velocityHorizontal,
    angle: randomAngle(),
    color: {
      hue: getNumberOrRangeValue(blueprint.color.hue),
      saturation: getNumberOrRangeValue(blueprint.color.saturation),
      lightness: getNumberOrRangeValue(blueprint.color.lightness)
    },
    active: true,
    data
  });

  object.shape = createAsteroidShape(blueprint);
  object.craters = createCraters(blueprint, object.shape!);

  if (
    !creationModifiers.notPrimaryAsteroid &&
    isEventActive(SS3Event.CHRISTMAS) &&
    chance(ASTEROID_CHRISTMAS_LIGHTS_CHANCE)
  ) {
    const lights: ChristmasLights[] = [createChristmasLights(object.shape)];
    while (
      ASTEROID_CHRISTMAS_LIGHTS_MAX_AMOUNT > lights.length &&
      chance(ASTEROID_CHRISTMAS_LIGHTS_ADDITIONAL_CHANCE)
    ) {
      lights.push(createChristmasLights(object.shape));
    }
    object.data!.christmasLights = lights;
  }

  return object as Asteroid;
}

function getBlueprint(state: GameState, asteroidsSpawned: number): AsteroidBlueprint {
  const spawnChanceObject = state.asteroidSpawnChances.findLast(sco => sco.threshold <= asteroidsSpawned);

  if (!spawnChanceObject) {
    return state.asteroidBlueprints.level1;
  }

  let spawnNumber = Math.random();
  if (spawnNumber < spawnChanceObject.level2Chance) {
    return state.asteroidBlueprints.level2;
  }
  spawnNumber -= spawnChanceObject.level2Chance;

  if (state.asteroidBlueprints.level3 && spawnNumber < spawnChanceObject.level3Chance) {
    return state.asteroidBlueprints.level3;
  }

  return state.asteroidBlueprints.level1;
}

export function calculateSizeIncrease(
  blueprint: AsteroidBlueprint,
  asteroidsSpawned: number
): { minSizeIncrease: number; maxSizeIncrease: number } {
  let minSizeIncrease = 0;
  let maxSizeIncrease = 0;

  blueprint.sizeIncreases.forEach(sizeIncrease => {
    if (asteroidsSpawned <= sizeIncrease.start) {
      return;
    }

    if (sizeIncrease.type === 'min' || sizeIncrease.type === 'both') {
      minSizeIncrease += Math.min(sizeIncrease.max, sizeIncrease.increase * (asteroidsSpawned - sizeIncrease.start));
    }
    if (sizeIncrease.type === 'max' || sizeIncrease.type === 'both') {
      maxSizeIncrease += Math.min(sizeIncrease.max, sizeIncrease.increase * (asteroidsSpawned - sizeIncrease.start));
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
