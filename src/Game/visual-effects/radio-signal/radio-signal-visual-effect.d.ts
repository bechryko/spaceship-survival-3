import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { VisualEffectType } from '../visual-effect-type';

export interface RadioSignal {
  type: VisualEffectType.RADIO_SIGNAL;
  active: boolean;
  age: number;
  duration: number;
  owner: Spaceship;
}
