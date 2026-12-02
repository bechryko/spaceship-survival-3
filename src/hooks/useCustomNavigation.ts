import { NavigateOptions, useNavigate } from 'react-router';
import { basename } from 'spaceship-survival-3/basename';
import { GameConfig } from 'spaceship-survival-3/Game/game-config';

export enum Page {
  MENU = '/menu',
  HANDBOOK = '/handbook',
  SETTINGS = '/menu/settings',
  DEVELOPMENT_MENU = '/menu/dev',
  QUICK_PLAY_SELECT = '/menu/quick-play',
  PLAY_SELECT = '/menu/game-modes',
  SPACESHIP_SELECTION = '/select/1',
  SPECIAL_ABILITY_SELECTION = '/select/2',
  GAME = '/play'
}

interface NavigationStateMap {
  [Page.SPACESHIP_SELECTION]: {
    gameConfig: GameConfig;
    spaceshipIds?: Array<string | null>;
    specialAbilityIds?: Array<string | null>;
  };
  [Page.SPECIAL_ABILITY_SELECTION]: {
    gameConfig: GameConfig;
    spaceshipIds: Array<string | null>;
    specialAbilityIds?: Array<string | null>;
  };
  [Page.GAME]: {
    gameConfig: GameConfig;
    players: number;
    quickPlay?: boolean;
    spaceshipIds?: Array<string | null>;
    specialAbilityIds?: Array<string | null>;
  };
}

export type NavigationState<P extends Page> = P extends keyof NavigationStateMap
  ? NavigationStateMap[P]
  : Record<string, unknown>;

export function useCustomNavigation() {
  const navigate = useNavigate();

  const customNavigate = <P extends Page>(
    page: P,
    navigationState?: NavigationState<P>,
    options?: Omit<NavigateOptions, 'state'>
  ) => {
    navigate(page, { ...(options ?? {}), state: navigationState });
  };

  return customNavigate;
}

export function forceRedirect(page: Page): void {
  const path = window.location.pathname;
  const basenameIndex = path.indexOf(basename);
  const basePart = path.substring(0, basenameIndex + basename.length);

  window.location.replace(basePart + page);
}

export function getCurrentPage(): Page {
  const path = window.location.pathname;
  const basenameIndex = path.indexOf(basename);
  return path.substring(basenameIndex + basename.length) as Page;
}
