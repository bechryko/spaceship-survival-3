import type { Settings } from 'spaceship-survival-3/context';
import { AsteroidType } from 'spaceship-survival-3/Game/asteroids';
import { drawOpalShine } from 'spaceship-survival-3/Game/asteroids/level-2';
import { GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import type { FpsCounter } from '../create-game-state';
import { type GameState, GameStatus } from '../game-state';
import { drawDebugControlKeys, drawDebugHUD, drawFps } from './draw-debug-hud';
import { drawPlayerHud } from './draw-player-hud';
import { drawGlassPanel } from './hud-drawing-utils';
import { drawOverlaySections, GameOverOverlayBuilder, PausedOverlayBuilder } from './overlays';

export function drawHUD(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  settings: Settings,
  isQuickPlay: boolean,
  fpsCounter: FpsCounter | null
): void {
  // Asteroid counter
  if (state.status !== GameStatus.OVER) {
    drawAsteroidCounter(ctx, state.statistics.asteroidsSpawned);
  }

  // Player HUDs
  state.players.forEach(player => drawPlayerHud(ctx, player, state));

  // Obstructive effects
  drawObstructiveEffects(ctx, state);

  // Overlays
  if (state.status === GameStatus.OVER) {
    drawOverlaySections(ctx, new GameOverOverlayBuilder(ctx, state, settings, isQuickPlay).buildOverlaySections());
  } else if (state.status === GameStatus.PAUSED) {
    drawOverlaySections(ctx, new PausedOverlayBuilder(ctx, state, settings, isQuickPlay).buildOverlaySections());
  }

  // Debug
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

const ASTEROID_COUNTER_MARGIN_Y = 10;
const ASTEROID_COUNTER_WIDTH = 180;
const ASTEROID_COUNTER_HEIGHT = 40;
const ASTEROID_COUNTER_BORDER_RADIUS = 14;

function drawAsteroidCounter(ctx: CanvasRenderingContext2D, asteroidsSpawned: number): void {
  const cx = GAME_WIDTH / 2;

  drawGlassPanel(
    ctx,
    cx,
    ASTEROID_COUNTER_MARGIN_Y + ASTEROID_COUNTER_HEIGHT / 2,
    ASTEROID_COUNTER_WIDTH,
    ASTEROID_COUNTER_HEIGHT,
    `Asteroids: ${asteroidsSpawned}`,
    {
      borderRadius: ASTEROID_COUNTER_BORDER_RADIUS
    }
  );
}

function drawObstructiveEffects(ctx: CanvasRenderingContext2D, state: GameState): void {
  const opalAsteroids = state.asteroids.filter(
    asteroid => asteroid.active && asteroid.type === AsteroidType.OPAL && !asteroid.disabled
  );
  for (const asteroid of opalAsteroids) {
    drawOpalShine(ctx, asteroid, opalAsteroids.length);
  }
}
