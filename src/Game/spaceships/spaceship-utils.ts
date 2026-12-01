import { Asteroid, AsteroidType } from '../asteroids';
import { GameState } from '../core';
import { chance } from '../utils';
import { SpaceshipAbility, SpaceshipAbilityProfile, SpaceshipAbilityType } from './abilities';
import { Spaceship } from './spaceship';
import { findEffect, SpaceshipEffectType } from './spaceship-effects';
import { spaceshipGlobalConstants } from './spaceship-global-constants';

export function isSpaceshipImmune(spaceship: Spaceship, asteroid: Asteroid): boolean {
  if (asteroid.type === AsteroidType.IRON) {
    return false;
  }

  const hasShieldFromShieldGenerator = Boolean(findEffect(spaceship, SpaceshipEffectType.SHIELD));

  const knowledgeChance = Math.min(
    spaceshipGlobalConstants.maxSurviveChance,
    spaceship.asteroidKnowledge * spaceshipGlobalConstants.surviveChancePerKnowledge
  );
  const hasKnowledgeAndSurvive = chance(
    asteroid.type === AsteroidType.ICE_SHARD ? knowledgeChance * 2 : knowledgeChance
  );

  return hasShieldFromShieldGenerator || hasKnowledgeAndSurvive;
}

interface AlmanacEntry {
  cooldown?: number;
  activeTime?: number;
}

export function activateAbility(
  player: Spaceship,
  state: GameState,
  eventCode: string,
  ability: SpaceshipAbility,
  abilityProfile: SpaceshipAbilityProfile,
  abilityAlmanacEntry: AlmanacEntry
): void {
  if (
    eventCode !== ability.key ||
    abilityProfile.isDisabled?.(player, state) ||
    (!player.alive && abilityProfile.type === SpaceshipAbilityType.EQUIPMENT)
  ) {
    return;
  }

  // Activation
  if (ability.cooldownTimer === 0 && ability.activeTimer === 0) {
    abilityProfile.callback(player, state);

    ability.activeTimer = abilityAlmanacEntry.activeTime ?? 0;
    ability.cooldownTimer = abilityAlmanacEntry.cooldown ?? 0;
    ability.reactivatable = false;

    state.statistics.abilitiesUsed++;
  }

  // Reactivation
  if (ability.activeTimer > 0 && ability.reactivatable && abilityProfile.reactivateCallback) {
    abilityProfile.reactivateCallback(player, state);

    ability.activeTimer = 0;
  }
}
