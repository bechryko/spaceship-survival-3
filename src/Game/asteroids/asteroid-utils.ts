import { Point } from '../models';
import { Asteroid } from './asteroid';

/** The asteroid's outline in game coordinates: scaled, rotated (same convention as ctx.rotate) and moved. */
export function getAsteroidPolygon(asteroid: Asteroid): Point[] {
  const cos = Math.cos(asteroid.angle);
  const sin = Math.sin(asteroid.angle);

  return asteroid.shape.map<Point>(([x, y]) => [
    (x * cos - y * sin) * asteroid.r + asteroid.x,
    (x * sin + y * cos) * asteroid.r + asteroid.y
  ]);
}

/** Where a ray from the middle of the asteroid, at `angle`, leaves its outline. Both are in unit space. */
export function getOutlinePoint(shape: readonly Point[], angle: number): { point: Point; distance: number } {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let nearest = Infinity;

  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[j];
    const ex = shape[i][0] - ax;
    const ey = shape[i][1] - ay;
    const denominator = dx * ey - dy * ex;
    if (Math.abs(denominator) < 1e-9) continue;

    const distance = (ax * ey - ay * ex) / denominator; // along the ray
    const position = (ax * dy - ay * dx) / denominator; // along the edge, 0 to 1
    if (distance > 0 && position >= 0 && position <= 1) {
      nearest = Math.min(nearest, distance);
    }
  }

  const distance = Number.isFinite(nearest) ? nearest : 1;
  return { point: [dx * distance, dy * distance], distance };
}

/**
 * How far a ray from (originX, originY) in the direction (directionX, directionY) goes before it leaves the rock,
 * or Infinity if it doesn't hit the outline.
 */
export function distanceToOutline(
  shape: readonly Point[],
  originX: number,
  originY: number,
  directionX: number,
  directionY: number
): number {
  let nearest = Infinity;

  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[j];
    const edgeX = shape[i][0] - ax;
    const edgeY = shape[i][1] - ay;
    const denominator = directionX * edgeY - directionY * edgeX;
    if (Math.abs(denominator) < 1e-9) continue;

    const toEdgeX = ax - originX;
    const toEdgeY = ay - originY;
    const distance = (toEdgeX * edgeY - toEdgeY * edgeX) / denominator; // along the ray
    const position = (toEdgeX * directionY - toEdgeY * directionX) / denominator; // along the edge, 0 to 1
    if (distance > 1e-6 && position >= 0 && position <= 1) {
      nearest = Math.min(nearest, distance);
    }
  }

  return nearest;
}
