import { clamp01, drawGlow, easeOut, easeOutBack, smoothstep, withAlpha } from 'spaceship-survival-3/Game/utils';
import type { RadioSignal } from './radio-signal-visual-effect';

const RADIO_SIGNAL_COLOR = '#979ea9';
const RADIO_SIGNAL_CORE_COLOR = '#ffffff';

// The little antenna that pops out of the nose
const RADIO_SIGNAL_ANTENNA_POP_TIME = 0.12; // fraction of the duration
const RADIO_SIGNAL_ANTENNA_FADE_START = 0.85;
const RADIO_SIGNAL_ANTENNA_BASE_OFFSET = 0.65; // in ship radii, up from the centre
const RADIO_SIGNAL_ANTENNA_LENGTH = 12;
const RADIO_SIGNAL_ANTENNA_WIDTH = 1.5;
const RADIO_SIGNAL_ANTENNA_TIP_RADIUS = 2.2;
const RADIO_SIGNAL_TIP_GLOW_RADIUS = 14;
const RADIO_SIGNAL_TIP_GLOW_INTENSITY = 0.6;

// The "((•))" waves leaving the antenna tip, one pair for every pulse
const RADIO_SIGNAL_PULSE_COUNT = 3;
const RADIO_SIGNAL_PULSE_INTERVAL = 0.3; // seconds
const RADIO_SIGNAL_PULSE_START_DISTANCE = 6;
const RADIO_SIGNAL_PULSE_TRAVEL = 42;
const RADIO_SIGNAL_PULSE_HALF_SPREAD = Math.PI / 3.5;
const RADIO_SIGNAL_PULSE_MAX_WIDTH = 3.5;
const RADIO_SIGNAL_PULSE_MIN_WIDTH = 1.2;
const RADIO_SIGNAL_PULSE_CORE_WIDTH_RATIO = 0.4;
const RADIO_SIGNAL_PULSE_FADE_IN_RATE = 8;

export function drawRadioSignal(ctx: CanvasRenderingContext2D, signal: RadioSignal): void {
  const { owner } = signal;

  const t = clamp01(signal.age / signal.duration);
  const radius = owner.hitboxBoundingRadius;
  const baseY = -radius * RADIO_SIGNAL_ANTENNA_BASE_OFFSET;

  ctx.save();
  ctx.translate(owner.x, owner.y);
  ctx.lineCap = 'round';

  drawAntenna(ctx, signal, t, baseY);

  ctx.globalCompositeOperation = 'lighter';
  drawPulses(ctx, signal, baseY - RADIO_SIGNAL_ANTENNA_LENGTH);

  ctx.restore();
}

function drawAntenna(ctx: CanvasRenderingContext2D, signal: RadioSignal, t: number, baseY: number): void {
  const grow = easeOutBack(clamp01(t / RADIO_SIGNAL_ANTENNA_POP_TIME));
  const tipY = baseY - RADIO_SIGNAL_ANTENNA_LENGTH * grow;
  const alpha = 1 - smoothstep(RADIO_SIGNAL_ANTENNA_FADE_START, 1, t);

  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.lineTo(0, tipY);
  ctx.lineWidth = RADIO_SIGNAL_ANTENNA_WIDTH;
  ctx.strokeStyle = RADIO_SIGNAL_COLOR;
  ctx.stroke();

  // The tip flashes together with the pulses
  const pulse = 0.5 + 0.5 * Math.cos((signal.age / RADIO_SIGNAL_PULSE_INTERVAL) * Math.PI * 2);
  drawGlow(
    ctx,
    0,
    tipY,
    RADIO_SIGNAL_TIP_GLOW_RADIUS,
    RADIO_SIGNAL_CORE_COLOR,
    RADIO_SIGNAL_TIP_GLOW_INTENSITY * pulse
  );

  ctx.beginPath();
  ctx.arc(0, tipY, RADIO_SIGNAL_ANTENNA_TIP_RADIUS * grow, 0, Math.PI * 2);
  ctx.fillStyle = RADIO_SIGNAL_CORE_COLOR;
  ctx.fill();

  ctx.restore();
}

function drawPulses(ctx: CanvasRenderingContext2D, signal: RadioSignal, tipY: number): void {
  const pulseLifetime = signal.duration - (RADIO_SIGNAL_PULSE_COUNT - 1) * RADIO_SIGNAL_PULSE_INTERVAL;

  for (let i = 0; i < RADIO_SIGNAL_PULSE_COUNT; i++) {
    const pulseT = (signal.age - i * RADIO_SIGNAL_PULSE_INTERVAL) / pulseLifetime;
    if (pulseT <= 0 || pulseT >= 1) {
      continue;
    }

    const distance = RADIO_SIGNAL_PULSE_START_DISTANCE + RADIO_SIGNAL_PULSE_TRAVEL * easeOut(pulseT);
    const alpha = clamp01(pulseT * RADIO_SIGNAL_PULSE_FADE_IN_RATE) * (1 - pulseT);
    const width = RADIO_SIGNAL_PULSE_MAX_WIDTH - (RADIO_SIGNAL_PULSE_MAX_WIDTH - RADIO_SIGNAL_PULSE_MIN_WIDTH) * pulseT;

    for (const centerAngle of [0, Math.PI]) {
      ctx.beginPath();
      ctx.arc(
        0,
        tipY,
        distance,
        centerAngle - RADIO_SIGNAL_PULSE_HALF_SPREAD,
        centerAngle + RADIO_SIGNAL_PULSE_HALF_SPREAD
      );
      ctx.lineWidth = width;
      ctx.strokeStyle = withAlpha(RADIO_SIGNAL_COLOR, alpha);
      ctx.stroke();
      ctx.lineWidth = width * RADIO_SIGNAL_PULSE_CORE_WIDTH_RATIO;
      ctx.strokeStyle = withAlpha(RADIO_SIGNAL_CORE_COLOR, alpha);
      ctx.stroke();
    }
  }
}
