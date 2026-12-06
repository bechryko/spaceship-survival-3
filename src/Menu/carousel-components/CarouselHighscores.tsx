import { getCurrentEvent, SS3Event } from 'spaceship-survival-3/events';
import { GameMode } from 'spaceship-survival-3/Game/game-config';
import { loadHighscores } from 'spaceship-survival-3/localstorage';

export default function CarouselHighscores() {
  const normalHighscores = loadHighscores(GameMode.NORMAL);

  const currentEvent = getCurrentEvent()?.id;
  const cosmicGiftsHighscores = loadHighscores(GameMode.COSMIC_GIFTS);

  return (
    <div className="highscores">
      <h2>Highscores</h2>
      <div className="highscores-container glass-scrollbar">
        <h3>Normal Game</h3>
        <ul>
          <li>
            Singleplayer: <span className="score">{normalHighscores.single}</span>
          </li>
          <li>
            Multiplayer: <span className="score">{normalHighscores.multi}</span>
          </li>
        </ul>

        {currentEvent && currentEvent === SS3Event.CHRISTMAS && (
          <>
            <h3>Santa's Cosmic Gifts</h3>
            <ul>
              <li>
                Singleplayer: <span className="score">{cosmicGiftsHighscores.single}</span>
              </li>
              <li>
                Multiplayer: <span className="score">{cosmicGiftsHighscores.multi}</span>
              </li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
