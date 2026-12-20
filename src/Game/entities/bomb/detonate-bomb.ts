import { createCentralPush } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { explode } from 'spaceship-survival-3/Game/visual-effects';
import type { Bomb } from './bomb-entity';

const BOMB_BLAST_RADIUS = 150;
const BOMB_BLAST_SPEED = 200;
const BOMB_BLAST_MIN_SPEED_MULTIPLIER = 0.2;

export function detonateBomb(state: GameState, bomb: Bomb): void {
  const { x, y } = bomb;

  explode(state, x, y, BOMB_BLAST_RADIUS);
  createCentralPush(x, y, state, BOMB_BLAST_RADIUS, BOMB_BLAST_SPEED, BOMB_BLAST_MIN_SPEED_MULTIPLIER);

  bomb.owner.abilities.r.activeTimer = 0;
  bomb.active = false;
}
