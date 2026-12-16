import {
  Asteroid,
  AsteroidData,
  asteroidGlobalConstants,
  AsteroidType,
  destroyAsteroid,
  getAsteroidPolygon,
  pushAsteroid
} from 'spaceship-survival-3/Game/asteroids';
import { GameState } from 'spaceship-survival-3/Game/core';
import { Point, Polygon } from 'spaceship-survival-3/Game/models';
import { between, getSignedArea, rotateAndScalePolygon, subtractPolygon } from 'spaceship-survival-3/Game/utils';
import { hasIronImmunity, initAsteroidActivity } from './level-2';

// =====================================================================================
// Constants
// =====================================================================================

const CUT_MIN_PIECE_RADIUS = 10;
const CUT_MIN_PIECE_AREA = 200;

const CUT_ASTEROID_MIN_SPEED = 20;
const CUT_ASTEROID_MAX_SPEED = 45;

/** The bite is a rough circle with this many corners... */
const CARVE_BLOB_VERTICES = 8;
/** ...and each corner is this fraction of the radius nearer or farther than it should be, at random. */
const CARVE_ROUGHNESS = 0.3;
/** Corners of the new outline closer together than this are joined, so the outline doesn't fill up with tiny edges. */
const CARVE_MIN_VERTEX_SPACING = 4;
/** The most times a bite is tried again with a different rough shape, when the outlines are too awkward for the first. */
const CARVE_MAX_ATTEMPTS = 6;
/** A lump cut off by a bite is kept as a piece if it has at least this much area. */
const CARVE_MIN_LUMP_AREA = 200;

const CARVED_ASTEROID_MIN_SPEED = 20;
const CARVED_ASTEROID_MAX_SPEED = 45;

// =====================================================================================
// Cutting
// =====================================================================================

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

  if (asteroid.sizeLevel >= 3 && !hasIronImmunity(asteroid)) {
    destroyAsteroid(asteroid, state, destroyExplosionMultiplier);
    return { destroyed: true, pieces: [] };
  }

  const { across } = getCutDirections(line);
  const pieces: Asteroid[] = [];
  for (const [side, pushDirection] of [
    [positive, across],
    [negative, [-across[0], -across[1]] as Point]
  ] as const) {
    const piece = createAsteroidPiece(asteroid, side);
    if (piece) {
      pieces.push(piece);
      state.asteroids.push(piece);

      pushAsteroid(
        piece,
        state,
        between(CUT_ASTEROID_MIN_SPEED, CUT_ASTEROID_MAX_SPEED, { floor: false }),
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
export function createAsteroidPiece(parent: Asteroid, worldPolygon: readonly Point[]): Asteroid | null {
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

  const data: AsteroidData = JSON.parse(JSON.stringify(parent.data));
  delete data.christmasLights;
  if (data.iceShardBreakOffTimer) {
    data.iceShardBreakOffTimer = between(
      asteroidGlobalConstants.iceAsteroid.minBreakOffTime,
      asteroidGlobalConstants.iceAsteroid.maxBreakOffTime,
      { floor: false }
    );
  }
  if (data.activity) {
    data.activity = initAsteroidActivity();
  }
  if (data.opalState?.veins) {
    data.opalState.veins = data.opalState.veins.map(vein => ({
      ...vein,
      x1: vein.x1 + dx,
      y1: vein.y1 + dy,
      x2: vein.x2 + dx,
      y2: vein.y2 + dy
    }));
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

// =====================================================================================
// Carving
// =====================================================================================

interface CarveResult {
  /** Lumps the bite cut off the asteroid, which are asteroids of their own now (already added to the game). */
  pieces: Asteroid[];
  didDrill?: boolean;
}

/**
 * Takes a rough bite out of the asteroid's outline, centred on (x, y) and about `radius` big. The outline of the
 * asteroid is changed (and its craters that were in the bite removed). If the bite leaves the asteroid in several
 * lumps, the biggest stays the asteroid and the others become pieces, one level higher. If nothing of the asteroid
 * is left, it is destroyed. A bite that isn't touching the outline does nothing, as a polygon can't have a hole.
 */
export function carveAsteroid(
  asteroid: Asteroid,
  x: number,
  y: number,
  radius: number,
  state: GameState,
  destroyExplosionMultiplier: number = 1
): CarveResult {
  const outline = getAsteroidPolygon(asteroid);

  let parts: Point[][] | null = null;
  for (let attempt = 0; attempt < CARVE_MAX_ATTEMPTS && !parts; attempt++) {
    parts = subtractPolygon(outline, createRoughBlob(x, y, radius));
  }

  if (!parts) {
    return { pieces: [] };
  }

  // The bite didn't touch the outline, so there is nothing to change
  if (parts.length === 1 && parts[0] === outline) {
    return { pieces: [] };
  }

  if (parts.length === 0) {
    destroyAsteroid(asteroid, state, destroyExplosionMultiplier);
    return { pieces: [], didDrill: true };
  }

  const lumps = parts
    .map(part => removeCloseCorners(part))
    .filter(part => part.length >= 3)
    .sort((a, b) => Math.abs(getSignedArea(b)) - Math.abs(getSignedArea(a)));
  if (lumps.length === 0) {
    destroyAsteroid(asteroid, state, destroyExplosionMultiplier);
    return { pieces: [], didDrill: true };
  }

  const pieces: Asteroid[] = [];
  for (const lump of lumps.slice(1)) {
    if (Math.abs(getSignedArea(lump)) < CARVE_MIN_LUMP_AREA) {
      continue;
    }

    const piece = createAsteroidPiece(asteroid, lump);
    if (piece) {
      asteroid.sizeLevel++;
      delete asteroid.data.christmasLights;

      pieces.push(piece);
      state.asteroids.push(piece);

      pushAsteroid(
        piece,
        state,
        between(CARVED_ASTEROID_MIN_SPEED, CARVED_ASTEROID_MAX_SPEED, { floor: false }),
        Math.atan2(piece.y - asteroid.y, piece.x - asteroid.x)
      );
    }
  }

  setOutline(asteroid, lumps[0]);

  return { pieces, didDrill: true };
}

/** A rough circle: corners all the way round, each a little nearer or farther than the radius. */
function createRoughBlob(x: number, y: number, radius: number): Point[] {
  const turn = between(0, Math.PI * 2, { floor: false });

  return Array.from({ length: CARVE_BLOB_VERTICES }, (_, i) => {
    const angle = turn + (i / CARVE_BLOB_VERTICES) * Math.PI * 2;
    const reach = radius * (1 + between(-CARVE_ROUGHNESS, CARVE_ROUGHNESS, { floor: false }));
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach] as Point;
  });
}

/** An outline without the corners that are almost on top of the one before. */
function removeCloseCorners(points: readonly Point[]): Point[] {
  const kept: Point[] = [];

  for (const point of points) {
    const last = kept[kept.length - 1];
    if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) >= CARVE_MIN_VERTEX_SPACING) {
      kept.push(point);
    }
  }

  while (
    kept.length > 3 &&
    Math.hypot(kept[0][0] - kept[kept.length - 1][0], kept[0][1] - kept[kept.length - 1][1]) < CARVE_MIN_VERTEX_SPACING
  ) {
    kept.pop();
  }

  return kept;
}

/** Gives the asteroid the outline `worldPolygon` (in game coordinates), and drops the craters that are no longer on rock. */
function setOutline(asteroid: Asteroid, worldPolygon: readonly Point[]): void {
  const cos = Math.cos(-asteroid.hitbox.angle);
  const sin = Math.sin(-asteroid.hitbox.angle);

  asteroid.hitbox.shape = worldPolygon.map(([x, y]) => {
    const dx = (x - asteroid.x) / asteroid.r;
    const dy = (y - asteroid.y) / asteroid.r;
    return [dx * cos - dy * sin, dx * sin + dy * cos] as Point;
  });
  asteroid.hitbox.rotatedScaledShape = rotateAndScalePolygon(asteroid.hitbox.shape, asteroid.hitbox.angle, asteroid.r);
}
