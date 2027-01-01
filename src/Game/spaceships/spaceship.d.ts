import { AbilityClassProfile, AbilityProfile } from './abilities';
import { SpaceshipEffect } from './spaceship-effects';
import { SpaceshipShape } from './spaceship-hitbox';
import { SpecialAbilityId } from './special-abilities';

export interface Spaceship {
  index: number;
  alive: boolean;
  x: number;
  y: number;
  speed: number;
  velocity: number;
  velocityHorizontal: number;
  cargo: {
    platinum: number;
    biomass: number;
  };
  effects: SpaceshipEffect[];
  abilities: SpaceshipAbilities;
  controls: SpaceshipControls;
  color: string;
  shape: SpaceshipShape;
  hitboxBoundingRadius: number;
  asteroidKnowledge: number;
  host?: Spaceship;
  data?: SpaceshipData;
}

export interface SpaceshipData {
  wings?: SpaceshipWings;
}

export interface SpaceshipWings {
  count: number;
  scavengeProgress: number;
  returning: number[];
}

export type SpaceshipAbilityIndex = 'q' | 'w' | 'e';

export interface SpaceshipAbilities extends Record<SpaceshipAbilityIndex | 'r', SpaceshipAbility> {
  profile: AbilityClassProfile;
  special: SpecialAbilityId | null;
  specialProfile: AbilityProfile | null;
}

export interface SpaceshipAbility {
  cooldownTimer: number;
  activeTimer: number;
  charges?: {
    amount: number;
    timer: number;
  };
  key: string;
  isPressed: boolean;
}

export interface SpaceshipControls {
  left: boolean;
  right: boolean;
  leftKeyCode: string;
  rightKeyCode: string;
  upKeyCode: string;
  downKeyCode: string;
}
