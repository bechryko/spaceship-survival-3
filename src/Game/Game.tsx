import './Game.css';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { useSettings } from 'spaceship-survival-3/context';
import { forceRedirect, Page, useCustomNavigation } from 'spaceship-survival-3/hooks';
import { Highscores, loadHighscores, saveHighscores } from 'spaceship-survival-3/localstorage';
import { menuKeybinds } from 'spaceship-survival-3/Menu/menu-keybinds';
import { drawAsteroids, tickAsteroids } from './asteroids';
import { drawBackground, tickStars } from './background';
import { createFpsCounter, createGameState, drawHUD, GameStatus, PlayerLoadoutConfig, tickFps } from './core';
import { drawEntities, tickEntities } from './entities';
import { GameConfig } from './game-config';
import { drawGlobalEffects, tickGlobalEffects } from './global-effects';
import { drawInterruption, handleInterruptionKeyDown } from './interruptions';
import { abilityProfiles, activateAbility, drawSpaceships, tickSpaceships, type AbilityClass } from './spaceships';
import { calculateScore, collectPlayerControls, countIf, forEachAbility, initCanvas } from './utils';
import { drawVisualEffects, tickVisualEffects } from './visual-effects';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function checkGameConfigAndLoadout(gameConfig?: GameConfig, navigationState?: any): boolean {
  if (!gameConfig || !navigationState?.players) {
    return false;
  }
  const players = Number(navigationState.players);

  if (navigationState?.quickPlay) {
    return true;
  }

  const doPlayersHaveSpaceship =
    players === 1
      ? Boolean(navigationState?.spaceshipIds?.[0])
      : Boolean(navigationState?.spaceshipIds?.[0] && navigationState?.spaceshipIds?.[1]);
  const hasSpecialAbilityOrNeedsNone = (playerIndex: number) =>
    Boolean(navigationState?.specialAbilityIds?.[playerIndex]) ||
    Boolean(abilityProfiles[navigationState?.spaceshipIds?.[playerIndex] as AbilityClass]?.startsWithoutSpecialAbility);
  const doPlayersHaveSpecialAbility =
    players === 1
      ? hasSpecialAbilityOrNeedsNone(0)
      : hasSpecialAbilityOrNeedsNone(0) && hasSpecialAbilityOrNeedsNone(1);

  if (!gameConfig.loadoutSelection?.skipSpecialAbility) {
    if (!doPlayersHaveSpaceship || !doPlayersHaveSpecialAbility) {
      return false;
    }
  } else {
    if (!doPlayersHaveSpaceship) {
      return false;
    }
  }

  return true;
}

const DEBUG_EXTRA_FAST_GAME_SPEED = 5;
const DEBUG_FAST_GAME_SPEED = 2;
const DEBUG_SLOW_GAME_SPEED = 0.25;
const DEBUG_EXTRA_SLOW_GAME_SPEED = 0.1;
const DEBUG_EXTRA_EXTRA_SLOW_GAME_SPEED = 0.04;

export default function Game() {
  const navigationState = useLocation().state;
  const isQuickPlay = Boolean(navigationState?.quickPlay);
  const playerLoadoutConfig: PlayerLoadoutConfig = useMemo(
    () =>
      isQuickPlay
        ? {
            players: navigationState?.players,
            isQuickPlay
          }
        : {
            players: navigationState?.players,
            isQuickPlay,
            abilityClasses: navigationState?.spaceshipIds,
            specialAbilityIds: navigationState?.specialAbilityIds
          },
    [isQuickPlay, navigationState]
  );
  const gameConfig = navigationState?.gameConfig as GameConfig;

  if (!checkGameConfigAndLoadout(gameConfig, navigationState)) {
    forceRedirect(Page.SPACESHIP_SELECTION);
  }

  const { settings } = useSettings();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fpsCounter] = useState(() => createFpsCounter());
  const [gameState, setGameState] = useState(() => createGameState(gameConfig, playerLoadoutConfig, settings));
  const stateRef = useRef(gameState);
  const navigate = useCustomNavigation();

  useEffect(() => {
    stateRef.current = gameState;

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    initCanvas(canvas, settings);

    const playerControlKeys = collectPlayerControls(stateRef.current.players);
    const allControlKeys = [
      ...playerControlKeys,
      menuKeybinds.backToMainMenu,
      settings.controls.menuBack,
      settings.controls.pauseResume,
      settings.controls.restart,
      ...Object.values(settings.controls.debug)
    ];

    // ----- Input -----
    const onKeyDown = (event: KeyboardEvent) => {
      const state = stateRef.current;
      if (allControlKeys.includes(event.code)) {
        event.preventDefault();
      }

      if (event.code === menuKeybinds.backToMainMenu) {
        if ([GameStatus.PAUSED, GameStatus.OVER].includes(state.status)) {
          navigate(Page.MENU);
        }
      }

      if (event.code === settings.controls.menuBack) {
        if ([GameStatus.PAUSED, GameStatus.OVER].includes(state.status) && !isQuickPlay) {
          navigate(Page.SPACESHIP_SELECTION, navigationState);
        }
      }

      if (event.code === settings.controls.pauseResume) {
        if (state.status === GameStatus.PLAYING) {
          state.status = GameStatus.PAUSED;
        } else if (state.status === GameStatus.PAUSED) {
          state.status = GameStatus.PLAYING;
        }
      }

      if (event.code === settings.controls.restart) {
        if (state.status === GameStatus.OVER) {
          setGameState(createGameState(gameConfig, playerLoadoutConfig, settings, GameStatus.PLAYING));
        }
      }

      if (state.status === GameStatus.INTERRUPTED) {
        handleInterruptionKeyDown(event, state);
      } else if (state.status === GameStatus.PLAYING) {
        state.players.forEach(player => {
          const playerControls = player.controls;
          const playerAbilities = player.abilities;

          if (event.code === playerControls.leftKeyCode) {
            playerControls.left = true;
          }
          if (event.code === playerControls.rightKeyCode) {
            playerControls.right = true;
          }

          forEachAbility(abilityIdx => {
            const abilityProfile = playerAbilities.profile[abilityIdx];
            const ability = playerAbilities[abilityIdx];

            activateAbility(player, state, event.code, ability, abilityProfile);
          });

          if (playerAbilities.special) {
            const specialAbility = playerAbilities.r;
            const specialAbilityProfile = playerAbilities.specialProfile!;

            activateAbility(player, state, event.code, specialAbility, specialAbilityProfile);
          }
        });
      }

      if (settings.debugMode) {
        switch (event.code) {
          case settings.controls.debug.toggleHud:
            state.debug.hudVisible = !state.debug.hudVisible;
            break;
          case settings.controls.debug.toggleKeys:
            state.debug.keysVisible = !state.debug.keysVisible;
            break;
          case settings.controls.debug.toggleAsteroidDebug:
            state.debug.asteroidDebug = !state.debug.asteroidDebug;
            break;
          case settings.controls.debug.extraFastGameSpeed:
            state.speed = DEBUG_EXTRA_FAST_GAME_SPEED;
            break;
          case settings.controls.debug.fastGameSpeed:
            state.speed = DEBUG_FAST_GAME_SPEED;
            break;
          case settings.controls.debug.normalGameSpeed:
            state.speed = 1;
            break;
          case settings.controls.debug.slowGameSpeed:
            state.speed = DEBUG_SLOW_GAME_SPEED;
            break;
          case settings.controls.debug.extraSlowGameSpeed:
            state.speed = DEBUG_EXTRA_SLOW_GAME_SPEED;
            break;
          case settings.controls.debug.extraExtraSlowGameSpeed:
            state.speed = DEBUG_EXTRA_EXTRA_SLOW_GAME_SPEED;
            break;
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      stateRef.current.players.forEach(player => {
        const playerControls = player.controls;
        const playerAbilities = player.abilities;

        if (event.code === playerControls.leftKeyCode) {
          playerControls.left = false;
        }

        if (event.code === playerControls.rightKeyCode) {
          playerControls.right = false;
        }

        forEachAbility(ability => {
          if (event.code === playerAbilities[ability].key) {
            playerAbilities[ability].isPressed = false;
          }
        }, true);
      });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // ----- Update -----
    const update = (deltaTime: number) => {
      const originalDeltaTime = deltaTime;
      const state = stateRef.current;
      deltaTime *= state.speed;
      state.statistics.time += deltaTime;

      tickFps(fpsCounter, originalDeltaTime);
      if (!settings.disableBackgroundAnimations) {
        tickStars(state.visual.stars, deltaTime);
      }
      tickSpaceships(state, deltaTime);
      tickEntities(state, deltaTime);
      const hit = tickAsteroids(state, deltaTime);
      if (hit && countIf(state.players, player => player.alive) === 0) {
        state.status = GameStatus.OVER;
        const score = calculateScore(state);

        if (score > state.highscore) {
          const highscores: Highscores = {
            ...loadHighscores(state.mode)
          };
          highscores[state.players.length === 1 ? 'single' : 'multi'] = score;
          saveHighscores(highscores, state.mode);
        }
      }
      tickVisualEffects(state, deltaTime);
      tickGlobalEffects(state, deltaTime);
    };

    const draw = () => {
      const state = stateRef.current;
      const { time } = state.statistics;

      drawBackground(ctx, state);
      drawAsteroids(ctx, state);
      drawEntities(ctx, state.entities, time);
      drawSpaceships(ctx, state.players, time);
      drawVisualEffects(ctx, state.visualEffects);
      drawGlobalEffects(ctx, state);
      drawHUD(ctx, state, settings, isQuickPlay, settings.showFps ? fpsCounter : null);
      drawInterruption(ctx, state);
    };

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const deltaTime = Math.min((now - last) / 1000, 0.05);
      last = now;

      const isPaused = stateRef.current.status !== GameStatus.PLAYING;

      if (!isPaused) {
        update(deltaTime);
      }
      draw();

      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [fpsCounter, gameConfig, gameState, playerLoadoutConfig, isQuickPlay, navigate, navigationState, settings]);

  return <canvas id="game-canvas" ref={canvasRef} />;
}
