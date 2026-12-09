import { GameState } from 'spaceship-survival-3/Game/core';
import { Spaceship } from '../spaceship';
import { AbilityClass } from './ability-class';
import { SpecialAbilityId } from './special-ability-id';

export type SpaceshipAbilityIndex = 'q' | 'w' | 'e';

export interface SpaceshipAbilities extends Record<SpaceshipAbilityIndex | 'r', SpaceshipAbility> {
  profile: SpaceshipAbilityClassProfile;
  special: SpecialAbilityId | null;
  specialProfile: SpaceshipAbilityProfile | null;
}

export interface SpaceshipAbility {
  cooldownTimer: number;
  activeTimer: number;
  key: string;
  reactivatable: boolean;
}

export interface SpaceshipAbilityClassProfile extends Record<SpaceshipAbilityIndex, SpaceshipAbilityProfile> {
  abilityClass: AbilityClass;
  speedLevel: number;
}

export enum SpaceshipAbilityType {
  EQUIPMENT = 'equipment',
  DEVICE = 'device'
}

export interface SpaceshipAbilityProfile {
  name: string;
  type: SpaceshipAbilityType;
  cooldown: number;
  activeTime?: number;
  callback: (spaceship: Spaceship, state: GameState) => void;
  reactivateCallback?: (spaceship: Spaceship, state: GameState) => void;
  isDisabled?: (spaceship: Spaceship, state: GameState) => boolean;
}

export interface SpecialAbilityProfile extends SpaceshipAbilityProfile {
  conditions?: SpecialAbilityConditions;
}

export interface SpecialAbilityConditions {
  isMultiplayerOnly?: boolean;
  cosmicGiftsMode?: boolean;
}
