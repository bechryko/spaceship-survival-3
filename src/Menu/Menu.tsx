import './Menu.css';

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { SpecialAbilityIcon } from 'spaceship-survival-3/components';
import { getCurrentEvent, getEventDates, printEventDate, SS3Event } from 'spaceship-survival-3/events';
import { cosmicGiftsChristmasGameConfig, normalGameConfig } from 'spaceship-survival-3/Game/game-config';
import { specialAbilityDataMap, SpecialAbilityId } from 'spaceship-survival-3/Game/spaceships';
import { Page } from 'spaceship-survival-3/hooks';
import { isDevMode } from 'spaceship-survival-3/is-dev-mode';
import {
  loadLastPlayedVersion,
  loadLastPlayTime,
  resetAllHighscores,
  saveLastPlayedVersion,
  saveLastPlayTime
} from 'spaceship-survival-3/localstorage';
import { classNames } from 'spaceship-survival-3/utility';
import { appVersion, didUpdateThroughBreakingVersion } from 'spaceship-survival-3/version';
import Development from './Development/Development';
import { ChristmasEventDialog, HighscoreResetDialog, WelcomeMessageDialog } from './menu-dialogs';
import PlaySelect from './PlaySelect/PlaySelect';
import Settings from './Settings/Settings';
import StarBackground from './StarBackground';

function NewsPanel() {
  return (
    <aside className="news-panel main-panel">
      <h2>Bring a friend along!</h2>
      <p>Survive together the harsh environment of space in Beta v0.5!</p>
      <div className="container">
        <span title={specialAbilityDataMap[SpecialAbilityId.REBUILD].name}>
          <SpecialAbilityIcon id={SpecialAbilityId.REBUILD}></SpecialAbilityIcon>
        </span>
        <span title={specialAbilityDataMap[SpecialAbilityId.SHIELD_TUNNEL].name}>
          <SpecialAbilityIcon id={SpecialAbilityId.SHIELD_TUNNEL}></SpecialAbilityIcon>
        </span>
      </div>
      <p>Try the new special abilities, only in multiplayer!</p>
    </aside>
  );
}

export default function Menu() {
  const { pathname } = useLocation();

  const [welcomeMessageDialogOpen, setWelcomeMessageDialogOpen] = useState(false);
  const [highscoreResetDialogOpen, setHighscoreResetDialogOpen] = useState(false);

  const [christmasEventDialogOpen, setChristmasEventDialogOpen] = useState(false);

  const activeEvent = getCurrentEvent();
  const lastPlayedVersion = loadLastPlayedVersion();
  const lastPlayTime = loadLastPlayTime();

  if (
    (!lastPlayTime || new Date(lastPlayTime) < getEventDates(SS3Event.CHRISTMAS).startDate) &&
    activeEvent?.id === SS3Event.CHRISTMAS &&
    !christmasEventDialogOpen
  ) {
    setChristmasEventDialogOpen(true);
  }
  const closeChristmasDialog = () => {
    setChristmasEventDialogOpen(false);
    saveLastPlayTime();
  };

  if (!lastPlayedVersion && !welcomeMessageDialogOpen) {
    setWelcomeMessageDialogOpen(true);
  }
  if (lastPlayedVersion && didUpdateThroughBreakingVersion(lastPlayedVersion)) {
    resetAllHighscores();
    setHighscoreResetDialogOpen(true);
  }
  saveLastPlayedVersion(appVersion);

  if (!christmasEventDialogOpen) {
    saveLastPlayTime();
  }

  let content;
  switch (pathname) {
    case Page.SETTINGS:
      content = <Settings />;
      break;
    case Page.QUICK_PLAY_SELECT:
      content = (
        <PlaySelect
          config={{
            title: 'Quick Play',
            description: 'Jump into a game with random loadout and test your knowledge of space!',
            entries: [
              {
                name: 'Singleplayer',
                imgName: 'quick-play-single-icon',
                imgAlt: 'Singleplayer Quick Play',
                description: 'Survive alone as long as you can!',
                navigationTo: Page.GAME,
                navigationState: { players: 1, quickPlay: true, gameConfig: normalGameConfig }
              },
              {
                name: 'Multiplayer',
                imgName: 'quick-play-multi-icon',
                imgAlt: 'Multiplayer Quick Play',
                description: 'Team up with a friend to see how much you can get out of your random loadouts.',
                navigationTo: Page.GAME,
                navigationState: { players: 2, quickPlay: true, gameConfig: normalGameConfig }
              }
            ]
          }}
        />
      );
      break;
    case Page.PLAY_SELECT:
      content = (
        <PlaySelect
          config={{
            title: 'Select Game Mode!',
            entries: [
              {
                name: "Santa's Cosmic Gifts",
                event: SS3Event.CHRISTMAS,
                imgName: 'cosmic-gifts-icon',
                imgAlt: "Santa's Cosmic Gifts Game Mode",
                description:
                  "Merry Christmas! Try this exclusive game mode and survive the falling ice and snow in the colorful lights of Christmas decorations. You don't bring a special ability to the game, because you can collect gifts dropped from Santa's Cosmic Sleigh.",
                navigationTo: Page.SPACESHIP_SELECTION,
                navigationState: { gameConfig: cosmicGiftsChristmasGameConfig }
              },
              {
                name: 'Normal Game',
                imgName: 'normal-game-icon',
                imgAlt: 'Normal Game Mode',
                description: 'Survive alone or together with your chosen loadout as long as you can!',
                navigationTo: Page.SPACESHIP_SELECTION,
                navigationState: { gameConfig: normalGameConfig }
              }
            ]
          }}
        />
      );
      break;
    case Page.DEVELOPMENT_MENU:
      content = <Development />;
      break;
    default:
      content = (
        <>
          <main className="menu">
            <hgroup>
              <h1>Spaceship Survival 3</h1>
              {activeEvent && (
                <>
                  <h2 className={classNames({ 'active-event-name': true, [activeEvent.id]: true })}>
                    {activeEvent.name}
                  </h2>
                  <span className="active-event-date" style={{ color: activeEvent.menuTitleColor }}>
                    {printEventDate(activeEvent)}
                  </span>
                </>
              )}
              <span className="version">Version: {appVersion}</span>
            </hgroup>
            <section className="button-group">
              <NavLink className="button blur-background" to={Page.QUICK_PLAY_SELECT}>
                Quick Play
              </NavLink>
              <NavLink className="button blur-background" to={Page.PLAY_SELECT}>
                Play
              </NavLink>
              <NavLink className="button blur-background" to={Page.HANDBOOK}>
                Captain's Handbook
              </NavLink>
              {isDevMode && (
                <NavLink className="button blur-background separator" to={Page.DEVELOPMENT_MENU}>
                  Development
                </NavLink>
              )}
              <NavLink
                className={classNames({ button: true, 'blur-background': true, separator: !isDevMode })}
                to={Page.SETTINGS}
              >
                Settings
              </NavLink>
            </section>
          </main>

          <NewsPanel></NewsPanel>
        </>
      );
      break;
  }

  return (
    <div className="menu-screen">
      <StarBackground />

      <ChristmasEventDialog open={christmasEventDialogOpen} onClose={closeChristmasDialog} />

      <HighscoreResetDialog open={highscoreResetDialogOpen} onClose={() => setHighscoreResetDialogOpen(false)} />
      <WelcomeMessageDialog open={welcomeMessageDialogOpen} onClose={() => setWelcomeMessageDialogOpen(false)} />

      {content}
    </div>
  );
}
