import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import type { VisualEffectType } from '../visual-effect-type';

export interface Teleport {
  type: VisualEffectType.TELEPORT;
  active: boolean;
  age: number;
  duration: number;
  owner: Spaceship;
  fromX: number;
  fromY: number;
}
