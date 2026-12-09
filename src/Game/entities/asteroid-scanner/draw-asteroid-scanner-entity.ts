import type { Point } from 'spaceship-survival-3/Game/models';
import { withAlpha } from 'spaceship-survival-3/Game/utils';
import { drawAsteroidScan } from '../entity-drawing-utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { AsteroidScanner } from './asteroid-scanner-entity';
import { getAsteroidScannerCone, getAsteroidScannerIntensity } from './asteroid-scanner-entity-utils';

const ASTEROID_SCANNER_COLOR = '#6ef0c8';
const ASTEROID_SCANNER_SWEEP_COUNT = 3; // curved scan lines moving out along the cone at the same time
const ASTEROID_SCANNER_SWEEP_SPEED = 260; // pixels per second

/**
 * Draws the scanner: the cone, the asteroids in it lit up with their progress rings, and the "+1"s of knowledge.
 * It fades in and out with the scan. Draw it after the asteroids and before the ships.
 */
export function drawAsteroidScanner(ctx: CanvasRenderingContext2D, scanner: AsteroidScanner, time: number): void {
  const intensity = getAsteroidScannerIntensity(scanner);

  if (intensity > 0) {
    drawCone(ctx, scanner, intensity);

    for (const asteroid of scanner.scanned) {
      drawAsteroidScan(ctx, asteroid, time);
    }
  }
}

function traceCone(ctx: CanvasRenderingContext2D, cone: readonly Point[]): void {
  ctx.beginPath();
  ctx.moveTo(cone[0][0], cone[0][1]);
  ctx.lineTo(cone[1][0], cone[1][1]);
  ctx.lineTo(cone[2][0], cone[2][1]);
  ctx.closePath();
}

/** The cone: a soft glow that fades toward the far end, bright edges, and curved scan lines moving out along it. */
function drawCone(ctx: CanvasRenderingContext2D, scanner: AsteroidScanner, intensity: number): void {
  const cone = getAsteroidScannerCone(scanner.owner);
  const [tipX, tipY] = cone[0];
  const farY = tipY - entityGlobalConstants.asteroidScanner.range;

  ctx.save();

  const glow = ctx.createLinearGradient(0, tipY, 0, farY);
  glow.addColorStop(0, withAlpha(ASTEROID_SCANNER_COLOR, 0.3 * intensity));
  glow.addColorStop(1, withAlpha(ASTEROID_SCANNER_COLOR, 0.04 * intensity));
  traceCone(ctx, cone);
  ctx.fillStyle = glow;
  ctx.fill();

  // The two long edges are bright near the ship and fade out; the far end is only hinted at
  const edge = ctx.createLinearGradient(0, tipY, 0, farY);
  edge.addColorStop(0, withAlpha(ASTEROID_SCANNER_COLOR, 0.95 * intensity));
  edge.addColorStop(1, withAlpha(ASTEROID_SCANNER_COLOR, 0.25 * intensity));
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = edge;
  ctx.beginPath();
  ctx.moveTo(cone[2][0], cone[2][1]);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(cone[1][0], cone[1][1]);
  ctx.stroke();
  ctx.strokeStyle = withAlpha(ASTEROID_SCANNER_COLOR, 0.2 * intensity);
  ctx.beginPath();
  ctx.moveTo(cone[2][0], cone[2][1]);
  ctx.lineTo(cone[1][0], cone[1][1]);
  ctx.stroke();

  // Curved lines starting at the ship and moving outward, thinning out as they go. They are kept inside the cone.
  traceCone(ctx, cone);
  ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < ASTEROID_SCANNER_SWEEP_COUNT; i++) {
    const progress =
      ((((scanner.age * ASTEROID_SCANNER_SWEEP_SPEED) / entityGlobalConstants.asteroidScanner.range +
        i / ASTEROID_SCANNER_SWEEP_COUNT) %
        1) +
        1) %
      1;
    const radius = progress * entityGlobalConstants.asteroidScanner.range * 1.05;

    ctx.beginPath();
    const halfAngle = entityGlobalConstants.asteroidScanner.angle / 2;
    ctx.arc(tipX, tipY, radius, -Math.PI / 2 - halfAngle - 0.1, -Math.PI / 2 + halfAngle + 0.1);
    ctx.lineWidth = 2.5 * (1 - progress) + 0.8;
    ctx.strokeStyle = withAlpha(ASTEROID_SCANNER_COLOR, 0.6 * (1 - progress) * intensity);
    ctx.stroke();
  }

  ctx.restore();
}
