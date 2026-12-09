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
