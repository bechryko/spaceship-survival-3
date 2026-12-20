import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import type { VisualEffectType } from '../visual-effect-type';

export interface ArmorBreak {
  type: VisualEffectType.ARMOR_BREAK;
  active: boolean;
  age: number;
  duration: number;
  owner: Spaceship;
}
