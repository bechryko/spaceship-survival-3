import { type Rocket, RocketVariant } from './rocket-entity';
import { withAlpha } from 'spaceship-survival-3/Game/utils';

const ROCKET_FLAME_Y_OFFSET = 6;

export function drawRocket(ctx: CanvasRenderingContext2D, rocket: Rocket): void {
  const { flameTopColor, flameBottomColor, noseColor, flameWidth, flameHeight, bodyColor, finColor } =
    rocketVariantStyleMap[rocket.variant];

  ctx.save();
  ctx.translate(rocket.x, rocket.y);

  // Flame
  const flameGradient = ctx.createLinearGradient(0, ROCKET_FLAME_Y_OFFSET, 0, ROCKET_FLAME_Y_OFFSET + flameHeight);
  flameGradient.addColorStop(0, flameTopColor);
  flameGradient.addColorStop(1, flameBottomColor);
  ctx.fillStyle = flameGradient;
  ctx.beginPath();
  ctx.moveTo(-flameWidth / 2, ROCKET_FLAME_Y_OFFSET);
  ctx.lineTo(0, ROCKET_FLAME_Y_OFFSET + flameHeight);
  ctx.lineTo(flameWidth / 2, ROCKET_FLAME_Y_OFFSET);
  ctx.closePath();
  ctx.fill();

  // Fins
  ctx.fillStyle = finColor;
  ctx.beginPath();
  ctx.moveTo(-2.5, 1);
  ctx.lineTo(-6, 8);
  ctx.lineTo(-2.5, 6);
  ctx.moveTo(2.5, 1);
  ctx.lineTo(6, 8);
  ctx.lineTo(2.5, 6);
  ctx.fill();

  // Body and nose
  ctx.fillStyle = bodyColor;
  ctx.fillRect(-2.5, -8, 5, 14);
  ctx.fillStyle = noseColor;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(-2.5, -8);
  ctx.lineTo(2.5, -8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

interface RocketStyle {
  flameTopColor: string;
  flameBottomColor: string;
  noseColor: string;
  bodyColor: string;
  finColor: string;
  flameWidth: number;
  flameHeight: number;
}

const rocketVariantStyleMap: Record<RocketVariant, RocketStyle> = {
  [RocketVariant.NORMAL]: {
    flameTopColor: withAlpha('#ffdc78', 0.95),
    flameBottomColor: withAlpha('#ff5a1e', 0),
    noseColor: '#ff5435',
    bodyColor: '#e8f1f2',
    finColor: '#9db4c0',
    flameWidth: 6,
    flameHeight: 30
  },
  [RocketVariant.POWERFUL]: {
    flameTopColor: withAlpha('#ffbc78', 0.95),
    flameBottomColor: withAlpha('#ff5a1e', 0),
    noseColor: '#e80000',
    bodyColor: '#7d5d4f',
    finColor: '#270000',
    flameWidth: 10,
    flameHeight: 40
  },
  [RocketVariant.DEFROST]: {
    flameTopColor: withAlpha('#24ffe5', 0.9),
    flameBottomColor: withAlpha('#8afff3', 0),
    noseColor: '#00aeff',
    bodyColor: '#e8f1f2',
    finColor: '#9db4c0',
    flameWidth: 4,
    flameHeight: 20
  },
  [RocketVariant.BIOMASS]: {
    flameTopColor: withAlpha('#1ddc00', 0.9),
    flameBottomColor: withAlpha('#ccffc4', 0),
    noseColor: '#000000',
    bodyColor: '#007906',
    finColor: '#9bfb67',
    flameWidth: 5,
    flameHeight: 20
  }
};
