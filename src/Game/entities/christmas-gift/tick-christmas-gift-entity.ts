import type { GameState } from 'spaceship-survival-3/Game/core';
import { GAME_HEIGHT } from 'spaceship-survival-3/Game/game-size';
import { transformPolygon } from 'spaceship-survival-3/Game/utils';
import { isPolygonTouchingCircle } from '../hit-tests';
import type { ChristmasGift } from './christmas-gift-entity';

const GIFT_SPEED = 100;
const GIFT_COLLECTION_RADIUS_MULTIPLIER = 1.25;

export function tickChristmasGift(gift: ChristmasGift, state: GameState, deltaTime: number): void {
  gift.y += GIFT_SPEED * deltaTime;
  gift.phase += deltaTime;

  for (const player of state.players) {
    if (!player.alive) {
      continue;
    }

    if (
      isPolygonTouchingCircle(transformPolygon(player.shape.hitbox, 1, 0, player.x, player.y), {
        ...gift,
        r: gift.r * GIFT_COLLECTION_RADIUS_MULTIPLIER
      })
    ) {
      let target = player;

      if (player.abilities.special !== null && gift.hasDevice) {
        const hostedTarget = state.players.find(p => !p.alive && p.host === player && p.abilities.special === null);
        if (hostedTarget) {
          target = hostedTarget;
        }
      }

      gift.onCollect(target);
      gift.active = false;
      state.statistics.giftsCollected++;
      break;
    }
  }

  if (gift.y > GAME_HEIGHT + gift.r) {
    gift.active = false;
  }
}
