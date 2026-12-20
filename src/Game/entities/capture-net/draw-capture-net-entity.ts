import { GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { easeOut, hash, polygonPath, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { CaptureNet } from './capture-net-entity';

const CAPTURE_NET_DEPLOY_TIME = 0.3;
const CAPTURE_NET_WARNING_TIME = 0.6;
const CAPTURE_NET_BAND_TOP = -8;
const CAPTURE_NET_MESH_SPACING = 20;
const CAPTURE_NET_SAG_WIDTH = 0.75;
const CAPTURE_NET_STEEL_COLOR = '#aab4c4';
const CAPTURE_NET_DARK_COLOR = '#2b3038';
const CAPTURE_NET_KNOT_COLOR = '#d6deea';
const CAPTURE_NET_HIGHLIGHT_COLOR = '#ffffff';
const CAPTURE_NET_WARNING_COLOR = '#ff5a4d';

export function drawCaptureNet(ctx: CanvasRenderingContext2D, net: CaptureNet): void {
  const pose = getNetPose(net);

  ctx.save();
  ctx.globalAlpha *= pose.alpha;
  ctx.translate(0, pose.lift);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawMesh(ctx, net);
  drawRails(ctx, net, pose.warning);
  drawBrackets(ctx);
  drawImpacts(ctx, net);

  ctx.restore();
}

function getNetPose(net: CaptureNet): { lift: number; alpha: number; warning: number } {
  const offscreen = entityGlobalConstants.captureNet.y + entityGlobalConstants.captureNet.bandHeight + 20;
  const deploy = Math.min(1, net.age / CAPTURE_NET_DEPLOY_TIME);
  const release = net.released
    ? Math.min(1, (net.age - entityGlobalConstants.captureNet.duration) / entityGlobalConstants.captureNet.releaseTime)
    : 0;
  const untilRelease = entityGlobalConstants.captureNet.duration - net.age;
  const warning = !net.released && untilRelease < CAPTURE_NET_WARNING_TIME ? 0.5 + 0.5 * Math.sin(net.age * 28) : 0;

  return {
    lift: -(1 - easeOut(deploy)) * offscreen - release * release * offscreen,
    alpha: Math.min(1, deploy * 1.5) * (1 - release * 0.7),
    warning
  };
}

function drawMesh(ctx: CanvasRenderingContext2D, net: CaptureNet): void {
  const top = entityGlobalConstants.captureNet.y + CAPTURE_NET_BAND_TOP;
  const height = entityGlobalConstants.captureNet.bandHeight;
  const spacing = CAPTURE_NET_MESH_SPACING;
  const first = -Math.ceil(height / spacing) - 1;
  const last = Math.ceil(GAME_WIDTH / spacing) + 1;

  for (let k = first; k <= last; k++) {
    const start = k * spacing;

    // One cable leaning one way and one the other way, from the top of the band to its bottom
    strokeCable(ctx, getMeshLine(net, start, top, height, 1), 2.6);
    strokeCable(ctx, getMeshLine(net, start + height, top, height, -1), 2.6);

    // The knots where a cable of one set crosses one of the other
    ctx.fillStyle = CAPTURE_NET_KNOT_COLOR;
    for (let d = -Math.floor(height / spacing); d <= Math.floor(height / spacing); d++) {
      const crossingX = (start + (start + d * spacing) + height) / 2;
      const crossingY = top + (start + d * spacing + height - start) / 2;
      if (crossingX < -4 || crossingX > GAME_WIDTH + 4) continue;

      ctx.beginPath();
      ctx.arc(crossingX, crossingY + getSag(net, crossingX), 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = withAlpha(CAPTURE_NET_DARK_COLOR, 0.7);
      ctx.stroke();
    }
  }
}

function drawRails(ctx: CanvasRenderingContext2D, net: CaptureNet, warning: number): void {
  const top = entityGlobalConstants.captureNet.y + CAPTURE_NET_BAND_TOP;

  for (const y of [top, top + entityGlobalConstants.captureNet.bandHeight]) {
    const points: [number, number][] = [];
    for (let x = 0; x <= GAME_WIDTH; x += 20) {
      points.push([x, y + getSag(net, x)]);
    }

    strokeCable(ctx, points, 5);

    if (warning > 0) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = withAlpha(CAPTURE_NET_WARNING_COLOR, 0.8 * warning);
      ctx.beginPath();
      polygonPath(ctx, points);
      ctx.stroke();
    }
  }
}

function drawBrackets(ctx: CanvasRenderingContext2D): void {
  const top = entityGlobalConstants.captureNet.y + CAPTURE_NET_BAND_TOP - 5;
  const height = entityGlobalConstants.captureNet.bandHeight + 10;

  for (const x of [0, GAME_WIDTH]) {
    const side = x === 0 ? 1 : -1;

    ctx.beginPath();
    ctx.roundRect(x - (side === 1 ? 4 : 18), top, 22, height, 4);
    ctx.fillStyle = CAPTURE_NET_DARK_COLOR;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = withAlpha(CAPTURE_NET_STEEL_COLOR, 0.8);
    ctx.stroke();

    ctx.fillStyle = CAPTURE_NET_KNOT_COLOR;
    for (const boltY of [top + 8, top + height / 2, top + height - 8]) {
      ctx.beginPath();
      ctx.arc(x + side * 7, boltY, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawImpacts(ctx: CanvasRenderingContext2D, net: CaptureNet): void {
  for (const impact of net.impacts) {
    const t = impact.age / entityGlobalConstants.captureNet.impactDuration;
    const alpha = (1 - t) ** 1.5;
    const radius = 18 + 40 * t;

    const flash = ctx.createRadialGradient(impact.x, impact.y, 0, impact.x, impact.y, radius);
    flash.addColorStop(0, withAlpha(CAPTURE_NET_HIGHLIGHT_COLOR, 0.7 * alpha));
    flash.addColorStop(1, withAlpha(CAPTURE_NET_STEEL_COLOR, 0));
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(impact.x, impact.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = withAlpha(CAPTURE_NET_HIGHLIGHT_COLOR, alpha);
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const angle = hash(i + impact.x) * Math.PI * 2;
      ctx.moveTo(impact.x + Math.cos(angle) * radius * 0.5, impact.y + Math.sin(angle) * radius * 0.5);
      ctx.lineTo(impact.x + Math.cos(angle) * radius * 1.2, impact.y + Math.sin(angle) * radius * 1.2);
    }
    ctx.stroke();
  }
}

function getMeshLine(net: CaptureNet, startX: number, top: number, height: number, lean: 1 | -1): [number, number][] {
  const points: [number, number][] = [];

  for (let step = 0; step <= 4; step++) {
    const t = step / 4;
    const x = lean === 1 ? startX + t * height : startX - t * height;
    points.push([x, top + t * height + getSag(net, x)]);
  }

  return points;
}

function strokeCable(
  ctx: CanvasRenderingContext2D,
  points: readonly (readonly [number, number])[],
  width: number
): void {
  ctx.strokeStyle = CAPTURE_NET_DARK_COLOR;
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  polygonPath(ctx, points);
  ctx.stroke();

  ctx.strokeStyle = CAPTURE_NET_STEEL_COLOR;
  ctx.lineWidth = width;
  ctx.beginPath();
  polygonPath(ctx, points);
  ctx.stroke();

  ctx.strokeStyle = withAlpha(CAPTURE_NET_HIGHLIGHT_COLOR, 0.45);
  ctx.lineWidth = Math.max(0.8, width * 0.25);
  ctx.beginPath();
  polygonPath(
    ctx,
    points.map(([x, y]) => [x, y - width * 0.2] as const)
  );
  ctx.stroke();
}

function getSag(net: CaptureNet, x: number): number {
  const springBack = net.released
    ? Math.max(
        0,
        1 - (net.age - entityGlobalConstants.captureNet.duration) / (entityGlobalConstants.captureNet.releaseTime * 0.5)
      )
    : 1;
  let sag = 0;

  for (const held of net.held) {
    const width = held.asteroid.r * CAPTURE_NET_SAG_WIDTH;
    const bounce = 1 + 0.5 * Math.exp(-4 * held.heldFor) * Math.cos(26 * held.heldFor);
    sag += entityGlobalConstants.captureNet.sag * bounce * springBack * Math.exp(-(((x - held.x) / width) ** 2));
  }

  return sag;
}
