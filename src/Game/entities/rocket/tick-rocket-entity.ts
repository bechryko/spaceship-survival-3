import { destroyAsteroid, pushAsteroid } from 'spaceship-survival-3/Game/asteroids';
import { GameState } from 'spaceship-survival-3/Game/core';
import { explode } from '../explosion/explode';
import { findFirstContact } from '../hit-tests';
import type { Rocket } from './rocket-entity';

const ROCKET_RADIUS = 5;
const ROCKET_EXPLOSION_RADIUS_MULTIPLIER = 1.25;
const ROCKET_POWERFUL_EXPLOSION_RADIUS_MULTIPLIER = 1.75;
const ROCKET_POWERFUL_EXPLOSION_COLOR = '#7dffbe';
const ROCKET_UNSUCCESSFUL_EXPLOSION_RADIUS = 90;
const ROCKET_POWERFUL_UNSUCCESSFUL_EXPLOSION_RADIUS = 135;
const ROCKET_POWERFUL_PUSH_FORCE = 600;

export function tickRocket(rocket: Rocket, deltaTime: number, state: GameState): void {
  const { asteroids } = state;
  const fromY = rocket.y;
  rocket.y -= rocket.speed * deltaTime;

  const contact = findFirstContact(rocket.x, fromY, rocket.y, ROCKET_RADIUS, asteroids);
  if (contact) {
    const target = asteroids[contact.index];
    const explosionRadiusMultiplier = rocket.isPowerful
      ? ROCKET_POWERFUL_EXPLOSION_RADIUS_MULTIPLIER
      : ROCKET_EXPLOSION_RADIUS_MULTIPLIER;
    const explosionColor = rocket.isPowerful ? ROCKET_POWERFUL_EXPLOSION_COLOR : undefined;

    const success = destroyAsteroid(target, state, explosionRadiusMultiplier, explosionColor);
    rocket.active = false;

    if (!success) {
      const explosionRadius = rocket.isPowerful
        ? ROCKET_POWERFUL_UNSUCCESSFUL_EXPLOSION_RADIUS
        : ROCKET_UNSUCCESSFUL_EXPLOSION_RADIUS;

      explode(state, rocket.x, contact.y, explosionRadius, explosionColor);

      if (rocket.isPowerful) {
        const dx = target.x - rocket.x;
        const dy = target.y - rocket.y;
        const originalAngle = Math.atan2(dy, dx) - Math.PI / 2;
        const angle = originalAngle <= Math.PI ? originalAngle / 2 : Math.PI + originalAngle / 2;

        pushAsteroid(target, ROCKET_POWERFUL_PUSH_FORCE, angle);
      }
    }
  } else if (rocket.y < -30) {
    rocket.active = false;
  }
}
