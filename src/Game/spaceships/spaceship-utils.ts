import { Asteroid, AsteroidType } from '../asteroids';
import { GameState } from '../core';
import { Point, Polygon } from '../models';
import { chance } from '../utils';
import { SpaceshipAbility, SpaceshipAbilityProfile, SpaceshipAbilityType } from './abilities';
import { Spaceship } from './spaceship';
import { findEffect, SpaceshipEffectType } from './spaceship-effects';
import { spaceshipGlobalConstants } from './spaceship-global-constants';

export function isSpaceshipImmune(spaceship: Spaceship, asteroid: Asteroid, state: GameState): boolean {
  if (asteroid.type === AsteroidType.IRON) {
    return false;
  }

  const hasShieldFromShieldGenerator = Boolean(findEffect(spaceship, SpaceshipEffectType.SHIELD));

  const knowledgeChance = Math.min(
    spaceshipGlobalConstants.maxSurviveChance,
    getEffectiveSpaceshipKnowledge(spaceship, state.players) * spaceshipGlobalConstants.surviveChancePerKnowledge
  );
  const hasKnowledgeAndSurvive = chance(
    asteroid.type === AsteroidType.ICE_SHARD ? knowledgeChance * 2 : knowledgeChance
  );

  return hasShieldFromShieldGenerator || hasKnowledgeAndSurvive;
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
    ability.cooldownTimer = (abilityAlmanacEntry.cooldown ?? 0) * state.cooldownMultiplier;
    ability.reactivatable = false;

    state.statistics.abilitiesUsed++;
  }

  // Reactivation
  if (ability.activeTimer > 0 && ability.reactivatable && abilityProfile.reactivateCallback) {
    abilityProfile.reactivateCallback(player, state);

    ability.activeTimer = 0;
  }
}

export function getSpaceshipPolygon(spaceship: Spaceship): Polygon {
  return spaceship.shape.hitbox.map<Point>(([x, y]) => [x + spaceship.x, y + spaceship.y]);
}
