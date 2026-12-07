import { EntityType } from '../entity-type';

export interface PlatinumPiece {
  type: EntityType.PLATINUM_PIECE;
  active: boolean;
  x: number;
  y: number;
  asteroidRadius: number;
  weight: number;
  verticalSpeed: number;
  horizontalSpeed: number;
}
