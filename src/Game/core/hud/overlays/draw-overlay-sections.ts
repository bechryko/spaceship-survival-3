import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { withAlpha } from 'spaceship-survival-3/Game/utils';
import { overlayConstants } from './overlay-constants';
import type { OverlaySection } from './overlay-section';

const OVERLAY_PANEL_PADDING_X = 48;
const OVERLAY_PANEL_PADDING_Y = 32;
const OVERLAY_PANEL_MIN_CONTENT_WIDTH = 340;
const OVERLAY_PANEL_BORDER_RADIUS = 20;
const OVERLAY_PANEL_BLUR = 6;
const OVERLAY_PANEL_FILL_TOP_COLOR = withAlpha('#ffffff', 0.2);
const OVERLAY_PANEL_FILL_BOTTOM_COLOR = withAlpha('#ffffff', 0.09);
const OVERLAY_PANEL_BORDER_TOP_COLOR = withAlpha('#ffffff', 0.4);
const OVERLAY_PANEL_BORDER_BOTTOM_COLOR = withAlpha('#ffffff', 0.1);

const OVERLAY_SECTION_GAP = 30;
const OVERLAY_DIVIDER_COLOR = withAlpha('#ffffff', 0.22);

export function drawOverlaySections(ctx: CanvasRenderingContext2D, sections: OverlaySection[]): void {
  ctx.fillStyle = overlayConstants.overlayColor;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const contentWidth = Math.max(OVERLAY_PANEL_MIN_CONTENT_WIDTH, ...sections.map(section => section.minWidth));
  const contentHeight =
    sections.reduce((sum, section) => sum + section.height, 0) + (sections.length - 1) * OVERLAY_SECTION_GAP;
  const width = contentWidth + OVERLAY_PANEL_PADDING_X * 2;
  const height = contentHeight + OVERLAY_PANEL_PADDING_Y * 2;
  const x = (GAME_WIDTH - width) / 2;
  const y = (GAME_HEIGHT - height) / 2;

  drawGlassPanel(ctx, x, y, width, height);

  ctx.save();
  ctx.textBaseline = 'middle';
  const left = x + OVERLAY_PANEL_PADDING_X;
  let cursorY = y + OVERLAY_PANEL_PADDING_Y;

  sections.forEach((section, i) => {
    if (i > 0) {
      drawDivider(ctx, left, cursorY + OVERLAY_SECTION_GAP / 2, contentWidth);
      cursorY += OVERLAY_SECTION_GAP;
    }

    section.draw(left, cursorY, contentWidth);
    cursorY += section.height;
  });
  ctx.restore();
}

function drawDivider(ctx: CanvasRenderingContext2D, x: number, y: number, width: number): void {
  const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
  gradient.addColorStop(0, withAlpha('#ffffff', 0));
  gradient.addColorStop(0.5, OVERLAY_DIVIDER_COLOR);
  gradient.addColorStop(1, withAlpha('#ffffff', 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, width, 1);
}

function drawGlassPanel(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
  drawBlurredBackdrop(ctx, x, y, width, height);

  // Translucent fill
  const fill = ctx.createLinearGradient(x, y, x + width, y + height);
  fill.addColorStop(0, OVERLAY_PANEL_FILL_TOP_COLOR);
  fill.addColorStop(1, OVERLAY_PANEL_FILL_BOTTOM_COLOR);
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, OVERLAY_PANEL_BORDER_RADIUS);
  ctx.fillStyle = fill;
  ctx.fill();

  // Border
  const border = ctx.createLinearGradient(0, y, 0, y + height);
  border.addColorStop(0, OVERLAY_PANEL_BORDER_TOP_COLOR);
  border.addColorStop(1, OVERLAY_PANEL_BORDER_BOTTOM_COLOR);
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, width - 1, height - 1, OVERLAY_PANEL_BORDER_RADIUS);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = border;
  ctx.stroke();
}

function drawBlurredBackdrop(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
  if (!('filter' in ctx)) {
    return;
  }

  const scale = ctx.getTransform().a;

  const pad = OVERLAY_PANEL_BLUR * 2;
  const sx = Math.max(0, x - pad);
  const sy = Math.max(0, y - pad);
  const sw = Math.min(GAME_WIDTH, x + width + pad) - sx;
  const sh = Math.min(GAME_HEIGHT, y + height + pad) - sy;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, OVERLAY_PANEL_BORDER_RADIUS);
  ctx.clip();
  ctx.filter = `blur(${OVERLAY_PANEL_BLUR * scale}px)`;
  ctx.drawImage(ctx.canvas, sx * scale, sy * scale, sw * scale, sh * scale, sx, sy, sw, sh);
  ctx.restore();
}
