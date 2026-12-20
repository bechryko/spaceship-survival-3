import './Menu.css';

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { Carousel } from 'spaceship-survival-3/components';
import { getCurrentEvent, getEventDates, printEventDate, SS3Event } from 'spaceship-survival-3/events';
import {
  asteroidDiscoveryGameConfig,
  cosmicGiftsChristmasGameConfig,
  dangerBeltGameConfig,
  normalGameConfig
} from 'spaceship-survival-3/Game/game-config';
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
import CarouselCosmicGifts from './carousel-components/CarouselCosmicGifts';
import CarouselGalacticTickDay from './carousel-components/CarouselGalacticTickDay';
import CarouselHighscores from './carousel-components/CarouselHighscores';
import Development from './Development/Development';
import { ChristmasEventDialog, HighscoreResetDialog, WelcomeMessageDialog } from './menu-dialogs';
import PlaySelect from './PlaySelect/PlaySelect';
import Settings from './Settings/Settings';
import StarBackground from './StarBackground';

function NewsPanel() {
  return (
    <aside className="news-panel main-panel">
      <h2>Space got more dangerous!</h2>
      <blockquote>
        "&ndash; Alert, Captain, alert! An asteroid is heading towards our ship! <br /> &ndash; What kind? <br />{' '}
        &ndash; I don't know! I haven't seen such rock before! It's... shining with all the colors of a rainb..."
      </blockquote>
      <svg viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
        <polygon
          points="17.85,0 16.1,7.7 4.8,17 -4.89,16.97 -10.7,14.3 -17.4,2.8 -17.72,-2.13 -12.49,-11.46 -2,-16.14 9.06,-15.38 15.97,-7.96"
          fill="#000000"
        ></polygon>
        <path
          style={{
            translate: '-27% -24%',
            transform: 'scale(70%)'
          }}
          fill="#ffffff"
          d="M15.255,0c5.424,0,10.764,2.498,10.764,8.473c0,5.51-6.314,7.629-7.67,9.62c-1.018,1.481-0.678,3.562-3.475,3.562
		c-1.822,0-2.712-1.482-2.712-2.838c0-5.046,7.414-6.188,7.414-10.343c0-2.287-1.522-3.643-4.066-3.643
		c-5.424,0-3.306,5.592-7.414,5.592c-1.483,0-2.756-0.89-2.756-2.584C5.339,3.683,10.084,0,15.255,0z M15.044,24.406
		c1.904,0,3.475,1.566,3.475,3.476c0,1.91-1.568,3.476-3.475,3.476c-1.907,0-3.476-1.564-3.476-3.476
		C11.568,25.973,13.137,24.406,15.044,24.406z"
        />
      </svg>
      <p>Try the new asteroids of Beta v0.7 in the special Asteroid Discovery game mode!</p>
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
                description: 'Survive alone for as long as you can!',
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
                description: 'Survive alone or together with your chosen loadout for as long as you can!',
                navigationTo: Page.SPACESHIP_SELECTION,
                navigationState: { gameConfig: normalGameConfig }
              },
              {
                name: 'Asteroid Discovery',
                imgName: 'asteroid-discovery-icon',
                imgAlt: 'Asteroid Discovery Game Mode',
                description: 'Discover the five new asteroid types added with update Beta 0.7!',
                navigationTo: Page.SPACESHIP_SELECTION,
                navigationState: { gameConfig: asteroidDiscoveryGameConfig },
                isHighlighted: true,
                isLimited: true
              },
              {
                name: 'Danger Belt',
                imgName: 'danger-belt-icon',
                imgAlt: 'Danger Belt Game Mode',
                description:
                  'Want some danger? Come to the most diverse asteroid belt in the Universe! You can find every Level 2 asteroids here! But your ship is also equipped with better devices and more trained and alert crew!',
                navigationTo: Page.SPACESHIP_SELECTION,
                navigationState: { gameConfig: dangerBeltGameConfig },
                isHighlighted: true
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
              <NavLink className="button blur-background highlighted" to={Page.PLAY_SELECT}>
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

          <Carousel className="main-panel" intervalMs={10_000} resumeDelayMs={10_000}>
            <CarouselHighscores />
            <CarouselGalacticTickDay />
            {activeEvent?.id === SS3Event.CHRISTMAS && <CarouselCosmicGifts />}
          </Carousel>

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
