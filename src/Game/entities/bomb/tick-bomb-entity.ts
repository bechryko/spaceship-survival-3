import { destroyAsteroid } from 'spaceship-survival-3/Game/asteroids';
import { GameState } from 'spaceship-survival-3/Game/core';
import { SpecialAbilityAlmanac, SpecialAbilityName } from 'spaceship-survival-3/Game/spaceships';
import { findFirstContact } from '../hit-tests';
import type { Bomb } from './bomb-entity';
import { detonateBomb } from './detonate-bomb';

export function tickBomb(bomb: Bomb, state: GameState, deltaTime: number): void {
  const bombStats = SpecialAbilityAlmanac[SpecialAbilityName.BOMB];

  const fromY = bomb.y;
  bomb.y -= Number(bombStats.speed) * deltaTime;
  bomb.age += deltaTime;

  const contact = findFirstContact(bomb.x, fromY, bomb.y, bomb.r, state.asteroids);
  if (contact) {
    bomb.y = contact.y;
    destroyAsteroid(state.asteroids[contact.index], state);

    detonateBomb(state, bomb);
  } else if (bomb.age >= bomb.explosionTime) {
    detonateBomb(state, bomb);
  }
}
