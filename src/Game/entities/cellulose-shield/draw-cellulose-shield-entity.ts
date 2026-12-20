import type { Point } from 'spaceship-survival-3/Game/models';
import { withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { CelluloseShield } from './cellulose-shield-entity';
import { getArcBand, getHalfAngle } from './cellulose-shield-utils';

const CELLULOSE_COLOR = '#d7f6da'; // r, g, b, so that opacities can be added
const CELLULOSE_FIBER_COLOR = '#ffffff';
const CELLULOSE_EDGE_COLOR = '#f0fff2';
const CELLULOSE_GLOW_COLOR = '#8ce696';
const CELLULOSE_FIBER_COUNT = 26;
const CELLULOSE_FIBER_SKEW = 0.055; // radians the fibres lean, in both directions: they criss-cross
const CELLULOSE_BURST_PIECES = 8;
const CELLULOSE_BURST_DISTANCE = 70;
const CELLULOSE_BURST_FALL = 40;

/**
 * A layer of cellulose: a curved, glassy green band around the front of the ship, with criss-crossing fibres, bright
 * edges and a soft glow, and a shine that slides slowly along it. It spreads out sideways as it grows. When it is
 * destroyed it breaks into pieces that fly apart and fade.
 */
export function drawCelluloseShield(ctx: CanvasRenderingContext2D, layer: CelluloseShield): void {
  const { x, owner } = layer;
  const { y } = owner;
  const halfAngle = getHalfAngle(layer);

  if (halfAngle <= 0.01) {
    return;
  }

  if (layer.burstFor !== undefined) {
    const t = layer.burstFor / entityGlobalConstants.celluloseShield.burstTime;

    // The pieces: slices of the band, each flying out and turning
    for (let i = 0; i < CELLULOSE_BURST_PIECES; i++) {
      const from = -1 + (2 * i) / CELLULOSE_BURST_PIECES;
      const to = -1 + (2 * (i + 1)) / CELLULOSE_BURST_PIECES;
      const middle = -Math.PI / 2 + halfAngle * ((from + to) / 2);
      const centerX = x + Math.cos(middle) * layer.distance;
      const centerY = y + Math.sin(middle) * layer.distance;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(t * (i % 2 ? 1 : -1) * 1.6);
      ctx.translate(-centerX, -centerY);
      ctx.translate(
        Math.cos(middle) * t * CELLULOSE_BURST_DISTANCE,
        Math.sin(middle) * t * CELLULOSE_BURST_DISTANCE + t * t * CELLULOSE_BURST_FALL
      );
      drawBand(ctx, layer, from, to, 1 - t);
      ctx.restore();
    }
    return;
  }

  // A soft green glow behind it
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  ctx.arc(x, y, layer.distance, -Math.PI / 2 - halfAngle, -Math.PI / 2 + halfAngle);
  ctx.lineWidth = entityGlobalConstants.celluloseShield.thickness + 8;
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(CELLULOSE_GLOW_COLOR, 0.16);
  ctx.stroke();
  ctx.restore();

  drawBand(ctx, layer, -1, 1, Math.min(1, layer.age / (entityGlobalConstants.celluloseShield.growTime * 0.6)));

  // The shine, sliding slowly from one end to the other and back
  const shineAngle = -Math.PI / 2 + Math.sin(layer.age * 1.4 + layer.distance * 0.05) * halfAngle * 0.8;
  const shineX = x + Math.cos(shineAngle) * layer.distance;
  const shineY = y + Math.sin(shineAngle) * layer.distance;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const shine = ctx.createRadialGradient(shineX, shineY, 0, shineX, shineY, 12);
  shine.addColorStop(0, withAlpha('#ffffff', 0.7));
  shine.addColorStop(1, withAlpha('#ffffff', 0));
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.arc(shineX, shineY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The cellulose itself: a pale, glassy green band with criss-crossing fibres, bright edges and a shine that slides along it. */
function drawBand(
  ctx: CanvasRenderingContext2D,
  layer: CelluloseShield,
  fromAngle: number,
  toAngle: number,
  alpha: number
): void {
  const { x, owner, distance } = layer;
  const { y } = owner;
  const halfAngle = getHalfAngle(layer);
  const inner = distance - entityGlobalConstants.celluloseShield.thickness / 2;
  const outer = distance + entityGlobalConstants.celluloseShield.thickness / 2;
  const band = getArcBand(x, y, distance, halfAngle, fromAngle, toAngle);

  ctx.save();
  ctx.globalAlpha *= alpha;

  // The body: see-through, a little brighter toward the outside
  const body = ctx.createRadialGradient(x, y, inner, x, y, outer);
  body.addColorStop(0, withAlpha(CELLULOSE_COLOR, 0.16));
  body.addColorStop(1, withAlpha(CELLULOSE_COLOR, 0.42));
  traceBand(ctx, band);
  ctx.fillStyle = body;
  ctx.fill();

  // The fibres, kept inside the band
  ctx.save();
  traceBand(ctx, band);
  ctx.clip();
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = withAlpha(CELLULOSE_FIBER_COLOR, 0.5);
  ctx.beginPath();
  for (let i = 0; i < CELLULOSE_FIBER_COUNT; i++) {
    const angle = -Math.PI / 2 + halfAngle * (fromAngle + (toAngle - fromAngle) * (i / (CELLULOSE_FIBER_COUNT - 1)));
    for (const skew of [-CELLULOSE_FIBER_SKEW, CELLULOSE_FIBER_SKEW]) {
      ctx.moveTo(x + Math.cos(angle - skew) * (inner - 1), y + Math.sin(angle - skew) * (inner - 1));
      ctx.lineTo(x + Math.cos(angle + skew) * (outer + 1), y + Math.sin(angle + skew) * (outer + 1));
    }
  }
  ctx.stroke();

  // Two thin fibres along the band
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = withAlpha(CELLULOSE_FIBER_COLOR, 0.35);
  for (const radius of [
    inner + entityGlobalConstants.celluloseShield.thickness / 3,
    inner + (entityGlobalConstants.celluloseShield.thickness * 2) / 3
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2 + halfAngle * fromAngle, -Math.PI / 2 + halfAngle * toAngle);
    ctx.stroke();
  }
  ctx.restore();

  // The edges, and the outline
  ctx.lineCap = 'round';
  for (const [radius, edgeAlpha, width] of [
    [outer, 0.85, 1.2],
    [inner, 0.5, 0.9]
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2 + halfAngle * fromAngle, -Math.PI / 2 + halfAngle * toAngle);
    ctx.lineWidth = width;
    ctx.strokeStyle = withAlpha(CELLULOSE_EDGE_COLOR, edgeAlpha);
    ctx.stroke();
  }
  traceBand(ctx, band);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = withAlpha('#1e5a2d', 0.5);
  ctx.stroke();

  ctx.restore();
}

function traceBand(ctx: CanvasRenderingContext2D, points: readonly Point[]): void {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}
