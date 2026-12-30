import {
  type CraftingInterruption,
  type GameState,
  GameStatus,
  InterruptionType
} from 'spaceship-survival-3/Game/core';
import {
  buildTextSection,
  drawOverlaySections,
  HUD_OVERLAY_STATUS_TEXT_FONT_SIZE,
  OVERLAY_HINT_FONT_SIZE,
  OVERLAY_MUTED_TEXT_COLOR,
  OVERLAY_TITLE_HEIGHT,
  type OverlaySection
} from 'spaceship-survival-3/Game/core/hud/draw-overlays';
import { HUD_FONT_SIZE, HUD_TEXT_COLOR } from 'spaceship-survival-3/Game/core/hud/hud-constants';
import { setHUDFont } from 'spaceship-survival-3/Game/core/hud/hud-drawing-utils';
import { specialAbilityIconMap } from 'spaceship-survival-3/Game/spaceships';
import { drawSvgIcon, fillMultilineText, splitIntoLines, withAlpha } from 'spaceship-survival-3/Game/utils';
import { SPECIAL_ABILITY_GRID_COLUMNS } from 'spaceship-survival-3/Menu/SpecialAbilitySelect/special-ability-catalog';
import { displayKeyCode } from 'spaceship-survival-3/utility';
import { type CraftingOption, getCraftingCursor, getCraftingOptions, isCraftable } from './crafting-interruption';

const CRAFTING_CELL_SIZE = 72;
const CRAFTING_CELL_GAP = 10;
const CRAFTING_CELL_BORDER_RADIUS = 12;
const CRAFTING_CELL_FILL_COLOR = withAlpha('#ffffff', 0.08);
const CRAFTING_CELL_SELECTED_FILL_COLOR = withAlpha('#ffffff', 0.22);
const CRAFTING_CELL_BORDER_COLOR = withAlpha('#ffffff', 0.18);
const CRAFTING_CELL_SELECTED_BORDER_COLOR = '#ffffff';
const CRAFTING_CELL_SELECTED_BORDER_WIDTH = 2.5;
const CRAFTING_CELL_CURRENT_COLOR = '#7dffbe';
const CRAFTING_CELL_DISABLED_ALPHA = 0.3;
const CRAFTING_ICON_SIZE = 36;
const CRAFTING_ICON_CURRENT_Y_OFFSET = -5;
const CRAFTING_CURRENT_LABEL_FONT_SIZE = 10;
const CRAFTING_CURRENT_LABEL_BOTTOM_OFFSET = 9;

const CRAFTING_NAME_FONT_SIZE = HUD_FONT_SIZE + 4;
const CRAFTING_NAME_HEIGHT = 32;
const CRAFTING_NOTE_COLOR = '#ffd27d';
const CRAFTING_DESCRIPTION_LINE_HEIGHT = 22;

const CRAFTING_KEY_HEIGHT = 26;
const CRAFTING_KEY_MIN_WIDTH = 26;
const CRAFTING_KEY_PADDING_X = 8;
const CRAFTING_KEY_GAP = 5;
const CRAFTING_KEY_LABEL_GAP = 10;
const CRAFTING_KEY_BORDER_RADIUS = 7;
const CRAFTING_KEY_FONT_SIZE = 14;
const CRAFTING_KEY_FILL_COLOR = withAlpha('#ffffff', 0.12);
const CRAFTING_KEY_BORDER_COLOR = withAlpha('#ffffff', 0.35);

export function drawInterruption(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { interruption } = state;
  if (state.status !== GameStatus.INTERRUPTED || !interruption) {
    return;
  }

  switch (interruption.type) {
    case InterruptionType.CRAFTING:
      drawOverlaySections(ctx, buildCraftingSections(ctx, state, interruption));
      break;
  }
}

function buildCraftingSections(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  crafting: CraftingInterruption
): OverlaySection[] {
  const { player } = crafting;
  const options = getCraftingOptions(state, player);
  const cursor = getCraftingCursor(crafting, options);

  ctx.save();
  const playerSuffix = state.players.length > 1 ? `  ·  Player ${state.players.indexOf(player) + 1}` : '';
  const title = buildTextSection(
    ctx,
    `Crafting${playerSuffix}`,
    700,
    HUD_OVERLAY_STATUS_TEXT_FONT_SIZE,
    OVERLAY_TITLE_HEIGHT,
    null,
    HUD_TEXT_COLOR
  );
  const grid = buildCraftingGridSection(ctx, options, cursor);
  const details = buildCraftingDetailsSection(ctx, options, cursor, grid.minWidth);
  const keys = buildCraftingKeysSection(ctx, crafting);
  ctx.restore();

  return [title, grid, details, keys];
}

function buildCraftingGridSection(
  ctx: CanvasRenderingContext2D,
  options: CraftingOption[],
  cursor: number
): OverlaySection {
  const rowCount = Math.ceil(options.length / SPECIAL_ABILITY_GRID_COLUMNS);
  const width =
    SPECIAL_ABILITY_GRID_COLUMNS * CRAFTING_CELL_SIZE + (SPECIAL_ABILITY_GRID_COLUMNS - 1) * CRAFTING_CELL_GAP;

  return {
    minWidth: width,
    height: rowCount * CRAFTING_CELL_SIZE + (rowCount - 1) * CRAFTING_CELL_GAP,
    draw: (x, y, contentWidth) => {
      options.forEach((option, index) => {
        drawCraftingCell(
          ctx,
          option,
          index === cursor,
          x +
            (contentWidth - width) / 2 +
            (index % SPECIAL_ABILITY_GRID_COLUMNS) * (CRAFTING_CELL_SIZE + CRAFTING_CELL_GAP),
          y + Math.floor(index / SPECIAL_ABILITY_GRID_COLUMNS) * (CRAFTING_CELL_SIZE + CRAFTING_CELL_GAP)
        );
      });
    }
  };
}

function drawCraftingCell(
  ctx: CanvasRenderingContext2D,
  option: CraftingOption,
  isSelected: boolean,
  x: number,
  y: number
): void {
  const { definition, isCurrent, isAvailable } = option;

  ctx.save();
  ctx.globalAlpha = isAvailable ? 1 : CRAFTING_CELL_DISABLED_ALPHA;

  ctx.beginPath();
  ctx.roundRect(x, y, CRAFTING_CELL_SIZE, CRAFTING_CELL_SIZE, CRAFTING_CELL_BORDER_RADIUS);
  ctx.fillStyle = isSelected ? CRAFTING_CELL_SELECTED_FILL_COLOR : CRAFTING_CELL_FILL_COLOR;
  ctx.fill();
  ctx.lineWidth = isSelected ? CRAFTING_CELL_SELECTED_BORDER_WIDTH : 1;
  ctx.strokeStyle = isSelected
    ? CRAFTING_CELL_SELECTED_BORDER_COLOR
    : isCurrent
      ? withAlpha(CRAFTING_CELL_CURRENT_COLOR, 0.7)
      : CRAFTING_CELL_BORDER_COLOR;
  ctx.stroke();

  drawSvgIcon(
    ctx,
    specialAbilityIconMap[definition.id],
    x + CRAFTING_CELL_SIZE / 2,
    y + CRAFTING_CELL_SIZE / 2 + (isCurrent ? CRAFTING_ICON_CURRENT_Y_OFFSET : 0),
    CRAFTING_ICON_SIZE,
    HUD_TEXT_COLOR
  );

  if (isCurrent) {
    ctx.textAlign = 'center';
    setHUDFont(ctx, 700, CRAFTING_CURRENT_LABEL_FONT_SIZE);
    ctx.fillStyle = CRAFTING_CELL_CURRENT_COLOR;
    ctx.fillText('EQUIPPED', x + CRAFTING_CELL_SIZE / 2, y + CRAFTING_CELL_SIZE - CRAFTING_CURRENT_LABEL_BOTTOM_OFFSET);
  }

  ctx.restore();
}

/** The name and the description of the special ability under the cursor. All of them get as much room as the longest. */
function buildCraftingDetailsSection(
  ctx: CanvasRenderingContext2D,
  options: CraftingOption[],
  cursor: number,
  width: number
): OverlaySection {
  setHUDFont(ctx, 400, OVERLAY_HINT_FONT_SIZE);
  const lineCounts = options.map(
    option => splitIntoLines(ctx, option.definition.shortDescription, width).split('\n').length
  );
  const option = options[cursor];

  return {
    minWidth: width,
    height: CRAFTING_NAME_HEIGHT + Math.max(...lineCounts) * CRAFTING_DESCRIPTION_LINE_HEIGHT,
    draw: (x, y, contentWidth) => {
      ctx.textAlign = 'left';
      setHUDFont(ctx, 700, CRAFTING_NAME_FONT_SIZE);
      ctx.fillStyle = HUD_TEXT_COLOR;
      ctx.fillText(option.definition.name, x, y + CRAFTING_NAME_HEIGHT / 2);

      // Why it can't be selected
      const note = option.isCurrent ? 'Equipped now' : !option.isAvailable ? 'Only in games for more players' : null;
      if (note) {
        ctx.textAlign = 'right';
        setHUDFont(ctx, 500, OVERLAY_HINT_FONT_SIZE);
        ctx.fillStyle = option.isCurrent ? CRAFTING_CELL_CURRENT_COLOR : CRAFTING_NOTE_COLOR;
        ctx.fillText(note, x + contentWidth, y + CRAFTING_NAME_HEIGHT / 2);
        ctx.textAlign = 'left';
      }

      setHUDFont(ctx, 400, OVERLAY_HINT_FONT_SIZE);
      ctx.fillStyle = isCraftable(option) ? HUD_TEXT_COLOR : OVERLAY_MUTED_TEXT_COLOR;
      fillMultilineText(
        ctx,
        splitIntoLines(ctx, option.definition.shortDescription, contentWidth),
        x,
        y + CRAFTING_NAME_HEIGHT + CRAFTING_DESCRIPTION_LINE_HEIGHT / 2,
        { lineHeight: CRAFTING_DESCRIPTION_LINE_HEIGHT }
      );
    }
  };
}

/** Cancelling is in the left corner, selecting in the right one, and how to browse is between them. */
function buildCraftingKeysSection(ctx: CanvasRenderingContext2D, crafting: CraftingInterruption): OverlaySection {
  const { controls, abilities } = crafting.player;
  const browseKeys = [controls.leftKeyCode, controls.rightKeyCode, controls.upKeyCode, controls.downKeyCode];

  return {
    minWidth: 0,
    height: CRAFTING_KEY_HEIGHT,
    draw: (x, y, width) => {
      const centerY = y + CRAFTING_KEY_HEIGHT / 2;

      // Left corner: [Q] Cancel
      ctx.textAlign = 'left';
      let cursorX = drawKey(ctx, displayKeyCode(abilities.q.key), x, y);
      drawKeyLabel(ctx, 'Cancel', cursorX + CRAFTING_KEY_LABEL_GAP, centerY, 'left');

      // Right corner: Select [E]
      setHUDFont(ctx, 400, OVERLAY_HINT_FONT_SIZE);
      const selectKey = displayKeyCode(abilities.e.key);
      const selectKeyWidth = measureKey(ctx, selectKey);
      drawKey(ctx, selectKey, x + width - selectKeyWidth, y);
      drawKeyLabel(ctx, 'Select', x + width - selectKeyWidth - CRAFTING_KEY_LABEL_GAP, centerY, 'right');

      // Between them: the keys to browse with
      const browseLabel = 'Browse';
      setHUDFont(ctx, 400, OVERLAY_HINT_FONT_SIZE);
      const browseKeyWidths = browseKeys.map(code => measureKey(ctx, displayKeyCode(code)));
      const browseWidth =
        browseKeyWidths.reduce((sum, keyWidth) => sum + keyWidth, 0) +
        (browseKeys.length - 1) * CRAFTING_KEY_GAP +
        CRAFTING_KEY_LABEL_GAP +
        ctx.measureText(browseLabel).width;
      cursorX = x + (width - browseWidth) / 2;
      browseKeys.forEach((code, index) => {
        drawKey(ctx, displayKeyCode(code), cursorX, y);
        cursorX += browseKeyWidths[index] + CRAFTING_KEY_GAP;
      });
      drawKeyLabel(ctx, browseLabel, cursorX - CRAFTING_KEY_GAP + CRAFTING_KEY_LABEL_GAP, centerY, 'left');
    }
  };
}

function measureKey(ctx: CanvasRenderingContext2D, text: string): number {
  setHUDFont(ctx, 700, CRAFTING_KEY_FONT_SIZE);
  return Math.max(CRAFTING_KEY_MIN_WIDTH, ctx.measureText(text).width + CRAFTING_KEY_PADDING_X * 2);
}

/** Draws a key as a small keycap with its name on it, and returns where it ends. */
function drawKey(ctx: CanvasRenderingContext2D, text: string, x: number, y: number): number {
  const width = measureKey(ctx, text);

  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, width - 1, CRAFTING_KEY_HEIGHT - 1, CRAFTING_KEY_BORDER_RADIUS);
  ctx.fillStyle = CRAFTING_KEY_FILL_COLOR;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = CRAFTING_KEY_BORDER_COLOR;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = HUD_TEXT_COLOR;
  ctx.fillText(text, x + width / 2, y + CRAFTING_KEY_HEIGHT / 2);

  return x + width;
}

function drawKeyLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: 'left' | 'right'
): void {
  setHUDFont(ctx, 400, OVERLAY_HINT_FONT_SIZE);
  ctx.textAlign = align;
  ctx.fillStyle = OVERLAY_MUTED_TEXT_COLOR;
  ctx.fillText(text, x, y);
}
