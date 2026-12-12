import {
  Asteroid,
  asteroidGlobalConstants,
  AsteroidType,
  destroyAsteroid,
  getAsteroidPolygon,
  pushAsteroid
} from 'spaceship-survival-3/Game/asteroids';
import { initAsteroidActivity } from 'spaceship-survival-3/Game/asteroids/level-2';
import { GameState } from 'spaceship-survival-3/Game/core';
import { Point, Polygon } from 'spaceship-survival-3/Game/models';
import { between } from 'spaceship-survival-3/Game/utils';

const CUT_MIN_PIECE_RADIUS = 10;
const CUT_MIN_PIECE_AREA = 200;

const CUT_ASTEROID_MIN_SPEED = 20;
const CUT_ASTEROID_MAX_SPEED = 45;

interface CutResult {
  destroyed: boolean;
  pieces: Asteroid[];
}

/**
 * Cuts the asteroid along a straight line, which has to run through it. It is replaced by two new asteroids, the
 * outline on each side of the line, one level higher and flying apart, away from the line. An asteroid that was
 * already at the highest level is destroyed instead, with an explosion.
 * Returns null if the line misses the outline.
 */
export function cutAsteroid(
  asteroid: Asteroid,
  line: CutLine,
  state: GameState,
  destroyExplosionMultiplier: number
): CutResult | null {
  if (!asteroid.active) {
    return null;
  }
  if (asteroid.type === AsteroidType.CHRISTMAS_SNOWBALL) {
    destroyAsteroid(asteroid, state, destroyExplosionMultiplier);
    return { destroyed: true, pieces: [] };
  }

  const outline = getAsteroidPolygon(asteroid);
  const positive = clipPolygonByLine(outline, line, true);
  const negative = clipPolygonByLine(outline, line, false);
  if (positive.length < 3 || negative.length < 3) {
    return null; // the line doesn't pass through the asteroid
  }

  if (asteroid.sizeLevel >= 3 && asteroid.type !== AsteroidType.IRON) {
    destroyAsteroid(asteroid, state, destroyExplosionMultiplier);
    return { destroyed: true, pieces: [] };
  }

  const { across } = getCutDirections(line);
  const pieces: Asteroid[] = [];
  for (const [side, pushDirection] of [
    [positive, across],
    [negative, [-across[0], -across[1]] as Point]
  ] as const) {
    const piece = createPiece(asteroid, side);
    if (piece) {
      pieces.push(piece);
      state.asteroids.push(piece);

      pushAsteroid(
        piece,
        state,
        between(CUT_ASTEROID_MIN_SPEED, CUT_ASTEROID_MAX_SPEED),
        Math.atan2(pushDirection[1], pushDirection[0])
      );
    }
  }

  asteroid.active = false;
  return { destroyed: false, pieces };
}

/** A straight cut: the line through (x, y) that runs in the direction `angle`, where 0 is straight up, negative leans left and positive leans right. */
interface CutLine {
  x: number;
  y: number;
  angle: number;
}

/**
 * Which way along the line points, and which way is perpendicular to it, toward the "positive" side. For a cut that goes
 * straight up, the positive side is the right.
 */
function getCutDirections(line: CutLine): { along: Point; across: Point } {
  const along: Point = [Math.sin(line.angle), -Math.cos(line.angle)];
  return { along, across: [-along[1], along[0]] };
}

/**
 * The part of a polygon on one side of a straight line (Sutherland-Hodgman clipping). It follows the outline and,
 * where the outline crosses the line, continues along the line.
 */
function clipPolygonByLine(points: readonly Point[], line: CutLine, keepPositive: boolean): Point[] {
  const { along } = getCutDirections(line);

  // How far a point is from the line, positive on one side and negative on the other
  function getSide(point: Point): number {
    return along[0] * (point[1] - line.y) - along[1] * (point[0] - line.x);
  }

  const result: Point[] = [];

  for (let i = 0; i < points.length; i++) {
    const current = points[i];
    const previous = points[(i + points.length - 1) % points.length];
    const currentSide = getSide(current);
    const previousSide = getSide(previous);
    const currentKept = keepPositive ? currentSide >= 0 : currentSide <= 0;
    const previousKept = keepPositive ? previousSide >= 0 : previousSide <= 0;

    if (currentKept !== previousKept) {
      const t = previousSide / (previousSide - currentSide);
      result.push([previous[0] + t * (current[0] - previous[0]), previous[1] + t * (current[1] - previous[1])]);
    }

    if (currentKept) {
      result.push(current);
    }
  }

  return result;
}

function getArea(points: readonly Point[]): number {
  let doubled = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    doubled += x1 * y2 - x2 * y1;
  }

  return Math.abs(doubled) / 2;
}

/** The centre of mass of a polygon. For one with no area it is the average of its corners. */
function getCentroid(points: readonly Point[]): Point {
  let area = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    const cross = x1 * y2 - x2 * y1;
    area += cross;
    cx += (x1 + x2) * cross;
    cy += (y1 + y2) * cross;
  }

  if (Math.abs(area) < 1e-6) {
    return [
      points.reduce((sum, p) => sum + p[0], 0) / points.length,
      points.reduce((sum, p) => sum + p[1], 0) / points.length
    ];
  }

  return [cx / (3 * area), cy / (3 * area)];
}

/**
 * A new asteroid with the outline `worldPolygon` (in game coordinates), turning the same way as its parent. Its
 * centre is the middle of the polygon, and its radius is how far the outline reaches from there. It is pushed
 * away from the cut, in `pushDirection`, by a random speed.
 * Returns null if the piece is too small.
 */
function createPiece(parent: Asteroid, worldPolygon: readonly Point[]): Asteroid | null {
  if (worldPolygon.length < 3 || getArea(worldPolygon) < CUT_MIN_PIECE_AREA) {
    return null;
  }

  const [cx, cy] = getCentroid(worldPolygon);
  const [dx, dy] = [parent.x - cx, parent.y - cy];
  const r = Math.max(...worldPolygon.map(([x, y]) => Math.hypot(x - cx, y - cy)));
  if (r < CUT_MIN_PIECE_RADIUS) {
    return null;
  }

  // Back into the asteroid's own space: relative to the centre, turned back by the angle, and as a fraction of r
  const cos = Math.cos(-parent.hitbox.angle);
  const sin = Math.sin(-parent.hitbox.angle);
  const rotatedScaledShape: Polygon = worldPolygon.map(([x, y]) => [x - cx, y - cy]);
  const shape: Polygon = rotatedScaledShape.map(
    ([x, y]) => [(x / r) * cos - (y / r) * sin, (x / r) * sin + (y / r) * cos] as const
  );

  const data = { ...parent.data };
  delete data.christmasLights;
  if (data.activity) {
    data.activity = initAsteroidActivity();
  }
  if (data.iceShardBreakOffTimer) {
    data.iceShardBreakOffTimer = between(
      asteroidGlobalConstants.iceAsteroid.minBreakOffTime,
      asteroidGlobalConstants.iceAsteroid.maxBreakOffTime,
      { floor: false }
    );
  }

  const piece: Asteroid = {
    ...parent,
    x: cx,
    y: cy,
    r,
    hitbox: {
      angle: 0,
      shape,
      rotatedScaledShape
    },
    craters: parent.craters.map(({ x, y, r }) => ({ x: x + dx, y: y + dy, r })),
    sizeLevel: parent.sizeLevel + 1,
    active: true,
    data
  };

  return piece;
}
