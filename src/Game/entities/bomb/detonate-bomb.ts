import { pushAsteroid } from 'spaceship-survival-3/Game/asteroids';
import { GameState } from 'spaceship-survival-3/Game/core';
import { randomAngle } from 'spaceship-survival-3/Game/utils';
import { explode } from '../explosion/explode';
import { getDistanceToAsteroid } from '../hit-tests';
import type { Bomb } from './bomb-entity';

const BOMB_BLAST_RADIUS = 150;
const BOMB_BLAST_SPEED = 200;
const BOMB_BLAST_MIN_SPEED_MULTIPLIER = 0.2;

export function detonateBomb(state: GameState, bomb: Bomb): void {
  const { x, y } = bomb;

  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    const dx = asteroid.x - x;
    const dy = asteroid.y - y;
    const isBombClose = dx ** 2 + dy ** 2 <= bomb.r ** 2;

    const edgeDistance = getDistanceToAsteroid(asteroid, x, y);
    if (edgeDistance > BOMB_BLAST_RADIUS) {
      continue;
    }

    const strength = 1 - (edgeDistance / BOMB_BLAST_RADIUS) * (1 - BOMB_BLAST_MIN_SPEED_MULTIPLIER);
    const angle = isBombClose ? randomAngle() : Math.atan2(dy, dx);
    pushAsteroid(asteroid, state, BOMB_BLAST_SPEED * strength, angle);
  }

  explode(state, x, y, BOMB_BLAST_RADIUS);

  bomb.owner.abilities.r.activeTimer = 0;
  bomb.active = false;
}
