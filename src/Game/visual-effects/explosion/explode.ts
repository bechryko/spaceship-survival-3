import type { GameState } from 'spaceship-survival-3/Game/core';
import { between, randomAngle } from 'spaceship-survival-3/Game/utils';
import { createVisualEffect } from '../create-visual-effect';
import { visualEffectGlobalConstants } from '../visual-effect-global-constants';
import { VisualEffectType } from '../visual-effect-type';
import type { Explosion } from './explosion-visual-effect';

const EXPLOSION_SPARK_COUNT_MULTIPLIER = 0.25;
const EXPLOSION_SPARK_MIN_DISTANCE = 0.5;
const EXPLOSION_SPARK_MAX_DISTANCE = 2.25;
const EXPLOSION_SPARK_MIN_SIZE = 1.5;
const EXPLOSION_SPARK_MAX_SIZE = 4;

export function explode(state: GameState, x: number, y: number, r: number, color?: string) {
  createVisualEffect<Explosion>(
    {
      type: VisualEffectType.EXPLOSION,
      duration: visualEffectGlobalConstants.explosion.duration,
      x,
      y,
      r,
      sparks: Array.from({ length: Math.round(r * EXPLOSION_SPARK_COUNT_MULTIPLIER) }, () => ({
        angle: randomAngle(),
        distance: r * between(EXPLOSION_SPARK_MIN_DISTANCE, EXPLOSION_SPARK_MAX_DISTANCE, { floor: false }),
        size: between(EXPLOSION_SPARK_MIN_SIZE, EXPLOSION_SPARK_MAX_SIZE, { floor: false })
      })),
      color
    },
    state
  );
}
