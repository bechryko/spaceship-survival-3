import { Fragment } from 'react/jsx-runtime';
import { getCurrentEvent, SS3Event } from 'spaceship-survival-3/events';
import { GameMode } from 'spaceship-survival-3/Game/game-config';
import { loadHighscores } from 'spaceship-survival-3/localstorage';

interface GameModeDescription {
  id: GameMode;
  name: string;
  event?: SS3Event;
}

export default function CarouselHighscores() {
  const gameModeDescriptions: GameModeDescription[] = [
    {
      id: GameMode.NORMAL,
      name: 'Normal Game'
    },
    {
      id: GameMode.DANGER_BELT,
      name: 'Danger Belt'
    },
    {
      id: GameMode.COSMIC_GIFTS,
      name: "Santa's Cosmic Gifts",
      event: SS3Event.CHRISTMAS
    }
  ];

  const currentEvent = getCurrentEvent()?.id;

  return (
    <div className="highscores">
      <h2>Highscores</h2>
      <div className="highscores-container glass-scrollbar">
        {gameModeDescriptions
          .filter(description => !description.event || description.event === currentEvent)
          .map(description => {
            const highscores = loadHighscores(description.id);

            return (
              <Fragment key={description.id}>
                <h3>{description.name}</h3>
                <ul>
                  <li>
                    Singleplayer: <span className="score">{highscores.single}</span>
                  </li>
                  <li>
                    Multiplayer: <span className="score">{highscores.multi}</span>
                  </li>
                </ul>
              </Fragment>
            );
          })}
      </div>
    </div>
  );
}
