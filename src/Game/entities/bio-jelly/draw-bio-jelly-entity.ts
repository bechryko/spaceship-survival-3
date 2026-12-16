import { getRadiusFromArea, hash, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { BioJelly } from './bio-jelly-entity';

const JELLY_CORE_COLOR = '#308b0e';
const JELLY_EDGE_COLOR = '#034b13';
const JELLY_SHINE_COLOR = '#adff96';
const JELLY_OUTLINE_CORNERS = 36;

const JELLY_BUBBLE_PER_AREA = 1800;
const JELLY_BUBBLE_FILL_COLOR = '#adff96';
const JELLY_BUBBLE_OUTLINE_COLOR = '#7aff55';

export function drawBioJelly(ctx: CanvasRenderingContext2D, jelly: BioJelly): void {
  const { fadeInTime, dissolveTime } = entityGlobalConstants.bioJelly;

  const dissolve = jelly.dissolvingFor === undefined ? 0 : jelly.dissolvingFor / dissolveTime;
  const radius = getRadiusFromArea(jelly.shownArea) * (1 - 0.4 * dissolve);
  const alpha = Math.min(1, jelly.age / fadeInTime) * (1 - dissolve);

  if (radius < 1 || alpha <= 0) {
    return;
  }

  const outline = getOutline(jelly, radius);

  ctx.save();
  ctx.globalAlpha *= alpha;

  // The body: clearer in the middle, thicker toward the edge, like a gel
  const body = ctx.createRadialGradient(
    jelly.x - radius * 0.2,
    jelly.y - radius * 0.25,
    radius * 0.1,
    jelly.x,
    jelly.y,
    radius * 1.05
  );
  body.addColorStop(0, withAlpha(JELLY_CORE_COLOR, 0.5));
  body.addColorStop(0.6, withAlpha(JELLY_CORE_COLOR, 0.7));
  body.addColorStop(1, withAlpha(JELLY_EDGE_COLOR, 0.9));
  ctx.beginPath();
  outline.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = withAlpha(JELLY_EDGE_COLOR, 0.75);
  ctx.stroke();

  // Bubbles and specks drifting slowly inside it, kept in the cloud
  ctx.save();
  ctx.clip();
  const bubbleCount = jelly.area / JELLY_BUBBLE_PER_AREA;
  for (let i = 0; i < bubbleCount; i++) {
    const angle = hash(i) * Math.PI * 2 + jelly.age * (0.15 + 0.1 * hash(i + 3));
    const distance = radius * (0.15 + 0.7 * hash(i * 2.1));
    const x = jelly.x + Math.cos(angle) * distance;
    const y = jelly.y + Math.sin(angle) * distance - ((jelly.age * (6 + 8 * hash(i * 5.3))) % (radius * 0.4));
    const size = 2 + 7 * hash(i * 3.7);

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(JELLY_BUBBLE_FILL_COLOR, 0.1 + 0.12 * hash(i * 1.3));
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = withAlpha(JELLY_BUBBLE_OUTLINE_COLOR, 0.35);
    ctx.stroke();
  }
  ctx.restore();

  // The shine on the upper left
  ctx.beginPath();
  ctx.arc(jelly.x, jelly.y, radius * 0.78, Math.PI * 1.12, Math.PI * 1.55);
  ctx.lineWidth = Math.max(2, radius * 0.07);
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(JELLY_SHINE_COLOR, 0.4);
  ctx.stroke();

  ctx.restore();
}

/** The wobbly edge of the cloud: a circle whose radius wavers in a few slow waves. */
function getOutline(jelly: BioJelly, radius: number): [number, number][] {
  return Array.from({ length: JELLY_OUTLINE_CORNERS }, (_, i) => {
    const angle = (i / JELLY_OUTLINE_CORNERS) * Math.PI * 2;
    const wobble =
      1 +
      0.05 * Math.sin(3 * angle + jelly.age * 1.3) +
      0.035 * Math.sin(5 * angle - jelly.age * 1.9 + 1) +
      0.02 * Math.sin(8 * angle + jelly.age * 2.7);

    return [jelly.x + Math.cos(angle) * radius * wobble, jelly.y + Math.sin(angle) * radius * wobble];
  });
}
