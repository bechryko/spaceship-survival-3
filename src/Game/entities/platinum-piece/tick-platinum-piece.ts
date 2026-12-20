import type { GameState } from 'spaceship-survival-3/Game/core';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { getSpaceshipPolygon, ignoreSpaceship } from 'spaceship-survival-3/Game/spaceships';
import { entityGlobalConstants } from '../entity-global-constants';
import { isPolygonTouchingCircle } from '../hit-tests';
import type { PlatinumPiece } from './platinum-piece-entity';

export function tickPlatinumPiece(piece: PlatinumPiece, state: GameState, deltaTime: number): void {
  piece.x += piece.horizontalSpeed * deltaTime;
  piece.y += piece.verticalSpeed * deltaTime;

  for (const player of state.players) {
    if (!player.alive || ignoreSpaceship(player)) {
      continue;
    }

    if (
      isPolygonTouchingCircle(getSpaceshipPolygon(player), {
        x: piece.x,
        y: piece.y,
        r: piece.weight * entityGlobalConstants.platinumPiece.weightSizeMultiplier
      })
    ) {
      player.cargo.platinum += piece.weight;
      piece.active = false;
      return;
    }
  }

  if (
    piece.x < -piece.asteroidRadius ||
    piece.x > GAME_WIDTH + piece.asteroidRadius ||
    piece.y < -piece.asteroidRadius ||
    piece.y > GAME_HEIGHT + piece.asteroidRadius
  ) {
    piece.active = false;
  }
}
