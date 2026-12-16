import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { getRadiusFromArea } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { getDistanceToAsteroid } from '../hit-tests';
import type { BioJelly } from './bio-jelly-entity';

const BIO_JELLY_START_AREA = Math.PI * entityGlobalConstants.bioJelly.startingRadius ** 2;
const BIO_JELLY_RISE_SPEED = 60;
const BIO_JELLY_TARGET_Y = 275;
const BIO_JELLY_SLOW_SPEED = 20;

/**
 * What it costs to slow an asteroid down, as a fraction of the starting area. An asteroid with the reference radius
 * costs exactly this; bigger ones cost more and smaller ones less.
 */
const BIO_JELLY_COST_FRACTION = 0.2;
const BIO_JELLY_COST_REFERENCE_RADIUS = 200;
const BIO_JELLY_MIN_AREA = BIO_JELLY_START_AREA * 0.06;
const BIO_JELLY_SHRINK_SPEED = 5; // how quickly the drawn size follows the real one, per second

export function tickBioJelly(jelly: BioJelly, state: GameState, deltaTime: number): void {
  const { dissolveTime } = entityGlobalConstants.bioJelly;

  jelly.age += deltaTime;
  jelly.shownArea += (jelly.area - jelly.shownArea) * Math.min(1, BIO_JELLY_SHRINK_SPEED * deltaTime);

  for (const caught of jelly.caught) {
    if (!caught.active) {
      jelly.caught.delete(caught);
    }
  }

  if (jelly.dissolvingFor !== undefined) {
    jelly.dissolvingFor += deltaTime;

    if (jelly.dissolvingFor >= dissolveTime) {
      jelly.active = false;
    }
    return;
  }

  if (jelly.y > BIO_JELLY_TARGET_Y) {
    jelly.y = Math.max(BIO_JELLY_TARGET_Y, jelly.y - BIO_JELLY_RISE_SPEED * deltaTime);
  }

  const radius = getRadiusFromArea(jelly.area);

  for (const asteroid of state.asteroids) {
    if (!asteroid.active || jelly.caught.has(asteroid) || getDistanceToAsteroid(asteroid, jelly.x, jelly.y) > radius) {
      continue;
    }

    // Asteroids that are already as slow as that go through, and cost nothing
    const speed = Math.hypot(asteroid.velocityHorizontal, asteroid.velocity);
    if (speed <= BIO_JELLY_SLOW_SPEED) {
      continue;
    }

    const factor = BIO_JELLY_SLOW_SPEED / speed;
    asteroid.velocityHorizontal *= factor;
    asteroid.velocity *= factor;
    jelly.caught.add(asteroid);

    jelly.area = Math.max(0, jelly.area - getCost(asteroid));
    if (jelly.area < BIO_JELLY_MIN_AREA) {
      jelly.dissolvingFor = 0;
      return;
    }
  }
}

/** How much area it costs the cloud to slow an asteroid down. */
function getCost(asteroid: Asteroid): number {
  const factor = asteroid.r / BIO_JELLY_COST_REFERENCE_RADIUS;
  return BIO_JELLY_START_AREA * BIO_JELLY_COST_FRACTION * factor;
}
