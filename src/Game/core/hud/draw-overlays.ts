import type { Settings } from 'spaceship-survival-3/context';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { calculateScore, fillMultilineText, withAlpha } from 'spaceship-survival-3/Game/utils';
import { menuKeybinds } from 'spaceship-survival-3/Menu/menu-keybinds';
import { type GameState, GameStatus } from '../game-state';
import { HUD_FONT_SIZE, HUD_TEXT_COLOR } from './hud-constants';
import { setHUDFont } from './hud-drawing-utils';

const HUD_OVERLAY_COLOR = withAlpha('#121b2d', 0.5);
export const HUD_OVERLAY_STATUS_TEXT_FONT_SIZE = HUD_FONT_SIZE * 2;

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
export const OVERLAY_MUTED_TEXT_COLOR = withAlpha('#e8f1f2', 0.7);
const OVERLAY_SCORE_COLOR = '#cfe3ff';

export const OVERLAY_TITLE_HEIGHT = 44;
const OVERLAY_STAT_ROW_HEIGHT = 28;
const OVERLAY_STAT_LABEL_VALUE_MIN_GAP = 48;
const OVERLAY_SCORE_LABEL_SIZE = 14;
const OVERLAY_SCORE_LABEL_HEIGHT = 18;
const OVERLAY_SCORE_VALUE_SIZE = 56;
const OVERLAY_SCORE_LABEL_VALUE_GAP = 4;
export const OVERLAY_HINT_FONT_SIZE = 16;
export const OVERLAY_HINT_HEIGHT = 22;

export function drawOverlays(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  settings: Settings,
  isQuickPlay: boolean
): void {
  // An interruption draws its own overlay, see the interruptions folder
  if (state.status === GameStatus.PLAYING || state.status === GameStatus.INTERRUPTED) {
    return;
  }

  drawOverlaySections(ctx, buildOverlaySections(ctx, state, settings, isQuickPlay));
}

export function drawOverlaySections(ctx: CanvasRenderingContext2D, sections: OverlaySection[]): void {
  ctx.fillStyle = HUD_OVERLAY_COLOR;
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

export interface OverlaySection {
  minWidth: number;
  height: number;
  draw: (x: number, y: number, width: number) => void;
}

function buildOverlaySections(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  settings: Settings,
  isQuickPlay: boolean
): OverlaySection[] {
  ctx.save();
  const title = buildTextSection(
    ctx,
    state.status === GameStatus.OVER ? 'Game Over!' : 'Paused!',
    700,
    HUD_OVERLAY_STATUS_TEXT_FONT_SIZE,
    OVERLAY_TITLE_HEIGHT,
    null,
    HUD_TEXT_COLOR
  );

  let sections: OverlaySection[];
  if (state.status === GameStatus.OVER) {
    const { statistics } = state;

    const controlTextSection = isQuickPlay
      ? buildTextSection(
          ctx,
          `Press ${settings.controls.restart} to restart!`,
          400,
          OVERLAY_HINT_FONT_SIZE,
          OVERLAY_HINT_HEIGHT,
          null,
          OVERLAY_MUTED_TEXT_COLOR
        )
      : buildTextSection(
          ctx,
          `Press ${settings.controls.restart} to restart, ${settings.controls.menuBack} to go back to\nspaceship selection or ${menuKeybinds.backToMainMenu} to exit to the menu!`,
          400,
          OVERLAY_HINT_FONT_SIZE,
          OVERLAY_HINT_HEIGHT,
          400,
          OVERLAY_MUTED_TEXT_COLOR
        );

    const time = Number(statistics.time.toFixed(1));
    const minutes = Math.floor(time / 60);
    const seconds = time - minutes * 60;
    const timeText = time >= 120 ? `${minutes}m ${Math.round(seconds)}s` : `${seconds.toFixed(1)}s`;

    const statSections: Array<[string, string]> = [
      ['Time survived', timeText],
      ['Total asteroids', `${statistics.asteroidsSpawned}`],
      ['Asteroids destroyed', `${statistics.asteroidsDestroyed}`]
    ];
    if (state.statistics.giftsCollected > 0) {
      statSections.push(['Gifts collected', `${state.statistics.giftsCollected}`]);
    }

    sections = [
      title,
      buildStatsSection(ctx, statSections),
      buildScoreSection(ctx, 'Total score', calculateScore(state), state.highscore),
      controlTextSection
    ];
  } else {
    const controlTextSection = isQuickPlay
      ? buildTextSection(
          ctx,
          `Press ${menuKeybinds.backToMainMenu} to exit to the menu!`,
          400,
          OVERLAY_HINT_FONT_SIZE,
          OVERLAY_HINT_HEIGHT,
          null,
          OVERLAY_MUTED_TEXT_COLOR
        )
      : buildTextSection(
          ctx,
          `Press ${menuKeybinds.backToMainMenu} to exit to the menu or\n${settings.controls.menuBack} to go back to spaceship selection!`,
          400,
          OVERLAY_HINT_FONT_SIZE,
          OVERLAY_HINT_HEIGHT,
          300,
          OVERLAY_MUTED_TEXT_COLOR
        );

    sections = [title, controlTextSection];
  }

  ctx.restore();
  return sections;
}

export function buildTextSection(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  size: number,
  height: number,
  width: number | null,
  color: string
): OverlaySection {
  setHUDFont(ctx, weight, size);

  return {
    minWidth: width ?? ctx.measureText(text).width,
    height,
    draw: (x, y, width) => {
      setHUDFont(ctx, weight, size);
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      fillMultilineText(ctx, text, x + width / 2, y + height / 2);
    }
  };
}

function buildStatsSection(ctx: CanvasRenderingContext2D, rows: Array<[string, string]>): OverlaySection {
  setHUDFont(ctx, 400, HUD_FONT_SIZE);
  const labelWidth = Math.max(...rows.map(([label]) => ctx.measureText(label).width));
  setHUDFont(ctx, 700, HUD_FONT_SIZE);
  const valueWidth = Math.max(...rows.map(([, value]) => ctx.measureText(value).width));

  return {
    minWidth: labelWidth + OVERLAY_STAT_LABEL_VALUE_MIN_GAP + valueWidth,
    height: rows.length * OVERLAY_STAT_ROW_HEIGHT,
    draw: (x, y, width) => {
      rows.forEach(([label, value], i) => {
        const centerY = y + i * OVERLAY_STAT_ROW_HEIGHT + OVERLAY_STAT_ROW_HEIGHT / 2;

        ctx.textAlign = 'left';
        setHUDFont(ctx, 400, HUD_FONT_SIZE);
        ctx.fillStyle = OVERLAY_MUTED_TEXT_COLOR;
        ctx.fillText(label, x, centerY);

        ctx.textAlign = 'right';
        setHUDFont(ctx, 700, HUD_FONT_SIZE);
        ctx.fillStyle = HUD_TEXT_COLOR;
        ctx.fillText(value, x + width, centerY);
      });
    }
  };
}

const OVERLAY_NEW_HIGHSCORE_COLOR = '#ffd166';
const OVERLAY_SCORE_NOTE_GAP = 4;
const OVERLAY_SCORE_NOTE_HEIGHT = 24;

function buildScoreSection(
  ctx: CanvasRenderingContext2D,
  label: string,
  score: number,
  highscore: number
): OverlaySection {
  const labelText = label.toUpperCase();
  const isHighscore = score > highscore;
  const noteWeight = isHighscore ? 700 : 400;
  const noteText = isHighscore ? 'New highscore!' : `Highscore: ${highscore}`;

  setHUDFont(ctx, 500, OVERLAY_SCORE_LABEL_SIZE);
  const labelWidth = ctx.measureText(labelText).width;
  setHUDFont(ctx, 700, OVERLAY_SCORE_VALUE_SIZE);
  const valueWidth = ctx.measureText(String(score)).width;
  setHUDFont(ctx, noteWeight, HUD_FONT_SIZE);
  const noteWidth = ctx.measureText(noteText).width;

  return {
    minWidth: Math.max(labelWidth, valueWidth, noteWidth),
    height:
      OVERLAY_SCORE_LABEL_HEIGHT +
      OVERLAY_SCORE_LABEL_VALUE_GAP +
      OVERLAY_SCORE_VALUE_SIZE +
      OVERLAY_SCORE_NOTE_GAP +
      OVERLAY_SCORE_NOTE_HEIGHT,
    draw: (x, y, width) => {
      const centerX = x + width / 2;
      ctx.textAlign = 'center';

      setHUDFont(ctx, 500, OVERLAY_SCORE_LABEL_SIZE);
      ctx.fillStyle = OVERLAY_MUTED_TEXT_COLOR;
      ctx.fillText(labelText, centerX, y + OVERLAY_SCORE_LABEL_HEIGHT / 2);

      const valueTop = y + OVERLAY_SCORE_LABEL_HEIGHT + OVERLAY_SCORE_LABEL_VALUE_GAP;
      setHUDFont(ctx, 700, OVERLAY_SCORE_VALUE_SIZE);
      ctx.fillStyle = OVERLAY_SCORE_COLOR;
      ctx.fillText(String(score), centerX, valueTop + OVERLAY_SCORE_VALUE_SIZE / 2);

      const noteTop = valueTop + OVERLAY_SCORE_VALUE_SIZE + OVERLAY_SCORE_NOTE_GAP;
      setHUDFont(ctx, noteWeight, HUD_FONT_SIZE);
      ctx.fillStyle = isHighscore ? OVERLAY_NEW_HIGHSCORE_COLOR : OVERLAY_MUTED_TEXT_COLOR;
      ctx.fillText(noteText, centerX, noteTop + OVERLAY_SCORE_NOTE_HEIGHT / 2);
    }
  };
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
