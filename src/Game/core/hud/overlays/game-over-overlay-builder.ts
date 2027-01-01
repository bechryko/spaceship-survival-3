import { Settings } from 'spaceship-survival-3/context';
import { calculateScore } from 'spaceship-survival-3/Game/utils';
import { menuKeybinds } from 'spaceship-survival-3/Menu/menu-keybinds';
import { GameState } from '../../game-state';
import { HUD_TEXT_COLOR } from '../hud-constants';
import { OverlayBuilder } from './overlay-builder';
import { overlayConstants } from './overlay-constants';
import { OverlaySection } from './overlay-section';

export class GameOverOverlayBuilder extends OverlayBuilder {
  constructor(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    private readonly settings: Settings,
    private readonly isQuickPlay: boolean
  ) {
    super(ctx, state);
  }

  public override buildOverlaySections(): OverlaySection[] {
    this.ctx.save();
    const title = this.buildTextSection(
      'Game Over!',
      700,
      overlayConstants.gameStatusText.fontSize,
      overlayConstants.gameStatusText.height,
      null,
      HUD_TEXT_COLOR
    );

    const { statistics } = this.state;

    const controlTextSection = this.isQuickPlay
      ? this.buildTextSection(
          `Press ${this.settings.controls.restart} to restart!`,
          400,
          overlayConstants.hint.fontSize,
          overlayConstants.hint.height,
          null,
          overlayConstants.mutedTextColor
        )
      : this.buildTextSection(
          `Press ${this.settings.controls.restart} to restart, ${this.settings.controls.menuBack} to go back to\nspaceship selection or ${menuKeybinds.backToMainMenu} to exit to the menu!`,
          400,
          overlayConstants.hint.fontSize,
          overlayConstants.hint.height,
          400,
          overlayConstants.mutedTextColor
        );

    const time = Number(statistics.time.toFixed(1));
    const minutes = Math.floor(time / 60);
    const seconds = time - minutes * 60;
    const timeText = time >= 120 ? `${minutes}m ${Math.round(seconds)}s` : `${seconds.toFixed(1)}s`;

    const statSections: Array<[string, string]> = [
      ['Time survived', timeText],
      ['Total asteroids', `${statistics.asteroidsSpawned}`],
      ['Asteroids destroyed', `${statistics.asteroidsDestroyed}`]
    ];
    if (this.state.statistics.giftsCollected > 0) {
      statSections.push(['Gifts collected', `${this.state.statistics.giftsCollected}`]);
    }

    this.ctx.restore();

    return [
      title,
      this.buildStatsSection(statSections),
      this.buildScoreSection('Total score', calculateScore(this.state), this.state.highscore),
      controlTextSection
    ];
  }
}
