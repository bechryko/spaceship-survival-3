import { type Asteroid, AsteroidType, hasIronImmunity } from '../asteroids';
import type { GameState } from '../core';
import type { Point, Polygon } from '../models';
import { chance } from '../utils';
import { type ArmorBreak, createVisualEffect, visualEffectGlobalConstants, VisualEffectType } from '../visual-effects';
import { AbilityClass, type AbilityProfile } from './abilities';
import type { Spaceship, SpaceshipAbility, SpaceshipAbilityIndex } from './spaceship';
import { SpaceshipAbilityType } from './spaceship-ability-type';
import { getAbilityCooldown } from './spaceship-cooldowns';
import { findEffect, removeEffect, SpaceshipEffectType } from './spaceship-effects';
import { spaceshipGlobalConstants } from './spaceship-global-constants';
import { type SpecialAbilityId, specialAbilityProfiles } from './special-abilities';

export function isSpaceshipImmune(spaceship: Spaceship, asteroid: Asteroid, state: GameState, trigger = true): boolean {
  if (hasIronImmunity(asteroid)) {
    return false;
  }
  if (spaceship.abilities.profile.abilityClass === AbilityClass.MINER && asteroid.sizeLevel >= 3) {
    return true;
  }
  if (findEffect(spaceship, SpaceshipEffectType.SHIELD)) {
    return true;
  }
  if (findEffect(spaceship, SpaceshipEffectType.ARMOR_OVERLOAD)) {
    if (trigger) {
      removeEffect(spaceship, SpaceshipEffectType.ARMOR_OVERLOAD);
      spaceship.abilities.e.activeTimer = 0;
      createVisualEffect<ArmorBreak>(
        {
          type: VisualEffectType.ARMOR_BREAK,
          duration: visualEffectGlobalConstants.armorBreak.duration,
          owner: spaceship
        },
        state
      );
    }
    return true;
  }

  const surviveChance = calculateSurviveChance(spaceship, asteroid, state);
  return chance(asteroid.type === AsteroidType.ICE_SHARD ? surviveChance * 2 : surviveChance);
}

export const ASTEROID_SIZE_LEVEL_SURVIVE_CHANCE_MAP_FOR_MINER: Record<number, number> = {
  1: 0.1,
  2: 0.25
};

function calculateSurviveChance(spaceship: Spaceship, asteroid: Asteroid, state: GameState): number {
  let surviveChance = Math.min(
    spaceshipGlobalConstants.maxSurviveChance,
    getEffectiveSpaceshipKnowledge(spaceship, state.players) * spaceshipGlobalConstants.surviveChancePerKnowledge
  );
  if (spaceship.abilities.profile.abilityClass === AbilityClass.MINER) {
    surviveChance += ASTEROID_SIZE_LEVEL_SURVIVE_CHANCE_MAP_FOR_MINER[asteroid.sizeLevel] ?? 0;
  }

  return surviveChance;
}

export function ignoreSpaceship(spaceship: Spaceship): boolean {
  return Boolean(findEffect(spaceship, SpaceshipEffectType.TELEPORTING));
}

export function getEffectiveSpaceshipKnowledge(spaceship: Spaceship, spaceships: Spaceship[]): number {
  const spaceshipCrews = new Set([spaceship]);
  if (spaceship.host) {
    spaceshipCrews.add(spaceship.host);
  }

  for (const s of spaceships) {
    if (s === spaceship) {
      continue;
    }
    if (!s.alive && s.host === spaceship) {
      spaceshipCrews.add(s);
    }
  }

  return Math.max(...[...spaceshipCrews].map(s => s.asteroidKnowledge));
}

export function setSpecialAbility(spaceship: Spaceship, specialAbilityId: SpecialAbilityId): void {
  const profile = specialAbilityProfiles[specialAbilityId];
  const specialAbility = spaceship.abilities.r;

  specialAbility.activeTimer = Number.isFinite(profile.activeTime ?? 0) ? 0 : Infinity;
  specialAbility.cooldownTimer = 0;

  spaceship.abilities.special = specialAbilityId;
  spaceship.abilities.specialProfile = profile;
}

export function activateAbility(
  player: Spaceship,
  state: GameState,
  eventCode: string,
  ability: SpaceshipAbility,
  abilityProfile: AbilityProfile
): void {
  if (
    eventCode !== ability.key ||
    abilityProfile.isDisabled?.(player, state) ||
    ignoreSpaceship(player) ||
    (!player.alive && abilityProfile.type === SpaceshipAbilityType.EQUIPMENT)
  ) {
    return;
  }

  // Activation
  if (ability.cooldownTimer === 0 && ability.activeTimer === 0) {
    abilityProfile.callback(player, state);

    ability.activeTimer = abilityProfile.activeTime ?? 0;
    ability.cooldownTimer = getAbilityCooldown(player, ability, abilityProfile, state);
    ability.isPressed = true;

    if (!abilityProfile.isHoldable) {
      state.statistics.abilitiesUsed++;
    }
  }

  // Reactivation
  if (ability.activeTimer > 0 && !ability.isPressed && abilityProfile.reactivateCallback) {
    abilityProfile.reactivateCallback(player, state);

    ability.activeTimer = 0;
  }
}

export function isAbilityBeingHeld(
  spaceship: Spaceship,
  abilityIdx: SpaceshipAbilityIndex | 'r',
  state: GameState
): boolean {
  const { isPressed } = spaceship.abilities[abilityIdx];
  const profile = abilityIdx === 'r' ? spaceship.abilities.specialProfile : spaceship.abilities.profile[abilityIdx];

  return Boolean(
    isPressed && profile && profile.isHoldable && (!profile.isDisabled || !profile.isDisabled(spaceship, state))
  );
}

export function getSpaceshipPolygon(spaceship: Spaceship): Polygon {
  return spaceship.shape.hitbox.map<Point>(([x, y]) => [x + spaceship.x, y + spaceship.y]);
}
