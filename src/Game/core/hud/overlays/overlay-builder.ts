import { fillMultilineText } from 'spaceship-survival-3/Game/utils';
import type { GameState } from '../../game-state';
import { HUD_FONT_SIZE, HUD_TEXT_COLOR } from '../hud-constants';
import { setHUDFont } from '../hud-drawing-utils';
import { overlayConstants } from './overlay-constants';
import type { OverlaySection } from './overlay-section';

const OVERLAY_STAT_ROW_HEIGHT = 28;
const OVERLAY_STAT_LABEL_VALUE_MIN_GAP = 48;
const OVERLAY_SCORE_LABEL_SIZE = 14;
const OVERLAY_SCORE_LABEL_HEIGHT = 18;
const OVERLAY_SCORE_VALUE_SIZE = 56;
const OVERLAY_SCORE_LABEL_VALUE_GAP = 4;

const OVERLAY_NEW_HIGHSCORE_COLOR = '#ffd166';
const OVERLAY_SCORE_NOTE_GAP = 4;
const OVERLAY_SCORE_NOTE_HEIGHT = 24;
const OVERLAY_SCORE_COLOR = '#cfe3ff';

export abstract class OverlayBuilder {
  constructor(
    protected readonly ctx: CanvasRenderingContext2D,
    protected readonly state: GameState
  ) {}

  public abstract buildOverlaySections(): OverlaySection[];

  protected buildTextSection(
    text: string,
    weight: number,
    size: number,
    height: number,
    width: number | null,
    color: string
  ): OverlaySection {
    setHUDFont(this.ctx, weight, size);

    return {
      minWidth: width ?? this.ctx.measureText(text).width,
      height,
      draw: (x, y, width) => {
        setHUDFont(this.ctx, weight, size);
        this.ctx.fillStyle = color;
        this.ctx.textAlign = 'center';
        fillMultilineText(this.ctx, text, x + width / 2, y + height / 2);
      }
    };
  }

  protected buildStatsSection(rows: Array<[string, string]>): OverlaySection {
    setHUDFont(this.ctx, 400, HUD_FONT_SIZE);
    const labelWidth = Math.max(...rows.map(([label]) => this.ctx.measureText(label).width));
    setHUDFont(this.ctx, 700, HUD_FONT_SIZE);
    const valueWidth = Math.max(...rows.map(([, value]) => this.ctx.measureText(value).width));

    return {
      minWidth: labelWidth + OVERLAY_STAT_LABEL_VALUE_MIN_GAP + valueWidth,
      height: rows.length * OVERLAY_STAT_ROW_HEIGHT,
      draw: (x, y, width) => {
        rows.forEach(([label, value], i) => {
          const centerY = y + i * OVERLAY_STAT_ROW_HEIGHT + OVERLAY_STAT_ROW_HEIGHT / 2;

          this.ctx.textAlign = 'left';
          setHUDFont(this.ctx, 400, HUD_FONT_SIZE);
          this.ctx.fillStyle = overlayConstants.mutedTextColor;
          this.ctx.fillText(label, x, centerY);

          this.ctx.textAlign = 'right';
          setHUDFont(this.ctx, 700, HUD_FONT_SIZE);
          this.ctx.fillStyle = HUD_TEXT_COLOR;
          this.ctx.fillText(value, x + width, centerY);
        });
      }
    };
  }

  protected buildScoreSection(label: string, score: number, highscore: number): OverlaySection {
    const labelText = label.toUpperCase();
    const isHighscore = score > highscore;
    const noteWeight = isHighscore ? 700 : 400;
    const noteText = isHighscore ? 'New highscore!' : `Highscore: ${highscore}`;

    setHUDFont(this.ctx, 500, OVERLAY_SCORE_LABEL_SIZE);
    const labelWidth = this.ctx.measureText(labelText).width;
    setHUDFont(this.ctx, 700, OVERLAY_SCORE_VALUE_SIZE);
    const valueWidth = this.ctx.measureText(String(score)).width;
    setHUDFont(this.ctx, noteWeight, HUD_FONT_SIZE);
    const noteWidth = this.ctx.measureText(noteText).width;

    return {
      minWidth: Math.max(labelWidth, valueWidth, noteWidth),
      height:
        OVERLAY_SCORE_LABEL_HEIGHT +
        OVERLAY_SCORE_LABEL_VALUE_GAP +
        OVERLAY_SCORE_VALUE_SIZE +
        OVERLAY_SCORE_NOTE_GAP +
        OVERLAY_SCORE_NOTE_HEIGHT,
      draw: (x, y, width) => {
        const centerX = x + width / 2;
        this.ctx.textAlign = 'center';

        setHUDFont(this.ctx, 500, OVERLAY_SCORE_LABEL_SIZE);
        this.ctx.fillStyle = overlayConstants.mutedTextColor;
        this.ctx.fillText(labelText, centerX, y + OVERLAY_SCORE_LABEL_HEIGHT / 2);

        const valueTop = y + OVERLAY_SCORE_LABEL_HEIGHT + OVERLAY_SCORE_LABEL_VALUE_GAP;
        setHUDFont(this.ctx, 700, OVERLAY_SCORE_VALUE_SIZE);
        this.ctx.fillStyle = OVERLAY_SCORE_COLOR;
        this.ctx.fillText(String(score), centerX, valueTop + OVERLAY_SCORE_VALUE_SIZE / 2);

        const noteTop = valueTop + OVERLAY_SCORE_VALUE_SIZE + OVERLAY_SCORE_NOTE_GAP;
        setHUDFont(this.ctx, noteWeight, HUD_FONT_SIZE);
        this.ctx.fillStyle = isHighscore ? OVERLAY_NEW_HIGHSCORE_COLOR : overlayConstants.mutedTextColor;
        this.ctx.fillText(noteText, centerX, noteTop + OVERLAY_SCORE_NOTE_HEIGHT / 2);
      }
    };
  }
}
