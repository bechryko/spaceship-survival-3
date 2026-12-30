import type { Point, Polygon } from '../models';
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
  flameWidth: number;
  width: number;
}

export type SpaceshipShapeExtra =
  | { type: 'dot'; x: number; y: number; r: number; color: string }
  | { type: 'dome'; x: number; y: number; r: number; kind: DomeKind; floorColor: string; plantColor: string };

type DomeKind = 'canopy' | 'crops' | 'animals' | 'lab' | 'flowers';

// =====================================================================================
// Destroyer
// =====================================================================================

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

// =====================================================================================
// Scientist
// =====================================================================================

const SCIENTIST_SCALE = 1.3;

// =====================================================================================
// Miner
// =====================================================================================

const MINER_SCALE = 1.15;

// =====================================================================================
// Biogenesis
// =====================================================================================

const HULL_LOBES = 5; // one for each dome around the middle
const HULL_RADIUS = 29.8;
const HULL_LOBE_DEPTH = 1.6; // how far the lobes stand out of the round hull
const HULL_CORNERS = 60;
const HITBOX_CORNERS = 24;
const HITBOX_RADIUS = 28.5; // a little inside the hull: the hull is never nearer than 28.2 to the middle
const DOME_RING_DISTANCE = 21.2; // from the middle to the centres of the domes around it
const DOME_RING_RADIUS = 7.4;
const CENTER_DOME_RADIUS = 13.5;

/** The lobes are at the top and then every 72 degrees. This is the direction of lobe `index`, in radians. */
function getLobeAngle(index: number): number {
  return -Math.PI / 2 + (index / HULL_LOBES) * Math.PI * 2;
}

/** A round hull with five gentle lobes, the one in front first. */
function createBiogenesisHull(): Point[] {
  return Array.from({ length: HULL_CORNERS }, (_, i) => {
    const angle = -Math.PI / 2 + (i / HULL_CORNERS) * Math.PI * 2;
    const radius = HULL_RADIUS + HULL_LOBE_DEPTH * Math.cos(HULL_LOBES * (angle + Math.PI / 2));
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
}

/** A circle, with its corners spread evenly all the way round. */
function createRoundHitbox(radius: number): Point[] {
  return Array.from({ length: HITBOX_CORNERS }, (_, i) => {
    const angle = -Math.PI / 2 + (i / HITBOX_CORNERS) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
}

function createBiogenesisRingDome(
  index: number,
  kind: DomeKind,
  floorColor: string,
  plantColor: string
): SpaceshipShapeExtra {
  const angle = getLobeAngle(index);
  return {
    type: 'dome',
    x: Math.cos(angle) * DOME_RING_DISTANCE,
    y: Math.sin(angle) * DOME_RING_DISTANCE,
    r: DOME_RING_RADIUS,
    kind,
    floorColor,
    plantColor
  };
}

function createBiogenesisCenterDome(): SpaceshipShapeExtra {
  return {
    type: 'dome',
    x: 0,
    y: 1,
    r: CENTER_DOME_RADIUS,
    kind: 'canopy',
    floorColor: '#2d6a33',
    plantColor: '#58c06a'
  };
}

const BRIDGE_ANGLE = getLobeAngle(0);
const BIOGENESIS_HULL_UNITS = createBiogenesisHull();

const BIOGENESIS_SCALE = 1.05;

// =====================================================================================
// Craftsmen's ship
// =====================================================================================

const CRAFTSMEN_SCALE = 1.15;

interface CraftsmenWing {
  polygon: Polygon;
  center: Point;
  relativePolygon: Polygon;
  outline: [Point, Point];
  side: -1 | 1;
}

const CRAFTSMEN_FRONT_WING_UNITS: Polygon = [
  [9, -6],
  [21, 0],
  [21, 8],
  [9, 8]
];
const CRAFTSMEN_REAR_WING_UNITS: Polygon = [
  [9, 12],
  [25, 15],
  [25, 24],
  [9, 20]
];

function createCraftsmenWing(units: Polygon, side: -1 | 1): CraftsmenWing {
  const polygon = scaleUp(
    units.map(([x, y]): Point => [x * side, y]),
    CRAFTSMEN_SCALE
  );
  const center: Point = [
    polygon.reduce((sum, [x]) => sum + x, 0) / polygon.length,
    polygon.reduce((sum, [, y]) => sum + y, 0) / polygon.length
  ];

  return {
    polygon,
    center,
    relativePolygon: polygon.map(([x, y]) => [x - center[0], y - center[1]]),
    outline: [polygon[1], polygon[2]],
    side
  };
}

/**
 * The wings, in the order they are ejected in. A ship with `n` wings has the last `n` of these, so the wing that is
 * ejected next is always the first one it still has, and the one that comes back first is the last one it lost.
 */
export const CRAFTSMEN_WING_SLOTS: readonly CraftsmenWing[] = [
  createCraftsmenWing(CRAFTSMEN_FRONT_WING_UNITS, -1),
  createCraftsmenWing(CRAFTSMEN_FRONT_WING_UNITS, 1),
  createCraftsmenWing(CRAFTSMEN_REAR_WING_UNITS, -1),
  createCraftsmenWing(CRAFTSMEN_REAR_WING_UNITS, 1)
];

const CRAFTSMEN_PANEL_INSET = 0.55;

function hasCraftsmenWing(slot: number, wingCount: number): boolean {
  return slot >= CRAFTSMEN_WING_SLOTS.length - wingCount;
}

function createCraftsmenSide(side: -1 | 1, wingCount: number): Point[] {
  const frontSlot = side === -1 ? 0 : 1;
  const rearSlot = side === -1 ? 2 : 3;
  const points: Point[] = [
    [6 * side * CRAFTSMEN_SCALE, -16 * CRAFTSMEN_SCALE],
    [9 * side * CRAFTSMEN_SCALE, -6 * CRAFTSMEN_SCALE]
  ];

  if (hasCraftsmenWing(frontSlot, wingCount)) {
    points.push(...CRAFTSMEN_WING_SLOTS[frontSlot].outline);
  }
  points.push([9 * side * CRAFTSMEN_SCALE, 8 * CRAFTSMEN_SCALE], [9 * side * CRAFTSMEN_SCALE, 12 * CRAFTSMEN_SCALE]);
  if (hasCraftsmenWing(rearSlot, wingCount)) {
    points.push(...CRAFTSMEN_WING_SLOTS[rearSlot].outline);
  }
  points.push([9 * side * CRAFTSMEN_SCALE, 20 * CRAFTSMEN_SCALE]);

  return points;
}

function createCraftsmenShape(wingCount: number): SpaceshipShape {
  const hull: Point[] = [
    [0, -28 * CRAFTSMEN_SCALE], // nose
    ...createCraftsmenSide(1, wingCount),
    [6 * CRAFTSMEN_SCALE, 25 * CRAFTSMEN_SCALE], // right engine
    [-6 * CRAFTSMEN_SCALE, 25 * CRAFTSMEN_SCALE], // left engine
    ...createCraftsmenSide(-1, wingCount).reverse()
  ];

  const wings = CRAFTSMEN_WING_SLOTS.filter((_, slot) => hasCraftsmenWing(slot, wingCount));
  const wingPanels = wings.map(wing =>
    wing.polygon.map<Point>(([x, y]) => [
      wing.center[0] + (x - wing.center[0]) * CRAFTSMEN_PANEL_INSET,
      wing.center[1] + (y - wing.center[1]) * CRAFTSMEN_PANEL_INSET
    ])
  );

  return {
    hull,
    hitbox: hull,
    engines: scaleUp(
      [
        [-4.5, 25],
        [4.5, 25]
      ],
      CRAFTSMEN_SCALE
    ),
    cockpit: { cx: 0, cy: -10 * CRAFTSMEN_SCALE, rx: 3.6 * CRAFTSMEN_SCALE, ry: 7 * CRAFTSMEN_SCALE },
    spine: scaleUp(
      [
        [0, -22],
        [0, 19]
      ],
      CRAFTSMEN_SCALE
    ),
    panels: [
      scaleUp(
        [
          [-4, -1],
          [4, -1],
          [5, 17],
          [-5, 17]
        ],
        CRAFTSMEN_SCALE
      ),
      ...wingPanels
    ],
    lights: wings.map<Point>(wing => [
      wing.outline[0][0] - wing.side * 3,
      (wing.outline[0][1] + wing.outline[1][1]) / 2
    ]),
    flameWidth: 4.2 * CRAFTSMEN_SCALE,
    width: Math.max(...hull.map(([x]) => Math.abs(x)))
  };
}

const craftsmenShapes = Array.from({ length: CRAFTSMEN_WING_SLOTS.length + 1 }, (_, wingCount) =>
  createCraftsmenShape(wingCount)
);

export function getCraftsmenShape(wingCount: number): SpaceshipShape {
  return craftsmenShapes[wingCount];
}

// =====================================================================================
// Cruiser
// =====================================================================================

const CRUISER_SCALE = 0.85;

// =====================================================================================
// Shape map
// =====================================================================================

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
    flameWidth: 9 * DESTROYER_SCALE,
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
    flameWidth: 7 * SCIENTIST_SCALE,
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
    flameWidth: 10 * MINER_SCALE,
    width: 32 * MINER_SCALE
  },
  [AbilityClass.BIOGENESIS]: {
    hull: scaleUp(BIOGENESIS_HULL_UNITS, BIOGENESIS_SCALE),
    hitbox: scaleUp(createRoundHitbox(HITBOX_RADIUS), BIOGENESIS_SCALE),
    engines: scaleUp(
      [
        [-10.5, 27.5],
        [10.5, 27.5]
      ],
      BIOGENESIS_SCALE
    ),
    cockpit: {
      cx: Math.cos(BRIDGE_ANGLE) * DOME_RING_DISTANCE * BIOGENESIS_SCALE,
      cy: Math.sin(BRIDGE_ANGLE) * DOME_RING_DISTANCE * BIOGENESIS_SCALE,
      rx: 5.2 * BIOGENESIS_SCALE,
      ry: 4.2 * BIOGENESIS_SCALE
    },
    lights: scaleUp(
      [1, 2, 3, 4, 5].map(i => {
        // In the dips between the lobes
        const angle = getLobeAngle(0) + ((i - 0.5) / HULL_LOBES) * Math.PI * 2;
        return [Math.cos(angle) * 29, Math.sin(angle) * 29] as Point;
      }),
      BIOGENESIS_SCALE
    ),
    extras: scaleUpExtras(
      [
        createBiogenesisCenterDome(),
        createBiogenesisRingDome(1, 'crops', '#8a6a2a', '#e2c14a'),
        createBiogenesisRingDome(2, 'animals', '#4f9a4f', '#f1ead8'),
        createBiogenesisRingDome(3, 'lab', '#23415a', '#b677ff'),
        createBiogenesisRingDome(4, 'flowers', '#3f8f4a', '#ff8fb8')
      ],
      BIOGENESIS_SCALE
    ),
    flameWidth: 8 * BIOGENESIS_SCALE,
    width: Math.max(...BIOGENESIS_HULL_UNITS.map(([x]) => x)) * BIOGENESIS_SCALE
  },
  [AbilityClass.CRAFTSMEN]: getCraftsmenShape(CRAFTSMEN_WING_SLOTS.length),
  [AbilityClass.CRUISER]: {
    hull: scaleUp(
      [
        [0, -26], // nose
        [7, -16],
        [11, -6],
        [17, 0], // right shoulder armor
        [17, 12],
        [12, 20],
        [7, 18],
        [6, 24], // right engine
        [-6, 24], // left engine
        [-7, 18],
        [-12, 20],
        [-17, 12],
        [-17, 0], // left shoulder armor
        [-11, -6],
        [-7, -16]
      ],
      CRUISER_SCALE
    ),
    hitbox: scaleUp(
      [
        [0, -24.5],
        [6.5, -15],
        [10, -5.5],
        [16, 0],
        [16, 11.5],
        [11.5, 19],
        [6.5, 17],
        [5.5, 22.5],
        [-5.5, 22.5],
        [-6.5, 17],
        [-11.5, 19],
        [-16, 11.5],
        [-16, 0],
        [-10, -5.5],
        [-6.5, -15]
      ],
      CRUISER_SCALE
    ),
    engines: scaleUp(
      [
        [-3.5, 24],
        [3.5, 24]
      ],
      CRUISER_SCALE
    ),
    cockpit: { cx: 0, cy: -8 * CRUISER_SCALE, rx: 3 * CRUISER_SCALE, ry: 5.5 * CRUISER_SCALE },
    spine: scaleUp(
      [
        [0, -20],
        [0, 18]
      ],
      CRUISER_SCALE
    ),
    panels: [
      scaleUp(
        [
          [8, -4],
          [15, 0],
          [15, 11],
          [9, 14]
        ],
        CRUISER_SCALE
      ),
      scaleUp(
        [
          [-8, -4],
          [-15, 0],
          [-15, 11],
          [-9, 14]
        ],
        CRUISER_SCALE
      )
    ],
    lights: scaleUp(
      [
        [13, 5],
        [-13, 5]
      ],
      CRUISER_SCALE
    ),
    flameWidth: 4 * CRUISER_SCALE,
    width: 17 * CRUISER_SCALE
  }
};

function scaleUpExtras(extras: SpaceshipShapeExtra[], scale: number): SpaceshipShapeExtra[] {
  return extras.map(extra => {
    switch (extra.type) {
      case 'dot':
      case 'dome':
        return {
          ...extra,
          x: extra.x * scale,
          y: extra.y * scale,
          r: extra.r * scale
        };
    }
  });
}
