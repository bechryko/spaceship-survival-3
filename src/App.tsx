import './App.css';

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { basename } from './basename';
import { initEventStyles } from './events';
import Game from './Game/Game';
import { forceRedirect, getCurrentPage, Page } from './hooks';
import { createLocalstorageKey, loadLastPlayedVersion } from './localstorage';
import CaptainsHandbook from './Menu/CaptainsHandbook/CaptainsHandbook';
import Menu from './Menu/Menu';
import SpaceshipSelect from './Menu/SpaceshipSelect/SpaceshipSelect';
import SpecialAbilitySelect from './Menu/SpecialAbilitySelect/SpecialAbilitySelect';
import { appVersion, didUpdateThroughBreakingVersion } from './version';

function cleanUpUnusedLocalstorageKeys(): void {
  localStorage.removeItem(createLocalstorageKey('highscore'));
}

export default function App() {
  const lastPlayedVersion = loadLastPlayedVersion();
  const currentPage = getCurrentPage();

  if ((!lastPlayedVersion || didUpdateThroughBreakingVersion(lastPlayedVersion)) && currentPage !== Page.MENU) {
    forceRedirect(Page.MENU);
  }

  useEffect(() => {
    if (appVersion.toLowerCase().startsWith('beta')) {
      document.title = 'Spaceship Survival 3 (Beta)';
    }
  }, []);

  cleanUpUnusedLocalstorageKeys();
  initEventStyles();

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path={Page.MENU + '/*'} element={<Menu></Menu>}></Route>
        <Route path={Page.SPACESHIP_SELECTION} element={<SpaceshipSelect></SpaceshipSelect>}></Route>
        <Route path={Page.SPECIAL_ABILITY_SELECTION} element={<SpecialAbilitySelect></SpecialAbilitySelect>}></Route>
        <Route path={Page.GAME} element={<Game></Game>}></Route>
        <Route path={Page.HANDBOOK} element={<CaptainsHandbook></CaptainsHandbook>}></Route>
        <Route path="*" element={<Navigate to={Page.MENU}></Navigate>} />
      </Routes>
    </BrowserRouter>
  );
}
