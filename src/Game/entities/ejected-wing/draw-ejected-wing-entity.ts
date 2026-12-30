import { polygonPath, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { EjectedWing } from './ejected-wing-entity';

const EJECTED_WING_OUTLINE_COLOR = withAlpha('#000000', 0.4);
const EJECTED_WING_PANEL_COLOR = withAlpha('#000000', 0.2);
const EJECTED_WING_STREAK_COLOR = '#ffffff';

const EJECTED_WING_PANEL_INSET = 0.55;
const EJECTED_WING_OUTLINE_WIDTH = 1.5;
const EJECTED_WING_STREAK_COUNT = 3;
const EJECTED_WING_STREAK_SPACING = 9;
const EJECTED_WING_STREAK_ALPHA = 0.3;

export function drawEjectedWing(ctx: CanvasRenderingContext2D, wing: EjectedWing): void {
  const angle = wing.age * entityGlobalConstants.ejectedWing.spinSpeed * wing.spinDirection;

  ctx.save();
  ctx.lineJoin = 'round';

  // Faint outlines left behind it, as it is flying fast
  ctx.lineWidth = 1;
  for (let i = 1; i <= EJECTED_WING_STREAK_COUNT; i++) {
    ctx.save();
    ctx.translate(wing.x, wing.y + i * EJECTED_WING_STREAK_SPACING);
    ctx.rotate(angle - i * 0.15 * wing.spinDirection);
    ctx.beginPath();
    polygonPath(ctx, wing.polygon);
    ctx.closePath();
    ctx.strokeStyle = withAlpha(EJECTED_WING_STREAK_COLOR, EJECTED_WING_STREAK_ALPHA / i);
    ctx.stroke();
    ctx.restore();
  }

  ctx.translate(wing.x, wing.y);
  ctx.rotate(angle);

  ctx.beginPath();
  polygonPath(ctx, wing.polygon);
  ctx.closePath();
  ctx.fillStyle = wing.color;
  ctx.fill();
  ctx.lineWidth = EJECTED_WING_OUTLINE_WIDTH;
  ctx.strokeStyle = EJECTED_WING_OUTLINE_COLOR;
  ctx.stroke();

  ctx.beginPath();
  polygonPath(
    ctx,
    wing.polygon.map(([x, y]) => [x * EJECTED_WING_PANEL_INSET, y * EJECTED_WING_PANEL_INSET])
  );
  ctx.closePath();
  ctx.fillStyle = EJECTED_WING_PANEL_COLOR;
  ctx.fill();

  ctx.restore();
}
