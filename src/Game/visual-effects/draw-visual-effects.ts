import { drawExplosion } from './explosion/draw-explosion-visual-effect';
import { drawShout } from './shout/draw-shout-visual-effect';
import type { VisualEffect } from './visual-effect';
import { VisualEffectType } from './visual-effect-type';

export function drawVisualEffects(ctx: CanvasRenderingContext2D, visualEffects: VisualEffect[]): void {
  for (const visualEffect of visualEffects) {
    if (!visualEffect.active) {
      continue;
    }

    switch (visualEffect.type) {
      case VisualEffectType.EXPLOSION:
        drawExplosion(ctx, visualEffect);
        break;
      case VisualEffectType.SHOUT:
        drawShout(ctx, visualEffect);
        break;
    }
  }
}
