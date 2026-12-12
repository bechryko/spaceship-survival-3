import type { Polygon } from '../models';
import { AbilityClass } from './abilities';
import { spaceshipGlobalConstants } from './spaceship-global-constants';

function scaleUp(polygon: Polygon, scale: number): Polygon {
  return polygon.map(([x, y]) => [x * scale, y * scale]);
}

/**
 * Everything that makes up a spaceship's look and hitbox, in unit coordinates centred on the ship with
 * the nose pointing up. The selection menu draws icons from this, and the game scales it up (see analyst.ts).
 */
export interface SpaceshipShape {
  /** The outline that is drawn. */
  hull: Polygon;
  /** The outline asteroids collide with. It can differ from the hull, e.g. be a little more forgiving. */
  hitbox: Polygon;
  /** Where the exhaust flames come out. */
  engines: Polygon;
  cockpit: { cx: number; cy: number; rx: number; ry: number };
  /** A centre line down the hull. */
  spine?: Polygon;
  /** Darker panels drawn on top of the hull. */
  panels?: readonly Polygon[];
  /** Small glowing lights. */
  lights?: Polygon;
  extras?: SpaceshipShapeExtra[];
  width: number;
}

export type SpaceshipShapeExtra = {
  type: 'dot';
  x: number;
  y: number;
  r: number;
  color: string;
};

const DESTROYER_SCALE = 1.1;
// Ship outline, centred on (0, 0) with the nose pointing up.
const DESTROYER_HULL: Polygon = scaleUp(
  [
    [0, -26], // nose
    [6, -12],
    [8, 2],
    [22, 14], // right wing
    [22, 22],
    [9, 16],
    [6, 24], // right engine
    [-6, 24], // left engine
    [-9, 16],
    [-22, 22], // left wing
    [-22, 14],
    [-8, 2],
    [-6, -12]
  ],
  DESTROYER_SCALE
);

const SCIENTIST_SCALE = 1.3;

const MINER_SCALE = 1.15;

export const spaceshipAbilityClassShipShapeMap: Record<AbilityClass, SpaceshipShape> = {
  [AbilityClass.DESTROYER]: {
    hull: DESTROYER_HULL,
    hitbox: DESTROYER_HULL,
    engines: scaleUp([[0, 24]], DESTROYER_SCALE),
    cockpit: { cx: 0, cy: -6 * DESTROYER_SCALE, rx: 3.5 * DESTROYER_SCALE, ry: 7 * DESTROYER_SCALE },
    spine: scaleUp(
      [
        [0, -22],
        [0, 20]
      ],
      DESTROYER_SCALE
    ),
    width: 22 * DESTROYER_SCALE
  },
  [AbilityClass.SCIENTIST]: {
    hull: scaleUp(
      [
        [0, -24], // nose
        [7, -14],
        [10, -6],
        [20, -8], // right pod
        [24, -2],
        [24, 12],
        [18, 16],
        [10, 12],
        [8, 22], // right engine
        [-8, 22], // left engine
        [-10, 12],
        [-18, 16],
        [-24, 12], // left pod
        [-24, -2],
        [-20, -8],
        [-10, -6],
        [-7, -14]
      ],
      SCIENTIST_SCALE
    ),
    hitbox: scaleUp(
      [
        [0, -22.5],
        [6, -13.5],
        [9.5, -5],
        [19.5, -7],
        [23, -1.5],
        [23, 11.5],
        [18, 15],
        [9.5, 10.5],
        [7.5, 21],
        [-7.5, 21],
        [-9.5, 10.5],
        [-18, 15],
        [-23, 11.5],
        [-23, -1.5],
        [-19.5, -7],
        [-9.5, -5],
        [-6, -13.5]
      ],
      SCIENTIST_SCALE
    ),
    engines: scaleUp([[0, 22]], SCIENTIST_SCALE),
    cockpit: { cx: 0, cy: -8 * SCIENTIST_SCALE, rx: 4.5 * SCIENTIST_SCALE, ry: 6 * SCIENTIST_SCALE },
    spine: scaleUp(
      [
        [0, -19],
        [0, 17]
      ],
      SCIENTIST_SCALE
    ),
    panels: [
      scaleUp(
        [
          [12, -5],
          [22, -3],
          [22, 11],
          [12, 10]
        ],
        SCIENTIST_SCALE
      ),
      scaleUp(
        [
          [-12, -5],
          [-22, -3],
          [-22, 11],
          [-12, 10]
        ],
        SCIENTIST_SCALE
      )
    ],
    lights: scaleUp(
      [
        [21, 2],
        [-21, 2]
      ],
      SCIENTIST_SCALE
    ),
    width: 24 * SCIENTIST_SCALE
  },
  [AbilityClass.MINER]: {
    hull: scaleUp(
      [
        [-9, -32], // nose, left
        [9, -32], // nose, right
        [11, -28],
        [18, -26], // right emitter pod
        [22, -26],
        [24, -20],
        [24, -10],
        [30, -4], // right shoulder
        [32, 10],
        [28, 18],
        [24, 28], // right engine block
        [12, 30],
        [-12, 30],
        [-24, 28], // left engine block
        [-28, 18],
        [-32, 10],
        [-30, -4], // left shoulder
        [-24, -10],
        [-24, -20],
        [-22, -26], // left emitter pod
        [-18, -26],
        [-11, -28]
      ],
      MINER_SCALE
    ),
    // The hull pulled in by about 1.5 units all the way round, so grazing the pods or the shoulders isn't punished
    hitbox: scaleUp(
      [
        [-8, -30.5],
        [8, -30.5],
        [10, -26.5],
        [18, -24.5],
        [21, -24.5],
        [22.5, -20],
        [22.5, -9.5],
        [28.5, -3.5],
        [30.5, 9.5],
        [26.5, 17.5],
        [23, 26.5],
        [12, 28.5],
        [-12, 28.5],
        [-23, 26.5],
        [-26.5, 17.5],
        [-30.5, 9.5],
        [-28.5, -3.5],
        [-22.5, -9.5],
        [-22.5, -20],
        [-21, -24.5],
        [-18, -24.5],
        [-10, -26.5]
      ],
      MINER_SCALE
    ),
    engines: scaleUp(
      [
        [-15, 28],
        [0, 30],
        [15, 28]
      ],
      MINER_SCALE
    ),
    cockpit: { cx: 0, cy: -11 * MINER_SCALE, rx: 6 * MINER_SCALE, ry: 4.5 * MINER_SCALE },
    spine: scaleUp(
      [
        [0, -20],
        [0, 6]
      ],
      MINER_SCALE
    ),
    panels: [
      // The cargo container on the back
      scaleUp(
        [
          [-16, 7],
          [16, 7],
          [16, 25],
          [-16, 25]
        ],
        MINER_SCALE
      ),
      // Armour plates on the shoulders
      scaleUp(
        [
          [-30, -2],
          [-24, -8],
          [-24, 8],
          [-30, 8]
        ],
        MINER_SCALE
      ),
      scaleUp(
        [
          [30, -2],
          [24, -8],
          [24, 8],
          [30, 8]
        ],
        MINER_SCALE
      )
    ],
    lights: scaleUp(
      [
        [-27, 3],
        [27, 3],
        [-14, -11],
        [14, -11]
      ],
      MINER_SCALE
    ),
    extras: scaleUpExtras(
      [
        {
          type: 'dot',
          x: -15,
          y: -26,
          r: spaceshipGlobalConstants.particleBeamEmitter.r,
          color: spaceshipGlobalConstants.particleBeamEmitter.color
        },
        {
          type: 'dot',
          x: 0,
          y: -31.5,
          r: spaceshipGlobalConstants.particleBeamEmitter.r,
          color: spaceshipGlobalConstants.particleBeamEmitter.color
        },
        {
          type: 'dot',
          x: 15,
          y: -26,
          r: spaceshipGlobalConstants.particleBeamEmitter.r,
          color: spaceshipGlobalConstants.particleBeamEmitter.color
        }
      ],
      MINER_SCALE
    ),
    width: 32 * MINER_SCALE
  }
};

function scaleUpExtras(extras: SpaceshipShapeExtra[], scale: number): SpaceshipShapeExtra[] {
  return extras.map(extra => {
    switch (extra.type) {
      case 'dot':
        return {
          ...extra,
          x: extra.x * scale,
          y: extra.y * scale,
          r: extra.r * scale
        };
    }
  });
}
