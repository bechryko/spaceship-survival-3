import { entityGlobalConstants } from '../entity-global-constants';
import type { PlatinumPiece } from './platinum-piece-entity';

const PLATINUM_PIECE_SHINE_COLOR = '#c6c6c6';
const PLATINUM_PIECE_BODY_COLOR = '#bfcbff';

export function drawPlatinumPiece(ctx: CanvasRenderingContext2D, piece: PlatinumPiece): void {
  const r = piece.weight * entityGlobalConstants.platinumPiece.weightSizeMultiplier;

  ctx.save();
  ctx.translate(piece.x, piece.y);

  const body = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
  body.addColorStop(0, PLATINUM_PIECE_SHINE_COLOR);
  body.addColorStop(1, PLATINUM_PIECE_BODY_COLOR);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
