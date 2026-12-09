import type { Circle, Point, Polygon } from '../models';
import { between, getNumberOrRangeValue, isPointInPolygon, randomAngle } from '../utils';
import { AsteroidBlueprint } from './asteroid-blueprints';
import { asteroidGlobalConstants } from './asteroid-global-constants';

const CRATER_MAX_PLACEMENT_ATTEMPTS = 25;

export function createCraters(
  blueprint: AsteroidBlueprint,
  asteroidPoints: Polygon,
  r: number,
  edgePadding: number = asteroidGlobalConstants.outlineWidth
): readonly Circle[] {
  const craterCount = getNumberOrRangeValue(blueprint.craters.count);

  const craters: Circle[] = [];
  let angle = randomAngle();
  for (let idx = 0; idx < craterCount; idx++) {
    for (let attempt = 0; attempt < CRATER_MAX_PLACEMENT_ATTEMPTS; attempt++, angle += (Math.PI * 2) / craterCount) {
      const coords = getCraterCoords(blueprint, angle, r);

      if (
        isInsideAsteroid(coords, asteroidPoints, edgePadding) &&
        !areCoordsOccupied(coords, craters, asteroidPoints)
      ) {
        craters.push(coords);
        break;
      }
    }
  }

  return craters;
}

function getCraterCoords(blueprint: AsteroidBlueprint, angle: number, asteroidRadius: number): Circle {
  const radius = getNumberOrRangeValue(blueprint.craters.size, false) * asteroidRadius;
  const dist = between(0, asteroidRadius - radius, { squaredDistribution: true, floor: false });

  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    r: radius
  };
}

function isInsideAsteroid(crater: Circle, polygon: Polygon, edgePadding: number): boolean {
  if (!isPointInPolygon(crater.x, crater.y, polygon)) {
    return false;
  }

  const clearance = crater.r + edgePadding;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    if (distanceToSegmentSquared(crater.x, crater.y, polygon[j], polygon[i]) < clearance ** 2) {
      return false;
    }
  }

  return true;
}

function distanceToSegmentSquared(px: number, py: number, a: Point, b: Point): number {
  const ex = b[0] - a[0];
  const ey = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((px - a[0]) * ex + (py - a[1]) * ey) / (ex * ex + ey * ey)));
  const dx = px - (a[0] + t * ex);
  const dy = py - (a[1] + t * ey);

  return dx * dx + dy * dy;
}

const CRATER_COLLISION_MARGIN_MULTIPLIER = 1.5;
const CRATER_VERTEX_MARGIN_MULTIPLIER = 1.5;

function areCoordsOccupied(coords: Circle, otherCoords: Circle[], otherPoints: readonly Point[]): boolean {
  return (
    otherCoords.some(
      otherC =>
        (coords.x - otherC.x) ** 2 + (coords.y - otherC.y) ** 2 <=
        ((coords.r + otherC.r) * CRATER_COLLISION_MARGIN_MULTIPLIER) ** 2
    ) ||
    otherPoints.some(
      otherP =>
        (coords.x - otherP[0]) ** 2 + (coords.y - otherP[1]) ** 2 <= (coords.r * CRATER_VERTEX_MARGIN_MULTIPLIER) ** 2
    )
  );
}
