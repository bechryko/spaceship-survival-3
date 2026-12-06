import { Settings } from 'spaceship-survival-3/context';
import { AsteroidType } from 'spaceship-survival-3/Game/asteroids';
import { drawOpalShine } from 'spaceship-survival-3/Game/asteroids/level-2';
import { GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { FpsCounter } from '../create-game-state';
import { GameState, GameStatus } from '../game-state';
import { drawDebugControlKeys, drawDebugHUD, drawFps } from './draw-debug-hud';
import { drawOverlays } from './draw-overlays';
import { drawPlayerHud } from './draw-player-hud';
import { HUD_FONT_SIZE, HUD_TEXT_COLOR } from './hud-constants';
import { setHUDFont } from './hud-drawing-utils';

const ASTEROID_COUNTER_MARGIN_Y = 22;

export function drawHUD(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  settings: Settings,
  isQuickPlay: boolean,
  fpsCounter: FpsCounter | null
): void {
  if (state.status === GameStatus.PLAYING) {
    drawAsteroidCounter(ctx, state.statistics.asteroidsSpawned);
  }

  state.players.forEach(player => drawPlayerHud(ctx, player, state));

  drawObstructiveEffects(ctx, state);

  drawOverlays(ctx, state, settings, isQuickPlay);

  if (fpsCounter) {
    drawFps(ctx, fpsCounter, state.speed !== 1);
  }
  if (state.debug.hudVisible) {
    drawDebugHUD(ctx, state);
  }
  if (settings.debugMode) {
    drawDebugControlKeys(ctx, state, settings);
  }
}

function drawAsteroidCounter(ctx: CanvasRenderingContext2D, asteroidsSpawned: number): void {
  ctx.textAlign = 'center';
  ctx.fillStyle = HUD_TEXT_COLOR;
  setHUDFont(ctx, 600, HUD_FONT_SIZE);
  ctx.fillText(`Asteroids: ${asteroidsSpawned}`, GAME_WIDTH / 2, ASTEROID_COUNTER_MARGIN_Y);
}

function drawObstructiveEffects(ctx: CanvasRenderingContext2D, state: GameState): void {
  const opalAsteroids = state.asteroids.filter(asteroid => asteroid.active && asteroid.type === AsteroidType.OPAL);
  for (const asteroid of opalAsteroids) {
    drawOpalShine(ctx, asteroid, opalAsteroids.length);
  }
}
