import type { GameState } from 'spaceship-survival-3/Game/core';
import { isAboveScreen } from 'spaceship-survival-3/Game/utils';
import type { Shockwave } from './shockwave-entity';

export function tickShockwave(wave: Shockwave, state: GameState, deltaTime: number): void {
  wave.radius += wave.speed * deltaTime;

  for (const asteroid of state.asteroids) {
    if (!asteroid.active || isAboveScreen(asteroid)) {
      continue;
    }

    if (
      !wave.affected.has(asteroid) &&
      Math.hypot(asteroid.x - wave.x, asteroid.y - wave.y) - asteroid.r <= wave.radius
    ) {
      wave.contactCallback(wave, asteroid);
      wave.affected.add(asteroid);
    }
  }

  if (wave.radius >= wave.maxRadius) {
    wave.active = false;
  }
}
