import { Settings } from 'spaceship-survival-3/context';
import { menuKeybinds } from 'spaceship-survival-3/Menu/menu-keybinds';
import { GameState } from '../../game-state';
import { HUD_TEXT_COLOR } from '../hud-constants';
import { OverlayBuilder } from './overlay-builder';
import { overlayConstants } from './overlay-constants';
import { OverlaySection } from './overlay-section';

export class PausedOverlayBuilder extends OverlayBuilder {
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
      'Paused!',
      700,
      overlayConstants.gameStatusText.fontSize,
      overlayConstants.gameStatusText.height,
      null,
      HUD_TEXT_COLOR
    );

    const controlTextSection = this.isQuickPlay
      ? this.buildTextSection(
          `Press ${menuKeybinds.backToMainMenu} to exit to the menu!`,
          400,
          overlayConstants.hint.fontSize,
          overlayConstants.hint.height,
          null,
          overlayConstants.mutedTextColor
        )
      : this.buildTextSection(
          `Press ${menuKeybinds.backToMainMenu} to exit to the menu or\n${this.settings.controls.menuBack} to go back to spaceship selection!`,
          400,
          overlayConstants.hint.fontSize,
          overlayConstants.hint.height,
          300,
          overlayConstants.mutedTextColor
        );

    this.ctx.restore();

    return [title, controlTextSection];
  }
}
