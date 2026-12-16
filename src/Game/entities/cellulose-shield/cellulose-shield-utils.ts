import { GameState } from 'spaceship-survival-3/Game/core';
import { Point } from 'spaceship-survival-3/Game/models';
import { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { countIf, easeOut } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { EntityType } from '../entity-type';
import { CelluloseShield } from './cellulose-shield-entity';

const CELLULOSE_SHIELD_HALF_ANGLE = 1;
const CELLULOSE_SHIELD_GROW_TIME = 0.35;
const CELLULOSE_SHIELD_ARC_STEPS = 14; // how many corners each edge of the layer's outline has

export function getHalfAngle(layer: CelluloseShield): number {
  return CELLULOSE_SHIELD_HALF_ANGLE * easeOut(Math.min(1, layer.age / CELLULOSE_SHIELD_GROW_TIME));
}

/** The corners of a curved band around (centerX, centerY), the part of a ring of this size that is straight ahead (up the screen). */
export function getArcBand(
  centerX: number,
  centerY: number,
  distance: number,
  halfAngle: number,
  fromAngle: number,
  toAngle: number
): Point[] {
  const inner = distance - entityGlobalConstants.celluloseShield.thickness / 2;
  const outer = distance + entityGlobalConstants.celluloseShield.thickness / 2;
  const points: Point[] = [];

  for (let i = 0; i <= CELLULOSE_SHIELD_ARC_STEPS; i++) {
    const angle = -Math.PI / 2 + halfAngle * (fromAngle + (toAngle - fromAngle) * (i / CELLULOSE_SHIELD_ARC_STEPS));
    points.push([centerX + Math.cos(angle) * outer, centerY + Math.sin(angle) * outer]);
  }
  for (let i = CELLULOSE_SHIELD_ARC_STEPS; i >= 0; i--) {
    const angle = -Math.PI / 2 + halfAngle * (fromAngle + (toAngle - fromAngle) * (i / CELLULOSE_SHIELD_ARC_STEPS));
    points.push([centerX + Math.cos(angle) * inner, centerY + Math.sin(angle) * inner]);
  }

  return points;
}

export function countCelluloseShields(spaceship: Spaceship, state: GameState): number {
  return countIf(
    state.entities,
    entity => entity.active && entity.type === EntityType.CELLULOSE_SHIELD && entity.owner === spaceship
  );
}
