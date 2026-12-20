import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import type { VisualEffectType } from '../visual-effect-type';

export interface Shout {
  type: VisualEffectType.SHOUT;
  active: boolean;
  age: number;
  duration: number;
  owner: Spaceship;
}
