import { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface ChristmasGift {
  type: EntityType.CHRISTMAS_GIFT;
  active: boolean;
  x: number;
  y: number;
  r: number;
  icon: string;
  phase: number;
  hasDevice: boolean;
  onCollect: (player: Spaceship) => void;
}
