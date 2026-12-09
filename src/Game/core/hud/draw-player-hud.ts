import { GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import {
  Spaceship,
  SpaceshipAbilityType,
  SpecialAbilityAlmanac,
  specialAbilityDataMap
} from 'spaceship-survival-3/Game/spaceships';
import { fillMultilineText, getAlmanacForAbilities, splitIntoLines } from 'spaceship-survival-3/Game/utils';
import { displayKeyCode } from 'spaceship-survival-3/utility';
import { GameState } from '../game-state';
import { drawKnowledgeBookHUDIcon, drawStorageHUDIcon } from './draw-hud-icons';
import { setHUDFont } from './hud-drawing-utils';

interface AbilityHudSlot {
  key: string;
  label: string;
  remaining: number;
  total: number;
  active: number;
  disabled?: boolean;
}

const ABILITY_HUD_TOP_MARGIN = 5;
const ABILITY_HUD_X_MARGIN = 10;
const ABILITY_HUD_PLAYER_INDICATOR_OFFSET = 7;
const ABILITY_HUD_SLOT_SIZE = 44;
const ABILITY_HUD_SLOT_GAP = 15;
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

const ABILITY_HUD_ICONS_TOP_MARGIN = 8;
const ABILITY_HUD_ICONS_WIDTH = 24;
const ABILITY_HUD_ICONS_HEIGHT = 17;
const ABILITY_HUD_ICONS_TEXT_GAP = 4;
const ABILITY_HUD_ICONS_TEXT_WEIGHT = 700;
const ABILITY_HUD_ICONS_TEXT_SIZE = 14;

export function drawPlayerHud(ctx: CanvasRenderingContext2D, player: Spaceship, state: GameState): void {
  const { index, abilities } = player;
  const almanac = getAlmanacForAbilities(player);
  const specialAlmanac = player.abilities.special ? SpecialAbilityAlmanac[player.abilities.special] : null;
  const slots: Array<AbilityHudSlot | null> = [
    {
      key: displayKeyCode(abilities.q.key),
      label: almanac.q.name,
      remaining: abilities.q.cooldownTimer,
      total: almanac.q.cooldown * state.cooldownMultiplier,
      active: abilities.q.activeTimer,
      disabled:
        (!player.alive && player.abilities.profile.q.type === SpaceshipAbilityType.EQUIPMENT) ||
        player.abilities.profile.q.isDisabled?.(player, state)
    },
    {
      key: displayKeyCode(abilities.w.key),
      label: almanac.w.name,
      remaining: abilities.w.cooldownTimer,
      total: almanac.w.cooldown * state.cooldownMultiplier,
      active: abilities.w.activeTimer,
      disabled:
        (!player.alive && player.abilities.profile.w.type === SpaceshipAbilityType.EQUIPMENT) ||
        player.abilities.profile.w.isDisabled?.(player, state)
    },
    {
      key: displayKeyCode(abilities.e.key),
      label: almanac.e.name,
      remaining: abilities.e.cooldownTimer,
      total: almanac.e.cooldown * state.cooldownMultiplier,
      active: abilities.e.activeTimer,
      disabled:
        (!player.alive && player.abilities.profile.e.type === SpaceshipAbilityType.EQUIPMENT) ||
        player.abilities.profile.e.isDisabled?.(player, state)
    }
  ];
  if (specialAlmanac) {
    slots.push({
      key: displayKeyCode(abilities.r.key),
      label: specialAbilityDataMap[player.abilities.special!].name,
      remaining: abilities.r.cooldownTimer,
      total: specialAlmanac.cooldown! * state.cooldownMultiplier,
      active: abilities.r.activeTimer,
      disabled:
        (!player.alive && player.abilities.specialProfile!.type === SpaceshipAbilityType.EQUIPMENT) ||
        player.abilities.specialProfile!.isDisabled?.(player, state)
    });
  } else {
    slots.push(null);
  }

  const totalWidth = slots.length * ABILITY_HUD_SLOT_SIZE + (slots.length - 1) * ABILITY_HUD_SLOT_GAP;
  const hudX = index === 0 ? ABILITY_HUD_X_MARGIN : GAME_WIDTH - ABILITY_HUD_X_MARGIN - totalWidth;

  ctx.save();

  // Player indicator: a thin bar above the slots with the player color
  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.roundRect(hudX, ABILITY_HUD_TOP_MARGIN, totalWidth, 3, 1.5);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const totalTopMargin = ABILITY_HUD_TOP_MARGIN + ABILITY_HUD_PLAYER_INDICATOR_OFFSET;

  slots.forEach((slot, i) => {
    const x = hudX + i * (ABILITY_HUD_SLOT_SIZE + ABILITY_HUD_SLOT_GAP);
    const cx = x + ABILITY_HUD_SLOT_SIZE / 2;
    const cy = totalTopMargin + ABILITY_HUD_SLOT_SIZE / 2;
    const isActive = slot ? slot.active > 0 : false;
    const isCoolingDown = slot ? slot.remaining > 0 && !isActive : false;
    const isDisabled = slot ? slot.disabled && !isCoolingDown : true;

    // Glass background
    ctx.beginPath();
    ctx.roundRect(x, totalTopMargin, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_BORDER_RADIUS);
    ctx.fillStyle = isDisabled
      ? ABILITY_HUD_SLOT_DISABLED_BACKGROUND_COLOR
      : isActive
        ? ABILITY_HUD_SLOT_ACTIVE_BACKGROUND_COLOR
        : ABILITY_HUD_SLOT_DEFAULT_BACKGROUND_COLOR;
    ctx.fill();

    // Cooldown sweep
    if (slot && isCoolingDown && slot.total) {
      ctx.save();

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
    ctx.roundRect(x, totalTopMargin, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_SIZE, ABILITY_HUD_SLOT_BORDER_RADIUS);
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
      fillMultilineText(
        ctx,
        splitIntoLines(ctx, slot.label, ABILITY_HUD_SLOT_SIZE + ABILITY_HUD_SLOT_GAP / 2),
        cx,
        totalTopMargin + ABILITY_HUD_SLOT_SIZE + ABILITY_HUD_SLOT_NAME_TEXT_Y_MARGIN,
        { lineHeight: ABILITY_HUD_SLOT_NAME_LINE_HEIGHT }
      );
    } else {
      // X if there is no ability
      ctx.save();

      ctx.beginPath();
      ctx.moveTo(x + ABILITY_HUD_MISSING_ICON_MARGIN, totalTopMargin + ABILITY_HUD_MISSING_ICON_MARGIN);
      ctx.lineTo(
        x - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE,
        totalTopMargin - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE
      );
      ctx.moveTo(
        x - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE,
        totalTopMargin + ABILITY_HUD_MISSING_ICON_MARGIN
      );
      ctx.lineTo(
        x + ABILITY_HUD_MISSING_ICON_MARGIN,
        totalTopMargin - ABILITY_HUD_MISSING_ICON_MARGIN + ABILITY_HUD_SLOT_SIZE
      );

      ctx.lineCap = 'round';
      ctx.lineWidth = ABILITY_HUD_MISSING_ICON_WIDTH;
      ctx.strokeStyle = ABILITY_HUD_MISSING_ICON_COLOR;
      ctx.stroke();

      ctx.restore();
    }
  });

  const nameLines = Math.max(...slots.map(slot => (slot ? slot.label.split(' ').length : 0)));
  const namesBottom =
    totalTopMargin +
    ABILITY_HUD_SLOT_SIZE +
    ABILITY_HUD_SLOT_NAME_TEXT_Y_MARGIN +
    (nameLines - 1) * ABILITY_HUD_SLOT_NAME_LINE_HEIGHT +
    ABILITY_HUD_SLOT_NAME_TEXT_SIZE / 2;
  const iconLineCy = namesBottom + ABILITY_HUD_ICONS_TOP_MARGIN + ABILITY_HUD_ICONS_HEIGHT / 2;

  if (player.asteroidKnowledge > 0) {
    ctx.save();

    const countText = String(player.asteroidKnowledge);
    setHUDFont(ctx, ABILITY_HUD_ICONS_TEXT_WEIGHT, ABILITY_HUD_ICONS_TEXT_SIZE);
    const groupWidth = ABILITY_HUD_ICONS_WIDTH + ABILITY_HUD_ICONS_TEXT_GAP + ctx.measureText(countText).width;
    const groupLeft = hudX + totalWidth / 2 - groupWidth / 2;

    drawKnowledgeBookHUDIcon(
      ctx,
      groupLeft + ABILITY_HUD_ICONS_WIDTH / 2,
      iconLineCy,
      ABILITY_HUD_ICONS_WIDTH,
      ABILITY_HUD_ICONS_HEIGHT,
      player.color
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = ABILITY_HUD_SLOT_READY_TEXT_COLOR;
    ctx.fillText(countText, groupLeft + ABILITY_HUD_ICONS_WIDTH + ABILITY_HUD_ICONS_TEXT_GAP, iconLineCy + 1);

    ctx.restore();
  }

  if (player.cargo) {
    const countText = `${player.cargo.platinum} kg`;
    setHUDFont(ctx, ABILITY_HUD_ICONS_TEXT_WEIGHT, ABILITY_HUD_ICONS_TEXT_SIZE);
    const groupWidth = ABILITY_HUD_ICONS_WIDTH + ABILITY_HUD_ICONS_TEXT_GAP + ctx.measureText(countText).width;
    const groupLeft = hudX + totalWidth - groupWidth;

    ctx.save();

    drawStorageHUDIcon(
      ctx,
      groupLeft + ABILITY_HUD_ICONS_WIDTH / 2,
      iconLineCy,
      ABILITY_HUD_ICONS_WIDTH,
      ABILITY_HUD_ICONS_HEIGHT,
      player.color
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = ABILITY_HUD_SLOT_READY_TEXT_COLOR;
    ctx.fillText(countText, groupLeft + ABILITY_HUD_ICONS_WIDTH + ABILITY_HUD_ICONS_TEXT_GAP, iconLineCy + 1);

    ctx.restore();
  }

  ctx.restore();
}
