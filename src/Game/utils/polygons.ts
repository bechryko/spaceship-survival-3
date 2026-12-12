import { asteroidGlobalConstants } from '../asteroids';
import type { Point, Polygon } from '../models';

export function rotateAndScalePolygon(shape: Polygon, angle: number, scale: number): Polygon {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return shape.map<Point>(([x, y]) => [(x * cos - y * sin) * scale, (x * sin + y * cos) * scale]);
}

/** Ray-cast test: is (px, py) inside the polygon? Works for concave shapes. */
export function isPointInPolygon(px: number, py: number, polygon: Polygon): boolean {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }

  return inside;
}

/** Which side of the line a->b the point c lies on (sign of the cross product). */
function orientation(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
}

/** Do segments a-b and c-d properly cross each other? */
function segmentsIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number
): boolean {
  return (
    orientation(ax, ay, bx, by, cx, cy) !== orientation(ax, ay, bx, by, dx, dy) &&
    orientation(cx, cy, dx, dy, ax, ay) !== orientation(cx, cy, dx, dy, bx, by)
  );
}

/**
 * True if the two polygons overlap. Both must be in the same coordinate space.
 *
 * 1. If any edge of A crosses any edge of B, they overlap.
 * 2. Otherwise they either don't touch at all, or one is completely inside the
 *    other. Testing one vertex of each against the other polygon tells those apart.
 */
export function polygonsCollide(a: Polygon, b: Polygon): boolean {
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
    const [ax, ay] = a[j];
    const [bx, by] = a[i];

    for (let k = 0, l = b.length - 1; k < b.length; l = k++) {
      const [cx, cy] = b[l];
      const [dx, dy] = b[k];
      if (segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy)) {
        return true;
      }
    }
  }

  return isPointInPolygon(a[0][0], a[0][1], b) || isPointInPolygon(b[0][0], b[0][1], a);
}

/** Distance from the origin to the farthest vertex: a bounding-circle radius for quick rejection. */
export function boundingRadius(points: Polygon): number {
  return Math.max(...points.map(([x, y]) => Math.hypot(x, y)));
}

/** Creates a regular polygon shape, with default radius of 1 and vertexCount close to a circle. */
export function getRegularPolygon(
  vertexCount: number = asteroidGlobalConstants.circleAsteroidVertexCount,
  radius = 1
): Polygon {
  const averageRotation = (Math.PI * 2) / vertexCount;

  const points: Point[] = [];

  for (let i = 0; i < vertexCount; i++) {
    const angle = averageRotation * i;
    points.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
  }

  return points;
}

/**
 * How far along the straight path from `from` to `to` (0 at `from`, 1 at `to`) it first touches the polygon, or null
 * if it never does. It is 0 if the path starts inside. The whole path is tested, so a fast beam can't jump over an asteroid.
 */
export function getEntryFraction(polygon: readonly Point[], from: Point, to: Point): number | null {
  if (isPointInPolygon(from[0], from[1], polygon)) {
    return 0;
  }

  const pathX = to[0] - from[0];
  const pathY = to[1] - from[1];
  let nearest: number | null = null;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[j];
    const edgeX = polygon[i][0] - ax;
    const edgeY = polygon[i][1] - ay;
    const denominator = pathX * edgeY - pathY * edgeX;
    if (Math.abs(denominator) < 1e-9) continue;

    const toEdgeX = ax - from[0];
    const toEdgeY = ay - from[1];
    const along = (toEdgeX * edgeY - toEdgeY * edgeX) / denominator; // along the path
    const across = (toEdgeX * pathY - toEdgeY * pathX) / denominator; // along the edge
    if (along >= 0 && along <= 1 && across >= 0 && across <= 1) {
      nearest = nearest === null ? along : Math.min(nearest, along);
    }
  }

  return nearest;
}

/** The distance from a point to a straight path, to quickly leave out asteroids that are far from it. */
export function getDistanceToPath(x: number, y: number, from: Point, to: Point): number {
  const pathX = to[0] - from[0];
  const pathY = to[1] - from[1];
  const lengthSquared = pathX * pathX + pathY * pathY;
  const t =
    lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((x - from[0]) * pathX + (y - from[1]) * pathY) / lengthSquared));

  return Math.hypot(from[0] + pathX * t - x, from[1] + pathY * t - y);
}

export function getSignedArea(points: readonly Point[]): number {
  let doubled = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    doubled += x1 * y2 - x2 * y1;
  }

  return doubled / 2;
}

function getDistanceToEdges(point: Point, polygon: readonly Point[]): number {
  let nearest = Infinity;

  for (let i = 0; i < polygon.length; i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[(i + 1) % polygon.length];
    const edgeX = bx - ax;
    const edgeY = by - ay;
    const lengthSquared = edgeX * edgeX + edgeY * edgeY;
    const t =
      lengthSquared === 0
        ? 0
        : Math.max(0, Math.min(1, ((point[0] - ax) * edgeX + (point[1] - ay) * edgeY) / lengthSquared));
    nearest = Math.min(nearest, Math.hypot(ax + edgeX * t - point[0], ay + edgeY * t - point[1]));
  }

  return nearest;
}

/** One corner of an outline in the lists used to subtract one polygon from another. */
interface OutlineNode {
  point: Point;
  /** True where the two outlines cross. */
  isCrossing: boolean;
  /** The same crossing in the other outline's list. */
  twin: OutlineNode | null;
  /** In the subject's list, at a crossing: whether the subject goes into the other polygon here. */
  entering: boolean;
}

interface Crossing {
  subjectEdge: number;
  subjectT: number;
  clipEdge: number;
  clipT: number;
  subjectNode: OutlineNode;
  clipNode: OutlineNode;
}

const CROSSING_EPSILON = 1e-9;
/** A corner of one outline closer than this to an edge of the other is a touch, which the method can't decide. */
const TOUCH_DISTANCE = 1e-6;

function findCrossings(subject: readonly Point[], clip: readonly Point[]): Crossing[] {
  const crossings: Crossing[] = [];

  for (let i = 0; i < subject.length; i++) {
    const [px, py] = subject[i];
    const [rx, ry] = [subject[(i + 1) % subject.length][0] - px, subject[(i + 1) % subject.length][1] - py];

    for (let j = 0; j < clip.length; j++) {
      const [qx, qy] = clip[j];
      const [sx, sy] = [clip[(j + 1) % clip.length][0] - qx, clip[(j + 1) % clip.length][1] - qy];
      const denominator = rx * sy - ry * sx;
      if (Math.abs(denominator) < 1e-12) continue;

      const subjectT = ((qx - px) * sy - (qy - py) * sx) / denominator;
      const clipT = ((qx - px) * ry - (qy - py) * rx) / denominator;
      if (
        subjectT <= CROSSING_EPSILON ||
        subjectT >= 1 - CROSSING_EPSILON ||
        clipT <= CROSSING_EPSILON ||
        clipT >= 1 - CROSSING_EPSILON
      )
        continue;

      const point: Point = [px + rx * subjectT, py + ry * subjectT];
      const subjectNode: OutlineNode = { point, isCrossing: true, twin: null, entering: false };
      const clipNode: OutlineNode = { point, isCrossing: true, twin: subjectNode, entering: false };
      subjectNode.twin = clipNode;
      crossings.push({ subjectEdge: i, subjectT, clipEdge: j, clipT, subjectNode, clipNode });
    }
  }

  return crossings;
}

/** The corners of an outline in order, with a node added where each crossing lies on each edge. */
function buildList(
  points: readonly Point[],
  crossings: readonly Crossing[],
  getEdge: (c: Crossing) => number,
  getT: (c: Crossing) => number,
  getNode: (c: Crossing) => OutlineNode
): OutlineNode[] {
  const list: OutlineNode[] = [];

  for (let i = 0; i < points.length; i++) {
    list.push({ point: points[i], isCrossing: false, twin: null, entering: false });
    crossings
      .filter(crossing => getEdge(crossing) === i)
      .sort((a, b) => getT(a) - getT(b))
      .forEach(crossing => list.push(getNode(crossing)));
  }

  return list;
}

/**
 * The part of the `subject` polygon that is not in the `clip` polygon: the Weiler-Atherton method. It gives a list of
 * polygons, as the clip can cut the subject into several lumps. It follows the subject's outline until it goes into the
 * clip, then follows the clip's outline backwards until it comes out again, and so on until it is back where it began.
 * Returns null if the outlines are too awkward for it (a corner of one lies exactly on an edge of the other).
 * A clip that is completely inside the subject would leave a hole in it, which a polygon can't have: the subject itself
 * is returned, and so it is when the clip is nowhere near it.
 */
export function subtractPolygon(subject: readonly Point[], clip: readonly Point[]): Point[][] | null {
  // Both outlines have to go round the same way
  const clipOutline = Math.sign(getSignedArea(subject)) === Math.sign(getSignedArea(clip)) ? clip : [...clip].reverse();

  if (
    subject.some(point => getDistanceToEdges(point, clipOutline) < TOUCH_DISTANCE) ||
    clipOutline.some(point => getDistanceToEdges(point, subject) < TOUCH_DISTANCE)
  ) {
    return null;
  }

  const crossings = findCrossings(subject, clipOutline);

  if (crossings.length === 0) {
    if (subject.every(point => isPointInPolygon(point[0], point[1], clipOutline))) {
      return [];
    }
    return [subject as Point[]];
  }

  if (crossings.length % 2 !== 0) {
    return null;
  }

  const subjectList = buildList(
    subject,
    crossings,
    c => c.subjectEdge,
    c => c.subjectT,
    c => c.subjectNode
  );
  const clipList = buildList(
    clipOutline,
    crossings,
    c => c.clipEdge,
    c => c.clipT,
    c => c.clipNode
  );

  // Where the subject goes into the clip: the point just after the crossing is inside it
  subjectList.forEach((node, index) => {
    if (node.isCrossing) {
      const next = subjectList[(index + 1) % subjectList.length].point;
      node.entering = isPointInPolygon((node.point[0] + next[0]) / 2, (node.point[1] + next[1]) / 2, clipOutline);
    }
  });

  const enteringCount = subjectList.filter(node => node.isCrossing && node.entering).length;
  if (enteringCount * 2 !== crossings.length) {
    return null;
  }

  const visited = new Set<OutlineNode>();
  const results: Point[][] = [];
  const maxSteps = (subjectList.length + clipList.length) * 2 + 10;

  for (const start of subjectList) {
    if (!start.isCrossing || start.entering || visited.has(start)) continue;

    const polygon: Point[] = [start.point];
    visited.add(start);
    let list = subjectList;
    let direction = 1;
    let index = subjectList.indexOf(start);
    let steps = 0;

    for (;;) {
      if (++steps > maxSteps) {
        return null;
      }

      index = (index + direction + list.length) % list.length;
      const node = list[index];

      if (!node.isCrossing) {
        polygon.push(node.point);
        continue;
      }

      // Back where it began
      if (node === start || node.twin === start) {
        break;
      }

      polygon.push(node.point);
      visited.add(node);
      visited.add(node.twin as OutlineNode);

      // Switch to the other outline: the clip is followed backwards, the subject forwards
      const twin = node.twin as OutlineNode;
      list = list === subjectList ? clipList : subjectList;
      direction = list === subjectList ? 1 : -1;
      index = list.indexOf(twin);
    }

    results.push(polygon);
  }

  return results;
}
