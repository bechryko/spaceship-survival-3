import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import type { VisualEffectType } from '../visual-effect-type';

export interface Rebuild {
  type: VisualEffectType.REBUILD;
  active: boolean;
  age: number;
  duration: number;
  owner: Spaceship;
}
