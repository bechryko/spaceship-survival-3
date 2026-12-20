import { lighten, withAlpha } from 'spaceship-survival-3/Game/utils';

const ABILITY_HUD_KNOWLEDGE_OUTLINE_COLOR = withAlpha('#000000', 0.4);
const ABILITY_HUD_KNOWLEDGE_DETAIL_COLOR = withAlpha('#ffffff', 0.4);

export function drawKnowledgeBookHUDIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  color: string
): void {
  const top = cy - height / 2;
  const bottom = cy + height / 2;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1;

  // The two pages, mirrored around the spine. The outer edges curve a little, like a book lying open.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, top + 2);
    ctx.quadraticCurveTo(cx + side * width * 0.28, top - 1, cx + side * (width / 2), top + 1.5);
    ctx.lineTo(cx + side * (width / 2), bottom - 2);
    ctx.quadraticCurveTo(cx + side * width * 0.28, bottom - 5, cx, bottom - 1);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = ABILITY_HUD_KNOWLEDGE_OUTLINE_COLOR;
    ctx.stroke();

    // Two short lines of text on the page
    ctx.beginPath();
    for (const y of [top + 4.5, top + 8]) {
      ctx.moveTo(cx + side * 3, y);
      ctx.lineTo(cx + side * (width / 2 - 2.5), y);
    }
    ctx.strokeStyle = ABILITY_HUD_KNOWLEDGE_DETAIL_COLOR;
    ctx.stroke();
  }

  // Spine
  ctx.beginPath();
  ctx.moveTo(cx, top + 2);
  ctx.lineTo(cx, bottom - 1);
  ctx.strokeStyle = ABILITY_HUD_KNOWLEDGE_OUTLINE_COLOR;
  ctx.stroke();

  ctx.restore();
}

const ABILITY_HUD_STORAGE_CORNER_CUT = 3;
const ABILITY_HUD_STORAGE_END_WIDTH = 3.5;
const ABILITY_HUD_STORAGE_WINDOW_SIZE = 7.5;
const ABILITY_HUD_STORAGE_OUTLINE_COLOR = withAlpha('#000000', 0.4);
const ABILITY_HUD_STORAGE_DETAIL_COLOR = withAlpha('#ffffff', 0.4);
const ABILITY_HUD_STORAGE_WINDOW_COLOR = withAlpha('#000000', 0.55);
const ABILITY_HUD_STORAGE_ORE_COLOR = withAlpha('#ffffff', 0.8);

export function drawStorageHUDIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  color: string
): void {
  const halfWidth = width / 2;
  const halfHeight = height / 2 - 0.5;
  const left = cx - halfWidth;
  const right = cx + halfWidth;
  const top = cy - halfHeight;
  const bottom = cy + halfHeight;
  const cut = ABILITY_HUD_STORAGE_CORNER_CUT;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1;

  // The container, with its four corners cut off
  ctx.beginPath();
  ctx.moveTo(left + cut, top);
  ctx.lineTo(right - cut, top);
  ctx.lineTo(right, top + cut);
  ctx.lineTo(right, bottom - cut);
  ctx.lineTo(right - cut, bottom);
  ctx.lineTo(left + cut, bottom);
  ctx.lineTo(left, bottom - cut);
  ctx.lineTo(left, top + cut);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = ABILITY_HUD_STORAGE_OUTLINE_COLOR;
  ctx.stroke();

  // The seams that set the two end sections apart from the middle
  ctx.beginPath();
  for (const side of [-1, 1]) {
    const x = cx + side * (halfWidth - ABILITY_HUD_STORAGE_END_WIDTH);
    ctx.moveTo(x, top + 0.5);
    ctx.lineTo(x, bottom - 0.5);
  }
  ctx.stroke();

  // A light line along the top edge
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth + ABILITY_HUD_STORAGE_END_WIDTH + 1.5, top + 2);
  ctx.lineTo(cx + halfWidth - ABILITY_HUD_STORAGE_END_WIDTH - 1.5, top + 2);
  ctx.strokeStyle = ABILITY_HUD_STORAGE_DETAIL_COLOR;
  ctx.stroke();

  // The window
  const windowHalf = ABILITY_HUD_STORAGE_WINDOW_SIZE / 2;
  ctx.beginPath();
  ctx.roundRect(
    cx - windowHalf,
    cy - windowHalf + 0.75,
    ABILITY_HUD_STORAGE_WINDOW_SIZE,
    ABILITY_HUD_STORAGE_WINDOW_SIZE,
    1.5
  );
  ctx.fillStyle = ABILITY_HUD_STORAGE_WINDOW_COLOR;
  ctx.fill();
  ctx.strokeStyle = ABILITY_HUD_STORAGE_DETAIL_COLOR;
  ctx.stroke();

  // A chunk of asteroid ore inside it
  const oreY = cy + 0.75;
  ctx.beginPath();
  ctx.moveTo(cx - 1.9, oreY + 1.7);
  ctx.lineTo(cx - 2.2, oreY - 0.3);
  ctx.lineTo(cx - 0.6, oreY - 1.9);
  ctx.lineTo(cx + 1.4, oreY - 1.5);
  ctx.lineTo(cx + 2.2, oreY + 0.2);
  ctx.lineTo(cx + 1.2, oreY + 1.9);
  ctx.closePath();
  ctx.fillStyle = ABILITY_HUD_STORAGE_ORE_COLOR;
  ctx.fill();

  ctx.restore();
}

const BIOMASS_HUD_ICON_DESIGN_WIDTH = 24; // the size it is designed in; it is scaled to the size asked for
const BIOMASS_HUD_ICON_DESIGN_HEIGHT = 17;
const BIOMASS_HUD_ICON_LEAF_COLOR = '#5ad26f';
const BIOMASS_HUD_ICON_LEAF_SHADE_COLOR = '#3fb556';
const BIOMASS_HUD_ICON_STEM_COLOR = '#2b7a39';
const BIOMASS_HUD_ICON_OUTLINE_COLOR = withAlpha('#000000', 0.4);
const BIOMASS_HUD_ICON_DETAIL_COLOR = withAlpha('#ffffff', 0.4);

export function drawBiomassHUDIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(width / BIOMASS_HUD_ICON_DESIGN_WIDTH, height / BIOMASS_HUD_ICON_DESIGN_HEIGHT);
  ctx.lineWidth = 1;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // The stem
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, 1.5);
  ctx.lineWidth = 2;
  ctx.strokeStyle = BIOMASS_HUD_ICON_STEM_COLOR;
  ctx.stroke();
  ctx.lineWidth = 1;

  drawBiomassHUDIconLeaf(ctx, BIOMASS_HUD_ICON_LEAF_COLOR);
  ctx.scale(-1, 1);
  drawBiomassHUDIconLeaf(ctx, BIOMASS_HUD_ICON_LEAF_SHADE_COLOR);

  ctx.restore();
}

/** One leaf of the sprout, pointing up and out to the left, with a vein. The right one is this, flipped. */
function drawBiomassHUDIconLeaf(ctx: CanvasRenderingContext2D, color: string): void {
  ctx.beginPath();
  ctx.moveTo(-0.6, 3.5);
  ctx.bezierCurveTo(-1, -4.5, -6, -8.2, -11, -7);
  ctx.bezierCurveTo(-10.6, -1, -6, 3.8, -0.6, 3.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = BIOMASS_HUD_ICON_OUTLINE_COLOR;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-1.4, 2.4);
  ctx.quadraticCurveTo(-4.5, -1.2, -9, -5.6);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = BIOMASS_HUD_ICON_DETAIL_COLOR;
  ctx.stroke();
  ctx.lineWidth = 1;
}

const LIGHTNING_HUD_ICON_DESIGN_WIDTH = 24;
const LIGHTNING_HUD_ICON_DESIGN_HEIGHT = 17;
const LIGHTNING_HUD_ICON_COLOR = '#7b86ff';
const LIGHTNING_HUD_ICON_OUTLINE_COLOR = '#220062';
const LIGHTNING_HUD_ICON_HIGHLIGHT_COLOR = '#ffffff';
const LIGHTNING_HUD_ICON_LIGHT_AMOUNT = 0.45;

export function drawElectricityHUDIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(width / LIGHTNING_HUD_ICON_DESIGN_WIDTH, height / LIGHTNING_HUD_ICON_DESIGN_HEIGHT);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // The bolt: lighter at the top, the color at the bottom
  const body = ctx.createLinearGradient(0, -8.2, 0, 8.2);
  body.addColorStop(0, lighten(LIGHTNING_HUD_ICON_COLOR, LIGHTNING_HUD_ICON_LIGHT_AMOUNT));
  body.addColorStop(1, LIGHTNING_HUD_ICON_COLOR);
  ctx.beginPath();
  ctx.moveTo(3.4, -8.5);
  ctx.lineTo(-5.2, 1.2);
  ctx.lineTo(-0.6, 1.2);
  ctx.lineTo(-3.8, 8.5);
  ctx.lineTo(5.8, -2.4);
  ctx.lineTo(1.1, -2.4);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = withAlpha(LIGHTNING_HUD_ICON_OUTLINE_COLOR, 0.4);
  ctx.stroke();

  // A light line along the upper left edge of the bolt
  ctx.beginPath();
  ctx.moveTo(2.8, -6.6);
  ctx.lineTo(-3.4, 0.2);
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = withAlpha(LIGHTNING_HUD_ICON_HIGHLIGHT_COLOR, 0.5);
  ctx.stroke();

  ctx.restore();
}
