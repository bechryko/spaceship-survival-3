import { GameState } from '../core';
import { GAME_WIDTH } from '../game-size';
import { forEachAbility } from '../utils';
import { SpecialAbilityId } from './abilities';
import { Spaceship } from './spaceship';
import { findEffect, SpaceshipEffect, SpaceshipEffectType, startEffect } from './spaceship-effects';
import { spaceshipGlobalConstants } from './spaceship-global-constants';

export function tickSpaceships(state: GameState, deltaTime: number): void {
  for (const player of state.players) {
    tickSpaceship(player, deltaTime);
  }
}

function tickSpaceship(spaceship: Spaceship, deltaTime: number): void {
  if (spaceship.alive) {
    const dir = Number(spaceship.controls.right) - Number(spaceship.controls.left);
    const halfWidth = spaceship.shape.width / 2;

    spaceship.x += dir * calculateSpaceshipSpeed(spaceship) * deltaTime;
    spaceship.x = Math.max(halfWidth, Math.min(GAME_WIDTH - halfWidth, spaceship.x));

    maintainPermanentEffects(spaceship);

    let isEndedEffect = false;
    spaceship.effects.forEach(effect => {
      effect.age += deltaTime;

      if (!isEndedEffect && effect.age >= effect.duration) {
        isEndedEffect = true;
      }
    });
    if (isEndedEffect) {
      spaceship.effects = spaceship.effects.filter(effect => effect.age < effect.duration);
    }
  } else {
    const host = spaceship.host!;

    spaceship.x = host.x;
    spaceship.y = host.y;
  }

  forEachAbility(abilityIdx => {
    const ability = spaceship.abilities[abilityIdx];

    const isActive = ability.activeTimer > 0;
    ability.activeTimer = Math.max(0, ability.activeTimer - deltaTime);
    if (!isActive) {
      ability.cooldownTimer = Math.max(0, ability.cooldownTimer - deltaTime);
    }
  }, true);
}

function calculateSpaceshipSpeed(spaceship: Spaceship): number {
  let speed = spaceship.speed;

  if (findEffect(spaceship, SpaceshipEffectType.STRONGER_ENGINES)) {
    speed *= spaceshipGlobalConstants.strongerEngines.movementSpeedMultiplier;
  }

  return speed;
}

function maintainPermanentEffects(spaceship: Spaceship): void {
  // Stronger Engines effect maintenance
  let effect: SpaceshipEffect | undefined;
  if (
    spaceship.abilities.special === SpecialAbilityId.STRONGER_ENGINES &&
    !findEffect(spaceship, SpaceshipEffectType.STRONGER_ENGINES)
  ) {
    startEffect(spaceship, SpaceshipEffectType.STRONGER_ENGINES, Infinity);
  } else if (
    spaceship.abilities.special !== SpecialAbilityId.STRONGER_ENGINES &&
    Boolean((effect = findEffect(spaceship, SpaceshipEffectType.STRONGER_ENGINES)))
  ) {
    effect!.duration = 0;
  }
}
