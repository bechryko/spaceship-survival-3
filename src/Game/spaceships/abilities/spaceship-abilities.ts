import { GameState } from 'spaceship-survival-3/Game/core';
import { Spaceship } from '../spaceship';
import { AbilityClass } from './ability-class';
import { SpecialAbilityName } from './special-ability-name';

export type SpaceshipAbilityIndex = 'q' | 'w' | 'e';

export interface SpaceshipAbilities extends Record<SpaceshipAbilityIndex | 'r', SpaceshipAbility> {
  profile: SpaceshipAbilitiesProfile;
  special: SpecialAbilityName | null;
  specialProfile: SpaceshipAbilityProfile | null;
}

export interface SpaceshipAbility {
  cooldownTimer: number;
  activeTimer: number;
  key: string;
  reactivatable: boolean;
}

export interface SpaceshipAbilitiesProfile extends Record<SpaceshipAbilityIndex, SpaceshipAbilityProfile> {
  abilityClass: AbilityClass;
}

export enum SpaceshipAbilityType {
  EQUIPMENT = 'equipment',
  DEVICE = 'device'
}

export interface SpaceshipAbilityProfile {
  type: SpaceshipAbilityType;
  callback: (spaceship: Spaceship, state: GameState) => void;
  reactivateCallback?: (spaceship: Spaceship, state: GameState) => void;
  isDisabled?: (spaceship: Spaceship, state: GameState) => boolean;
}
