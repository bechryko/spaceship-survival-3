import { SpaceshipAbilityType } from './spaceship-ability-type';

export const passiveAbilityPreset = {
  type: SpaceshipAbilityType.EQUIPMENT,
  cooldown: 0,
  callback: () => {}
};

export const holdableAbilityPreset = {
  cooldown: 0,
  isHoldable: true
};
