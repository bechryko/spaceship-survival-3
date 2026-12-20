import {
  AsteroidType,
  createCentralPush,
  destroyAsteroid,
  hasIronImmunity,
  pushAsteroid,
  regularAsteroidBlueprint,
  transformAsteroid,
  type Asteroid
} from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { chance } from 'spaceship-survival-3/Game/utils';
import { explode } from 'spaceship-survival-3/Game/visual-effects';
import { entityGlobalConstants } from '../entity-global-constants';
import { findFirstContact } from '../hit-tests';
import { RocketVariant, type Rocket } from './rocket-entity';

const ROCKET_RADIUS = 5;
const ROCKET_EXPLOSION_RADIUS_MULTIPLIER = 1.25;
const ROCKET_UNSUCCESSFUL_EXPLOSION_RADIUS = 90;

const ROCKET_POWERFUL_EXPLOSION_RADIUS_MULTIPLIER = 1.75;
const ROCKET_POWERFUL_EXPLOSION_COLOR = '#7dffbe';
const ROCKET_POWERFUL_UNSUCCESSFUL_EXPLOSION_RADIUS = 135;
const ROCKET_POWERFUL_PUSH_FORCE = 600;

const ROCKET_BIOMASS_EXPLOSION_RADIUS = 80;
const ROCKET_BIOMASS_EXPLOSION_COLOR = '#004e09';
const ROCKET_BIOMASS_BLAST_MIN_SPEED_MULTIPLIER = 0.2;
const ROCKET_BIOMASS_BLAST_SPEED = 70;

export function tickRocket(rocket: Rocket, deltaTime: number, state: GameState): void {
  const { asteroids } = state;
  const fromY = rocket.y;
  rocket.y -= rocket.speed * deltaTime;

  const contact = findFirstContact(rocket.x, fromY, rocket.y, ROCKET_RADIUS, asteroids);
  if (contact) {
    const target = asteroids[contact.index];
    const isPowerful = rocket.variant === RocketVariant.POWERFUL;
    const isBiomass = rocket.variant === RocketVariant.BIOMASS;

    if (rocket.variant === RocketVariant.DEFROST) {
      onDefrostRocketHit(target);
      rocket.active = false;
      return;
    }

    if (!isBiomass || (chance(entityGlobalConstants.rocket.biomass.destroyChance) && !hasIronImmunity(target))) {
      const explosionRadiusMultiplier = isPowerful
        ? ROCKET_POWERFUL_EXPLOSION_RADIUS_MULTIPLIER
        : ROCKET_EXPLOSION_RADIUS_MULTIPLIER;
      const explosionColor = isPowerful ? ROCKET_POWERFUL_EXPLOSION_COLOR : undefined;

      const success = destroyAsteroid(target, state, explosionRadiusMultiplier, explosionColor);
      rocket.active = false;

      if (!success) {
        const explosionRadius = isPowerful
          ? ROCKET_POWERFUL_UNSUCCESSFUL_EXPLOSION_RADIUS
          : ROCKET_UNSUCCESSFUL_EXPLOSION_RADIUS;

        explode(state, rocket.x, contact.y, explosionRadius, explosionColor);

        if (isPowerful) {
          const dx = target.x - rocket.x;
          const dy = target.y - rocket.y;
          const originalAngle = Math.atan2(dy, dx) - Math.PI / 2;
          const angle = originalAngle <= Math.PI ? originalAngle / 2 : Math.PI + originalAngle / 2;

          pushAsteroid(target, state, ROCKET_POWERFUL_PUSH_FORCE, angle);
        }
      } else if (rocket.y < -30) {
        rocket.active = false;
      }
    } else {
      explode(state, rocket.x, rocket.y, ROCKET_BIOMASS_EXPLOSION_RADIUS, ROCKET_BIOMASS_EXPLOSION_COLOR);
      createCentralPush(
        rocket.x,
        rocket.y,
        state,
        ROCKET_BIOMASS_EXPLOSION_RADIUS,
        ROCKET_BIOMASS_BLAST_SPEED,
        ROCKET_BIOMASS_BLAST_MIN_SPEED_MULTIPLIER
      );

      rocket.active = false;
    }
  }
}

function onDefrostRocketHit(asteroid: Asteroid): void {
  transformAsteroid(asteroid, {
    type: AsteroidType.REGULAR,
    color: regularAsteroidBlueprint.color,
    data: {
      christmasLights: asteroid.data.christmasLights
    }
  });
}
