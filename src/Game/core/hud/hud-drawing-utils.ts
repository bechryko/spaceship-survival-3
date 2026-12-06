import { fillMultilineText } from 'spaceship-survival-3/Game/utils';
import { coreGlobalConstants } from '../core-global-constants';

export function setHUDFont(ctx: CanvasRenderingContext2D, weight: number, size: number): void {
  const font = `${weight} ${size}px ${coreGlobalConstants.hud.fontFamily}`;

  if (ctx.font !== font) {
    ctx.font = `${weight} ${size}px ${coreGlobalConstants.hud.fontFamily}`;
  }
}

const HUD_SLOT_BORDER_RADIUS = 10;
const HUD_SLOT_BORDER_WIDTH = 1.5;
const HUD_SLOT_TEXT_WEIGHT = 700;
const HUD_SLOT_TEXT_SIZE = 16;
const HUD_SLOT_LABEL_WEIGHT = 500;
const HUD_SLOT_LABEL_SIZE = 8;
const HUD_SLOT_LABEL_MARGIN = 8;
const HUD_SLOT_LABEL_LINE_HEIGHT = 9;
const HUD_SLOT_BACKGROUND_COLOR = 'rgba(255, 255, 255, 0.1)';
const HUD_SLOT_BORDER_COLOR = 'rgba(207, 227, 255, 0.8)';
const HUD_SLOT_TEXT_COLOR = '#e8f1f2';
const HUD_SLOT_LABEL_COLOR = 'rgba(232, 241, 242, 0.7)';

export function drawKeySlot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  text: string,
  multilineLabelText: string
): void {
  const cx = x + size / 2;
  const cy = y + size / 2;

  // Glass background
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, HUD_SLOT_BORDER_RADIUS);
  ctx.fillStyle = HUD_SLOT_BACKGROUND_COLOR;
  ctx.fill();

  // Border: bright when ready or active, faint while cooling down or when disabled
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, HUD_SLOT_BORDER_RADIUS);
  ctx.lineWidth = HUD_SLOT_BORDER_WIDTH;
  ctx.strokeStyle = HUD_SLOT_BORDER_COLOR;
  ctx.stroke();

  // Centre text: key when ready, seconds left while cooling down or active
  ctx.fillStyle = HUD_SLOT_TEXT_COLOR;
  setHUDFont(ctx, HUD_SLOT_TEXT_WEIGHT, HUD_SLOT_TEXT_SIZE);
  ctx.fillText(text, cx, cy + 1);

  // Small ability name under the slot
  ctx.fillStyle = HUD_SLOT_LABEL_COLOR;
  setHUDFont(ctx, HUD_SLOT_LABEL_WEIGHT, HUD_SLOT_LABEL_SIZE);
  fillMultilineText(ctx, multilineLabelText, cx, y + size + HUD_SLOT_LABEL_MARGIN, {
    lineHeight: HUD_SLOT_LABEL_LINE_HEIGHT
  });
}
