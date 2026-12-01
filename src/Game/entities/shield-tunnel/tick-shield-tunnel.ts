import { AsteroidType, destroyAsteroid } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { GAME_HEIGHT } from 'spaceship-survival-3/Game/game-size';
import { entityGlobalConstants } from '../entity-global-constants';
import { isAsteroidTouchingRect } from '../hit-tests';
import type { ShieldTunnel } from './shield-tunnel-entity';

export function tickShieldTunnel(shieldTunnel: ShieldTunnel, state: GameState, deltaTime: number): void {
  const { shatterDuration, yMargin, height, cornerRadius } = entityGlobalConstants.shieldTunnel;

  if (shieldTunnel.shatter) {
    shieldTunnel.shatter.age += deltaTime;
    if (shieldTunnel.shatter.age >= shatterDuration) {
      shieldTunnel.active = false;
    }
    return;
  }

  shieldTunnel.age += deltaTime;
  if (shieldTunnel.age >= shieldTunnel.duration) {
    shieldTunnel.active = false;
    return;
  }

  let hitByIron: { x: number; y: number } | null = null;

  // A copy of the list: destroying an asteroid can add new ones (the pieces of an icy asteroid)
  for (const asteroid of [...state.asteroids]) {
    const bottom = GAME_HEIGHT - yMargin;
    const top = bottom - height;

    if (
      !asteroid.active ||
      !isAsteroidTouchingRect(asteroid, shieldTunnel.x1, top, shieldTunnel.x2, bottom, cornerRadius)
    ) {
      continue;
    }

    if (asteroid.type === AsteroidType.IRON) {
      hitByIron ??= {
        x: Math.min(shieldTunnel.x2, Math.max(shieldTunnel.x1, asteroid.x)),
        y: Math.min(bottom, Math.max(top, asteroid.y))
      };
    } else {
      destroyAsteroid(asteroid, state);
    }
  }

  if (hitByIron) {
    shieldTunnel.shatter = { ...hitByIron, age: 0 };
  }
}
