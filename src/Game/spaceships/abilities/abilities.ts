import type { GameState } from 'spaceship-survival-3/Game/core';
import type { Spaceship, SpaceshipAbilityIndex } from '../spaceship';
import type { SpaceshipAbilityType } from '../spaceship-ability-type';
import type { AbilityClass } from './ability-class';

export interface AbilityClassProfile extends Record<SpaceshipAbilityIndex, AbilityProfile> {
  abilityClass: AbilityClass;
  speedLevel: number;
  startingKnowledge?: number;
  startsWithoutSpecialAbility?: boolean;
  specialAbilityCooldownMultiplier?: number;
}

export interface AbilityProfile {
  name: string;
  type: SpaceshipAbilityType;
  cooldown: number;
  triggeredCooldown?: number;
  isHoldable?: boolean;
  charges?: {
    max: number;
    cooldown: number;
  };
  activeTime?: number;
  callback: (spaceship: Spaceship, state: GameState) => void;
  reactivateCallback?: (spaceship: Spaceship, state: GameState) => void;
  isDisabled?: (spaceship: Spaceship, state: GameState) => boolean;
}
