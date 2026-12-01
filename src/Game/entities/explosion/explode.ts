import type { GameState } from 'spaceship-survival-3/Game/core';
import { between, randomAngle } from 'spaceship-survival-3/Game/utils';
import { EntityType } from '../entity-type';
import { spawnEntity } from '../spawn-entity';
import type { Explosion } from './explosion-entity';

const EXPLOSION_SPARK_COUNT_MULTIPLIER = 0.25;
const EXPLOSION_SPARK_MIN_DISTANCE = 0.5;
const EXPLOSION_SPARK_MAX_DISTANCE = 2.25;
const EXPLOSION_SPARK_MIN_SIZE = 1.5;
const EXPLOSION_SPARK_MAX_SIZE = 4;

export function explode(state: GameState, x: number, y: number, r: number, color?: string) {
  spawnEntity<Explosion>(
    {
      type: EntityType.EXPLOSION,
      x,
      y,
      r,
      age: 0,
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
