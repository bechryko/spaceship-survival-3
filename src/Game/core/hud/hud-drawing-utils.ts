import { fillMultilineText } from 'spaceship-survival-3/Game/utils';
import { coreGlobalConstants } from '../core-global-constants';
import { HUD_FONT_SIZE, HUD_TEXT_COLOR } from './hud-constants';

export const HUD_SHADOW_COLOR = 'rgba(0, 0, 0, 0.35)';
export const HUD_SHADOW_BLUR = 16;
export const HUD_SHADOW_OFFSET_Y = 5;
export const HUD_FILL_COLOR = 'rgba(14, 20, 44, 0.5)'; // keeps it readable over bright parts of the background
export const HUD_GLASS_TOP_COLOR = 'rgba(255, 255, 255, 0.14)';
export const HUD_GLASS_BOTTOM_COLOR = 'rgba(255, 255, 255, 0.04)';
export const HUD_BORDER_COLOR = 'rgba(255, 255, 255, 0.2)';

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

// ---------- The indicators next to the abilities: knowledge and cargo ----------
export const INDICATOR_WIDTH = 100; // fixed, so the panel doesn't change size as the numbers do
const INDICATOR_PADDING = 9;
const INDICATOR_BORDER_RADIUS = 10;
const INDICATOR_BACKGROUND_COLOR = 'rgba(255, 255, 255, 0.06)';
const INDICATOR_BORDER_COLOR = 'rgba(255, 255, 255, 0.12)';
export const INDICATOR_ICON_WIDTH = 22;
const INDICATOR_ICON_TEXT_GAP = 6;
const INDICATOR_TEXT_WEIGHT = 700;
const INDICATOR_TEXT_SIZE = 13;
const INDICATOR_TEXT_COLOR = '#e8f1f2';
const INDICATOR_EMPTY_TEXT_COLOR = 'rgba(232, 241, 242, 0.45)'; // when there is nothing (0)
const INDICATOR_EMPTY_ICON_ALPHA = 0.5;

const OPTIONAL_INDICATORS_BORDER_RADIUS = 16;

export function drawIndicator(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  text: string,
  isEmpty: boolean,
  drawIcon: (iconCenterX: number, iconCenterY: number) => void,
  isStandalone: boolean = false
): void {
  const centerY = y + height / 2;

  drawGlassPanel(ctx, x + INDICATOR_WIDTH / 2, centerY, INDICATOR_WIDTH, height, text, {
    drawBorder: isStandalone,
    borderColor: isStandalone ? HUD_BORDER_COLOR : INDICATOR_BORDER_COLOR,
    borderRadius: isStandalone ? OPTIONAL_INDICATORS_BORDER_RADIUS : INDICATOR_BORDER_RADIUS,
    textAlign: 'left',
    textWeight: INDICATOR_TEXT_WEIGHT,
    textSize: INDICATOR_TEXT_SIZE,
    textColor: isEmpty ? INDICATOR_EMPTY_TEXT_COLOR : INDICATOR_TEXT_COLOR,
    textPaddingLeft: INDICATOR_PADDING + INDICATOR_ICON_WIDTH + INDICATOR_ICON_TEXT_GAP,
    drawContent: ctx => {
      ctx.save();
      ctx.globalAlpha = isEmpty ? INDICATOR_EMPTY_ICON_ALPHA : 1;
      drawIcon(x + INDICATOR_PADDING + INDICATOR_ICON_WIDTH / 2, centerY);
      ctx.restore();
    }
  });
}

interface HUDGlassPanelOptions {
  drawBorder: boolean;
  borderColor: string;
  borderRadius: number;
  textAlign: CanvasTextAlign;
  textWeight: number;
  textSize: number;
  textColor: string;
  textPaddingLeft: number;
  textPaddingRight: number;
  drawContent?: (ctx: CanvasRenderingContext2D) => void;
}

const defaultHUDGlassPanelOptions: HUDGlassPanelOptions = {
  drawBorder: true,
  borderColor: HUD_BORDER_COLOR,
  borderRadius: 0,
  textAlign: 'center',
  textWeight: 500,
  textSize: HUD_FONT_SIZE,
  textColor: HUD_TEXT_COLOR,
  textPaddingLeft: 0,
  textPaddingRight: 0
};

export function drawGlassPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  text: string,
  options?: Partial<HUDGlassPanelOptions>
): void {
  const mergedOptions = {
    ...defaultHUDGlassPanelOptions,
    ...options
  };

  const x = cx - width / 2;
  const y = cy - height / 2;

  ctx.save();
  // Outside the panel, an indicator has to be a little glass panel of its own
  if (mergedOptions.drawBorder) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, mergedOptions.borderRadius);
    ctx.shadowColor = HUD_SHADOW_COLOR;
    ctx.shadowBlur = HUD_SHADOW_BLUR / 2;
    ctx.shadowOffsetY = HUD_SHADOW_OFFSET_Y / 2;
    ctx.fillStyle = HUD_FILL_COLOR;
    ctx.fill();
    ctx.restore();

    const glass = ctx.createLinearGradient(x, y, x + width * 0.4, y + height);
    glass.addColorStop(0, HUD_GLASS_TOP_COLOR);
    glass.addColorStop(1, HUD_GLASS_BOTTOM_COLOR);
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, mergedOptions.borderRadius);
    ctx.fillStyle = glass;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, mergedOptions.borderRadius);
  ctx.fillStyle = INDICATOR_BACKGROUND_COLOR;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = mergedOptions.borderColor;
  ctx.stroke();

  if (mergedOptions.drawContent) {
    mergedOptions.drawContent(ctx);
  }

  // The value, shrunk if it is too long for the room it has
  const room = width - (mergedOptions.textPaddingLeft + mergedOptions.textPaddingRight);
  setHUDFont(ctx, mergedOptions.textWeight, mergedOptions.textSize);
  const textWidth = ctx.measureText(text).width;
  if (textWidth > room) {
    setHUDFont(ctx, mergedOptions.textWeight, (mergedOptions.textSize * room) / textWidth);
  }

  ctx.textAlign = mergedOptions.textAlign;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = mergedOptions.textColor;
  const xOffset = getTextXOffset(
    mergedOptions.textAlign,
    width,
    mergedOptions.textPaddingLeft,
    mergedOptions.textPaddingRight
  );
  ctx.fillText(text, x + xOffset, cy + 1);

  ctx.restore();
}

function getTextXOffset(align: CanvasTextAlign, width: number, paddingLeft: number, paddingRight: number): number {
  switch (align) {
    case 'center':
      return width / 2;
    case 'start':
    case 'left':
      return paddingLeft;
    case 'end':
    case 'right':
      return paddingRight;
  }
}
