import { VisualEffectType } from '../visual-effect-type';

export interface Explosion {
  type: VisualEffectType.EXPLOSION;
  active: boolean;
  age: number;
  duration: number;
  x: number;
  y: number;
  r: number;
  sparks: Spark[];
  color?: string;
}

export interface Spark {
  angle: number;
  distance: number;
  size: number;
}
