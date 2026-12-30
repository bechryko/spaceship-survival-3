import type { GameState } from '../core';
import { forEachAbility } from '../utils';
import { explode } from '../visual-effects';
import { AbilityClass } from './abilities';
import { onCraftsmenShipDestroyed } from './class-specific';
import type { Spaceship } from './spaceship';

const SPACESHIP_EXPLOSION_RADIUS = 150;

export function destroySpaceship(spaceship: Spaceship, state: GameState): void {
  spaceship.alive = false;
  const aliveSpaceship = state.players.find(spaceship => spaceship.alive);
  spaceship.host = aliveSpaceship;

  if (spaceship.abilities.profile.abilityClass === AbilityClass.CRAFTSMEN) {
    onCraftsmenShipDestroyed(spaceship);
  }

  spaceship.effects = spaceship.effects.filter(effect => !isFinite(effect.duration));
  forEachAbility(ability => {
    spaceship.abilities[ability].activeTimer = 0;
  }, true);

  explode(state, spaceship.x, spaceship.y, SPACESHIP_EXPLOSION_RADIUS, spaceship.color);
}
