import { AbilityClass } from './abilities/ability-class';
import { abilityGlobalConstants } from './abilities/ability-global-constants';
import type { Spaceship } from './spaceship';

export enum SpaceshipEffectType {
  SHIELD,
  ENGINE_BOOST,
  ARMOR_OVERLOAD,
  OVERLOADED_ENGINES,
  TELEPORTING,
  SCAVENGE
}

export interface SpaceshipEffect {
  type: SpaceshipEffectType;
  age: number;
  duration: number;
}

export function startEffect(spaceship: Spaceship, effectType: SpaceshipEffectType, duration: number): void {
  spaceship.effects.push({
    type: effectType,
    age: 0,
    duration
  });
}

export function findEffect(spaceship: Spaceship, effectType: SpaceshipEffectType): SpaceshipEffect | undefined {
  return spaceship.effects.find(effect => effect.type === effectType);
}

export function removeEffect(spaceship: Spaceship, effectType: SpaceshipEffectType): void {
  spaceship.effects = spaceship.effects.filter(effect => effect.type !== effectType);
}

export function onEffectEnded(spaceship: Spaceship, effect: SpaceshipEffect): void {
  if (effect.type === SpaceshipEffectType.SCAVENGE && spaceship.data?.wings) {
    spaceship.data.wings.scavengeProgress = 0;
  }

  if (effect.type === SpaceshipEffectType.ARMOR_OVERLOAD) {
    const { overloadDuration } = abilityGlobalConstants[AbilityClass.CRUISER].e;

    startEffect(spaceship, SpaceshipEffectType.OVERLOADED_ENGINES, overloadDuration);
    spaceship.abilities.e.activeTimer = overloadDuration;
  }
}
