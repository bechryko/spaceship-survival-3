import './PlaySelect.css';

import { NavLink } from 'react-router';
import { isEventActive } from 'spaceship-survival-3/events';
import { Page } from 'spaceship-survival-3/hooks';
import { PlaySelectPageConfig } from './play-select-page-config';

interface Props {
  config: PlaySelectPageConfig;
}

export default function PlaySelect({ config }: Props) {
  return (
    <main className="play-select">
      <h2>{config.title}</h2>
      {<p className="description">{config.description ?? ''}</p>}
      <div className="play-modes-container glass-scrollbar">
        {config.entries
          .filter(entry => !entry.event || isEventActive(entry.event))
          .map(entry => (
            <section>
              <h3>{entry.name}</h3>
              <img className="play-mode-icon" src={entry.imgSrc} alt={entry.imgAlt} />
              <p>{entry.description}</p>
              <NavLink className="button blur-background" to={entry.navigationTo} state={entry.navigationState}>
                Play
              </NavLink>
            </section>
          ))}
      </div>

      <NavLink className="button back-button blur-background" to={Page.MENU}>
        Back to Menu
      </NavLink>
    </main>
  );
}
