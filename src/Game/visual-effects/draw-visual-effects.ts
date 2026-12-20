import { drawArmorBreak } from './armor-break/draw-armor-break-visual-effect';
import { drawExplosion } from './explosion/draw-explosion-visual-effect';
import { drawRadioSignal } from './radio-signal/draw-radio-signal-visual-effect';
import { drawRebuild } from './rebuild/draw-rebuild-visual-effect';
import { drawShout } from './shout/draw-shout-visual-effect';
import { drawTeleport } from './teleport/draw-teleport-visual-effect';
import type { VisualEffect } from './visual-effect';
import { VisualEffectType } from './visual-effect-type';

export function drawVisualEffects(ctx: CanvasRenderingContext2D, visualEffects: VisualEffect[]): void {
  for (const visualEffect of visualEffects) {
    if (!visualEffect.active) {
      continue;
    }

    switch (visualEffect.type) {
      case VisualEffectType.ARMOR_BREAK:
        drawArmorBreak(ctx, visualEffect);
        break;
      case VisualEffectType.EXPLOSION:
        drawExplosion(ctx, visualEffect);
        break;
      case VisualEffectType.RADIO_SIGNAL:
        drawRadioSignal(ctx, visualEffect);
        break;
      case VisualEffectType.REBUILD:
        drawRebuild(ctx, visualEffect);
        break;
      case VisualEffectType.SHOUT:
        drawShout(ctx, visualEffect);
        break;
      case VisualEffectType.TELEPORT:
        drawTeleport(ctx, visualEffect);
        break;
    }
  }
}
