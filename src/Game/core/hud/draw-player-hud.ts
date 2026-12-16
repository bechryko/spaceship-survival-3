import { entityGlobalConstants, getOvercharge } from 'spaceship-survival-3/Game/entities';
import { GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import {
  AbilityClass,
  getCargoWeight,
  type Spaceship,
  SpaceshipAbilityType,
  SpecialAbilityId,
  specialAbilityProfiles
} from 'spaceship-survival-3/Game/spaceships';
import { fillMultilineText, splitIntoLines } from 'spaceship-survival-3/Game/utils';
import { displayKeyCode } from 'spaceship-survival-3/utility';
import type { GameState } from '../game-state';
import { drawBiomassHUDIcon, drawKnowledgeBookHUDIcon, drawStorageHUDIcon } from './draw-hud-icons';
import { setHUDFont } from './hud-drawing-utils';

interface AbilityHudSlot {
  key: string;
  label: string;
  remaining: number;
  total: number;
  active: number;
  disabled?: boolean;
}

// ---------- The panel: one big glass panel for each player ----------
const HUD_MARGIN_X = 10;
const HUD_MARGIN_TOP = 8;
const HUD_PADDING = 10;
const HUD_BORDER_RADIUS = 16;
const HUD_FILL_COLOR = 'rgba(14, 20, 44, 0.5)'; // keeps it readable over bright parts of the background
const HUD_GLASS_TOP_COLOR = 'rgba(255, 255, 255, 0.14)';
const HUD_GLASS_BOTTOM_COLOR = 'rgba(255, 255, 255, 0.04)';
const HUD_BORDER_COLOR = 'rgba(255, 255, 255, 0.2)';
const HUD_HIGHLIGHT_COLOR = 'rgba(255, 255, 255, 0.28)'; // the thin light line along the inside of the top edge
const HUD_SHADOW_COLOR = 'rgba(0, 0, 0, 0.35)';
const HUD_SHADOW_BLUR = 16;
const HUD_SHADOW_OFFSET_Y = 5;
const HUD_DIVIDER_COLOR = 'rgba(255, 255, 255, 0.14)';
const HUD_SECTION_GAP = 12; // between the abilities and the divider, and between the divider and the indicators

/** The player's color: a bar along the top edge of the panel, with a soft glow. */
const HUD_ACCENT_HEIGHT = 3;
const HUD_ACCENT_INSET = 24; // from each end of the top edge
const HUD_ACCENT_GLOW_BLUR = 8;
const HUD_ACCENT_GLOW_ALPHA = 0.8;

// ---------- The ability slots ----------
const ABILITY_HUD_SLOT_SIZE = 44;
const ABILITY_HUD_SLOT_GAP = 12;
const ABILITY_HUD_SLOT_BORDER_RADIUS = 10;
const ABILITY_HUD_SLOT_DEFAULT_BACKGROUND_COLOR = 'rgba(255, 255, 255, 0.1)';
const ABILITY_HUD_SLOT_ACTIVE_BACKGROUND_COLOR = 'rgba(255, 77, 109, 0.35)';
const ABILITY_HUD_SLOT_COOLDOWN_OVERLAY_COLOR = 'rgba(8, 12, 32, 0.72)';
const ABILITY_HUD_SLOT_READY_BORDER_COLOR = 'rgba(207, 227, 255, 0.8)';
const ABILITY_HUD_SLOT_COOLDOWN_BORDER_COLOR = 'rgba(255, 255, 255, 0.18)';
const ABILITY_HUD_SLOT_ACTIVE_BORDER_COLOR = '#ff4d6d';
const ABILITY_HUD_SLOT_READY_TEXT_COLOR = '#e8f1f2';
const ABILITY_HUD_SLOT_COOLDOWN_TEXT_COLOR = 'rgba(232, 241, 242, 0.85)';
const ABILITY_HUD_SLOT_ACTIVE_TEXT_COLOR = '#ffd6de';
const ABILITY_HUD_SLOT_TEXT_SIZE = 20;
const ABILITY_HUD_SLOT_TEXT_WEIGHT = 700;
const ABILITY_HUD_SLOT_NAME_TEXT_Y_MARGIN = 12;
const ABILITY_HUD_SLOT_NAME_TEXT_COLOR = 'rgba(232, 241, 242, 0.7)';
const ABILITY_HUD_SLOT_NAME_TEXT_SIZE = 11;
const ABILITY_HUD_SLOT_NAME_LINE_HEIGHT = 12;
const ABILITY_HUD_SLOT_NAME_TEXT_WEIGHT = 500;
const ABILITY_HUD_SLOT_DISABLED_BACKGROUND_COLOR = 'rgba(255, 255, 255, 0.04)';
const ABILITY_HUD_SLOT_DISABLED_BORDER_COLOR = 'rgba(255, 255, 255, 0.18)';
const ABILITY_HUD_SLOT_DISABLED_TEXT_COLOR = 'rgba(232, 241, 242, 0.3)';
const ABILITY_HUD_SLOT_DISABLED_NAME_TEXT_COLOR = 'rgba(232, 241, 242, 0.3)';
const ABILITY_HUD_MISSING_ICON_MARGIN = 8;
const ABILITY_HUD_MISSING_ICON_COLOR = '#914848';
const ABILITY_HUD_MISSING_ICON_WIDTH = 3;

// ---------- The indicators next to the abilities: knowledge and cargo ----------
const INDICATOR_WIDTH = 100; // fixed, so the panel doesn't change size as the numbers do
const INDICATOR_GAP = 8; // between the two
const INDICATOR_PADDING = 9;
const INDICATOR_BORDER_RADIUS = 10;
const INDICATOR_BACKGROUND_COLOR = 'rgba(255, 255, 255, 0.06)';
const INDICATOR_BORDER_COLOR = 'rgba(255, 255, 255, 0.12)';
const INDICATOR_ICON_WIDTH = 24;
const INDICATOR_ICON_HEIGHT = 17;
const INDICATOR_ICON_TEXT_GAP = 6;
const INDICATOR_TEXT_WEIGHT = 700;
const INDICATOR_TEXT_SIZE = 14;
const INDICATOR_TEXT_COLOR = '#e8f1f2';
const INDICATOR_EMPTY_TEXT_COLOR = 'rgba(232, 241, 242, 0.45)'; // when there is nothing (0)
const INDICATOR_EMPTY_ICON_ALPHA = 0.5;

const OPTIONAL_INDICATORS_TOP_GAP = 10;
const OPTIONAL_INDICATORS_BORDER_RADIUS = 16;

interface OptionalIndicator {
  isVisible: (player: Spaceship) => boolean;
  getText: (player: Spaceship, state: GameState) => string;
  isEmpty?: (player: Spaceship) => boolean;
  drawIcon: (ctx: CanvasRenderingContext2D, cx: number, cy: number, width: number, height: number) => void;
}

const OPTIONAL_INDICATORS: OptionalIndicator[] = [
  {
    isVisible: player => player.abilities.profile.abilityClass === AbilityClass.BIOGENESIS,
    getText: player => `${Math.floor(player.cargo.biomass)} unit`,
    drawIcon: drawBiomassHUDIcon
  },
  {
    isVisible: player => player.abilities.special === SpecialAbilityId.COIL_OVERCHARGE,
    getText: (player, state) => {
      const overcharge = getOvercharge(player, state);
      const charge = Math.floor(((overcharge?.charge ?? 0) / entityGlobalConstants.overcharge.maxCharge) * 100);
      return `${charge}%`;
    },
    isEmpty: player => !player.alive,
    drawIcon: () => {}
  }
];

export function drawPlayerHud(ctx: CanvasRenderingContext2D, player: Spaceship, state: GameState): void {
  const isFirstPlayer = player.index === 0;
  const slots = getAbilitySlots(player, state);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // How many lines the names under the slots take decides how tall everything is
  setHUDFont(ctx, ABILITY_HUD_SLOT_NAME_TEXT_WEIGHT, ABILITY_HUD_SLOT_NAME_TEXT_SIZE);
  const labelLines = slots.map(slot =>
    slot ? splitIntoLines(ctx, slot.label, ABILITY_HUD_SLOT_SIZE + ABILITY_HUD_SLOT_GAP / 2) : null
  );
  const nameLines = Math.max(
    1,
    ...labelLines.map(lines => (lines === null ? 1 : (lines.match(/\n/g) ?? []).length + 1))
  );

  const abilitiesWidth = slots.length * ABILITY_HUD_SLOT_SIZE + (slots.length - 1) * ABILITY_HUD_SLOT_GAP;
  const contentHeight =
    ABILITY_HUD_SLOT_SIZE +
    ABILITY_HUD_SLOT_NAME_TEXT_Y_MARGIN +
    (nameLines - 1) * ABILITY_HUD_SLOT_NAME_LINE_HEIGHT +
    ABILITY_HUD_SLOT_NAME_TEXT_SIZE / 2;

  const panelWidth = HUD_PADDING + abilitiesWidth + HUD_SECTION_GAP * 2 + INDICATOR_WIDTH + HUD_PADDING;
  const panelHeight = HUD_ACCENT_HEIGHT + HUD_PADDING + contentHeight + HUD_PADDING;
  const panelX = isFirstPlayer ? HUD_MARGIN_X : GAME_WIDTH - HUD_MARGIN_X - panelWidth;
  const panelY = HUD_MARGIN_TOP;
  const contentTop = panelY + HUD_ACCENT_HEIGHT + HUD_PADDING;

  const abilitiesX = isFirstPlayer ? panelX + HUD_PADDING : panelX + panelWidth - HUD_PADDING - abilitiesWidth;
  const indicatorsX = isFirstPlayer ? abilitiesX + abilitiesWidth + HUD_SECTION_GAP * 2 : panelX + HUD_PADDING;
  const dividerX = isFirstPlayer
    ? abilitiesX + abilitiesWidth + HUD_SECTION_GAP
    : indicatorsX + INDICATOR_WIDTH + HUD_SECTION_GAP;

  drawGlassPanel(ctx, panelX, panelY, panelWidth, panelHeight, player.color);

  slots.forEach((slot, i) => {
    drawAbilitySlot(
      ctx,
      slot,
      labelLines[i],
      abilitiesX + i * (ABILITY_HUD_SLOT_SIZE + ABILITY_HUD_SLOT_GAP),
      contentTop
    );
  });

  ctx.beginPath();
  ctx.moveTo(dividerX, contentTop + 2);
  ctx.lineTo(dividerX, contentTop + contentHeight - 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = HUD_DIVIDER_COLOR;
  ctx.stroke();

  // The two indicators
  const indicatorHeight = (contentHeight - INDICATOR_GAP) / 2;
  const cargoWeight = getCargoWeight(player);

  drawIndicator(
    ctx,
    indicatorsX,
    contentTop,
    indicatorHeight,
    String(player.asteroidKnowledge),
    player.asteroidKnowledge <= 0,
    (cx, cy) => drawKnowledgeBookHUDIcon(ctx, cx, cy, INDICATOR_ICON_WIDTH, INDICATOR_ICON_HEIGHT, player.color)
  );
  drawIndicator(
    ctx,
    indicatorsX,
    contentTop + indicatorHeight + INDICATOR_GAP,
    indicatorHeight,
    `${Math.floor(cargoWeight)} kg`,
    cargoWeight < 1,
    (cx, cy) => drawStorageHUDIcon(ctx, cx, cy, INDICATOR_ICON_WIDTH, INDICATOR_ICON_HEIGHT, player.color)
  );

  const optionalTop = panelY + panelHeight + OPTIONAL_INDICATORS_TOP_GAP;
  OPTIONAL_INDICATORS.filter(indicator => indicator.isVisible(player)).forEach((indicator, i) => {
    const offset = i * (INDICATOR_WIDTH + INDICATOR_GAP);
    const x = isFirstPlayer ? panelX + offset : panelX + panelWidth - INDICATOR_WIDTH - offset;

    drawIndicator(
      ctx,
      x,
      optionalTop,
      indicatorHeight,
      indicator.getText(player, state),
      indicator.isEmpty ? indicator.isEmpty(player) : false,
      (cx, cy) => indicator.drawIcon(ctx, cx, cy, INDICATOR_ICON_WIDTH, INDICATOR_ICON_HEIGHT),
      true
    );
  });

  ctx.restore();
}

/** The four slots: Q, W, E, and the special ability on R, or nothing if the player has none. */
function getAbilitySlots(player: Spaceship, state: GameState): Array<AbilityHudSlot | null> {
  const { abilities } = player;
  const slots: Array<AbilityHudSlot | null> = [
    getAbilitySlot(player, state, 'q'),
    getAbilitySlot(player, state, 'w'),
    getAbilitySlot(player, state, 'e')
  ];

  if (abilities.specialProfile) {
    slots.push({
      key: displayKeyCode(abilities.r.key),
      label: specialAbilityProfiles[abilities.special!].name,
      remaining: abilities.r.cooldownTimer,
      total: abilities.specialProfile.cooldown * state.cooldownMultiplier,
      active: abilities.r.activeTimer,
      disabled:
        (!player.alive && abilities.specialProfile.type === SpaceshipAbilityType.EQUIPMENT) ||
        abilities.specialProfile.isDisabled?.(player, state)
    });
  } else {
    slots.push(null);
  }

  return slots;
}

/** The slot of one of the three abilities every ship has. */
function getAbilitySlot(player: Spaceship, state: GameState, ability: 'q' | 'w' | 'e'): AbilityHudSlot {
  const { abilities } = player;
  const profile = abilities.profile[ability];

  return {
    key: displayKeyCode(abilities[ability].key),
    label: profile.name,
    remaining: abilities[ability].cooldownTimer,
    total: profile.cooldown * state.cooldownMultiplier,
    active: abilities[ability].activeTimer,
    disabled: (!player.alive && profile.type === SpaceshipAbilityType.EQUIPMENT) || profile.isDisabled?.(player, state)
  };
}

/** The big glass panel: a dark tint so it can be read over anything, a glass shine, a thin light border and a highlight along the top. */
function drawGlassPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  accentColor: string
): void {
  ctx.save();

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, HUD_BORDER_RADIUS);

  // The shadow is cast by the tint, so the glass on top of it can be see-through
  ctx.shadowColor = HUD_SHADOW_COLOR;
  ctx.shadowBlur = HUD_SHADOW_BLUR;
  ctx.shadowOffsetY = HUD_SHADOW_OFFSET_Y;
  ctx.fillStyle = HUD_FILL_COLOR;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  const glass = ctx.createLinearGradient(x, y, x + width * 0.4, y + height);
  glass.addColorStop(0, HUD_GLASS_TOP_COLOR);
  glass.addColorStop(1, HUD_GLASS_BOTTOM_COLOR);
  ctx.fillStyle = glass;
  ctx.fill();

  ctx.lineWidth = 1;
  ctx.strokeStyle = HUD_BORDER_COLOR;
  ctx.stroke();

  // The light line just inside the top edge
  ctx.beginPath();
  ctx.moveTo(x + HUD_BORDER_RADIUS, y + 1.5);
  ctx.lineTo(x + width - HUD_BORDER_RADIUS, y + 1.5);
  ctx.lineCap = 'round';
  ctx.strokeStyle = HUD_HIGHLIGHT_COLOR;
  ctx.stroke();

  // The player's color: a bar along the top, glowing a little
  ctx.shadowColor = accentColor;
  ctx.shadowBlur = HUD_ACCENT_GLOW_BLUR;
  ctx.globalAlpha = HUD_ACCENT_GLOW_ALPHA;
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(x + HUD_ACCENT_INSET, y, width - HUD_ACCENT_INSET * 2, HUD_ACCENT_HEIGHT, HUD_ACCENT_HEIGHT / 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.globalAlpha = 1;
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(x + HUD_ACCENT_INSET, y, width - HUD_ACCENT_INSET * 2, HUD_ACCENT_HEIGHT, HUD_ACCENT_HEIGHT / 2);
  ctx.fill();

  ctx.restore();
}

/** One ability slot with its key, its cooldown or active time, and its name below. */
function drawAbilitySlot(
  ctx: CanvasRenderingContext2D,
  slot: AbilityHudSlot | null,
  labelLines: string | null,
  x: number,
  top: number
): void {
  const cx = x + ABILITY_HUD_SLOT_SIZE / 2;
  const cy = top + ABILITY_HUD_SLOT_SIZE / 2;
  const isActive = slot ? slot.active > 0 : false;
  const isCoolingDown = slot ? slot.remaining > 0 && !isActive : false;
  const isDisabled = slot ? slot.disabled && !isCoolingDown : true;

  // Glass background
  ctx.beginPath();
  ctx.roundRect(x, top, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_BORDER_RADIUS);
  ctx.fillStyle = isDisabled
    ? ABILITY_HUD_SLOT_DISABLED_BACKGROUND_COLOR
    : isActive
      ? ABILITY_HUD_SLOT_ACTIVE_BACKGROUND_COLOR
      : ABILITY_HUD_SLOT_DEFAULT_BACKGROUND_COLOR;
  ctx.fill();

  // Cooldown sweep
  if (slot && isCoolingDown && slot.total) {
    ctx.save();

    ctx.beginPath();
    ctx.roundRect(x, top, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_BORDER_RADIUS);
    ctx.clip();
    const start = -Math.PI / 2;
    ctx.fillStyle = ABILITY_HUD_SLOT_COOLDOWN_OVERLAY_COLOR;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, ABILITY_HUD_SLOT_SIZE, start, start + Math.PI * 2 * (slot.remaining / slot.total));
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Border: bright when ready or active, faint while cooling down or when disabled
  ctx.beginPath();
  ctx.roundRect(x, top, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_BORDER_RADIUS);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = isDisabled
    ? ABILITY_HUD_SLOT_DISABLED_BORDER_COLOR
    : isActive
      ? ABILITY_HUD_SLOT_ACTIVE_BORDER_COLOR
      : isCoolingDown
        ? ABILITY_HUD_SLOT_COOLDOWN_BORDER_COLOR
        : ABILITY_HUD_SLOT_READY_BORDER_COLOR;
  ctx.stroke();

  if (slot) {
    // Centre text: key when ready, seconds left while cooling down or active
    ctx.fillStyle = isDisabled
      ? ABILITY_HUD_SLOT_DISABLED_TEXT_COLOR
      : isActive
        ? ABILITY_HUD_SLOT_ACTIVE_TEXT_COLOR
        : isCoolingDown
          ? ABILITY_HUD_SLOT_COOLDOWN_TEXT_COLOR
          : ABILITY_HUD_SLOT_READY_TEXT_COLOR;
    setHUDFont(ctx, ABILITY_HUD_SLOT_TEXT_WEIGHT, ABILITY_HUD_SLOT_TEXT_SIZE);
    const timeText = isActive ? slot.active.toFixed(1) : isCoolingDown ? String(Math.ceil(slot.remaining)) : slot.key;
    ctx.fillText(timeText.replaceAll(String(Infinity), '∞'), cx, cy + 1);

    // Small ability name under the slot
    ctx.fillStyle = isDisabled ? ABILITY_HUD_SLOT_DISABLED_NAME_TEXT_COLOR : ABILITY_HUD_SLOT_NAME_TEXT_COLOR;
    setHUDFont(ctx, ABILITY_HUD_SLOT_NAME_TEXT_WEIGHT, ABILITY_HUD_SLOT_NAME_TEXT_SIZE);
    fillMultilineText(ctx, labelLines!, cx, top + ABILITY_HUD_SLOT_SIZE + ABILITY_HUD_SLOT_NAME_TEXT_Y_MARGIN, {
      lineHeight: ABILITY_HUD_SLOT_NAME_LINE_HEIGHT
    });
  } else {
    // X if there is no ability
    ctx.save();

    ctx.beginPath();
    ctx.moveTo(x + ABILITY_HUD_MISSING_ICON_MARGIN, top + ABILITY_HUD_MISSING_ICON_MARGIN);
    ctx.lineTo(
      x - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE,
      top - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE
    );
    ctx.moveTo(x - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE, top + ABILITY_HUD_MISSING_ICON_MARGIN);
    ctx.lineTo(x + ABILITY_HUD_MISSING_ICON_MARGIN, top - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE);

    ctx.lineCap = 'round';
    ctx.lineWidth = ABILITY_HUD_MISSING_ICON_WIDTH;
    ctx.strokeStyle = ABILITY_HUD_MISSING_ICON_COLOR;
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * One indicator: a small glass pill with an icon and a value. The icon is drawn by `drawIcon`, which is given the
 * middle of where the icon goes. With nothing to show (`isEmpty`) it is dimmed, but it is always there.
 */
function drawIndicator(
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
  const borderRadius = isStandalone ? OPTIONAL_INDICATORS_BORDER_RADIUS : INDICATOR_BORDER_RADIUS;

  // Outside the panel, an indicator has to be a little glass panel of its own
  if (isStandalone) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, INDICATOR_WIDTH, height, borderRadius);
    ctx.shadowColor = HUD_SHADOW_COLOR;
    ctx.shadowBlur = HUD_SHADOW_BLUR / 2;
    ctx.shadowOffsetY = HUD_SHADOW_OFFSET_Y / 2;
    ctx.fillStyle = HUD_FILL_COLOR;
    ctx.fill();
    ctx.restore();

    const glass = ctx.createLinearGradient(x, y, x + INDICATOR_WIDTH * 0.4, y + height);
    glass.addColorStop(0, HUD_GLASS_TOP_COLOR);
    glass.addColorStop(1, HUD_GLASS_BOTTOM_COLOR);
    ctx.beginPath();
    ctx.roundRect(x, y, INDICATOR_WIDTH, height, borderRadius);
    ctx.fillStyle = glass;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.roundRect(x, y, INDICATOR_WIDTH, height, borderRadius);
  ctx.fillStyle = INDICATOR_BACKGROUND_COLOR;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = isStandalone ? HUD_BORDER_COLOR : INDICATOR_BORDER_COLOR;
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = isEmpty ? INDICATOR_EMPTY_ICON_ALPHA : 1;
  drawIcon(x + INDICATOR_PADDING + INDICATOR_ICON_WIDTH / 2, centerY);
  ctx.restore();

  // The value, shrunk if it is too long for the room it has
  const textLeft = x + INDICATOR_PADDING + INDICATOR_ICON_WIDTH + INDICATOR_ICON_TEXT_GAP;
  const room = INDICATOR_WIDTH - (textLeft - x) - INDICATOR_PADDING;
  setHUDFont(ctx, INDICATOR_TEXT_WEIGHT, INDICATOR_TEXT_SIZE);
  const width = ctx.measureText(text).width;
  if (width > room) {
    setHUDFont(ctx, INDICATOR_TEXT_WEIGHT, (INDICATOR_TEXT_SIZE * room) / width);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = isEmpty ? INDICATOR_EMPTY_TEXT_COLOR : INDICATOR_TEXT_COLOR;
  ctx.fillText(text, textLeft, centerY + 1);
  ctx.textAlign = 'center';
}
