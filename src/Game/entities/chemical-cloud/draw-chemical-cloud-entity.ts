import { choose, lighten, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { ChemicalCloud, ChemicalPuff } from './chemical-cloud-entity';
import { getPuffRadius } from './chemical-cloud-utils';

const CHEMICAL_CLOUD_PUFF_ALPHA = 0.34;
const CHEMICAL_CLOUD_PUFF_MAX_SIZE_TIME = 0.25;

export function drawChemicalCloud(ctx: CanvasRenderingContext2D, cloud: ChemicalCloud): void {
  const isSpewing = cloud.age < cloud.duration;

  ctx.save();

  for (const puff of cloud.puffs) {
    drawPuff(ctx, puff, choose(cloud.colors, puff.seed));
  }

  // A glow at the nozzle while it spews
  if (isSpewing && cloud.owner.alive) {
    const x = cloud.owner.x;
    const y = cloud.owner.y - entityGlobalConstants.chemicalCloud.spaceshipNoseOffset;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 20);
    glow.addColorStop(0, withAlpha(lighten(cloud.colors[0], 0.75), 0.7));
    glow.addColorStop(1, withAlpha(cloud.colors[0], 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPuff(ctx: CanvasRenderingContext2D, puff: ChemicalPuff, color: string): void {
  const t = puff.age / puff.life;
  const radius = getPuffRadius(puff);
  const alpha = CHEMICAL_CLOUD_PUFF_ALPHA * Math.min(1, (1 - t) / CHEMICAL_CLOUD_PUFF_MAX_SIZE_TIME) ** 1.2;

  const body = ctx.createRadialGradient(puff.x, puff.y, 0, puff.x, puff.y, radius);
  body.addColorStop(0, withAlpha(lighten(color, 0.3), alpha * 1.3));
  body.addColorStop(0.45, withAlpha(color, alpha));
  body.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(puff.x, puff.y, radius, 0, Math.PI * 2);
  ctx.fill();
}
