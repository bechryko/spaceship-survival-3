import { EntityType } from '../entity-type';

export interface Explosion {
  type: EntityType.EXPLOSION;
  active: boolean;
  x: number;
  y: number;
  r: number;
  age: number;
  sparks: Spark[];
  color?: string;
}

export interface Spark {
  angle: number;
  distance: number;
  size: number;
}
