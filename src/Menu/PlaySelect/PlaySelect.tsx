import './PlaySelect.css';

import { NavLink } from 'react-router';
import { getCurrentEvent, printEventEnd } from 'spaceship-survival-3/events';
import { Page } from 'spaceship-survival-3/hooks';
import { classNames, getImgSrc } from 'spaceship-survival-3/utility';
import { PlaySelectPageConfig } from './play-select-page-config';

interface Props {
  config: PlaySelectPageConfig;
}

function getPlayIconSrc(imgName: string): string {
  if (!imgName) {
    return imgName;
  }

  return getImgSrc('game-mode-icons', imgName);
}

export default function PlaySelect({ config }: Props) {
  const currentEventDescription = getCurrentEvent();

  return (
    <main className="play-select">
      <h2>{config.title}</h2>
      {<p className="description">{config.description ?? ''}</p>}
      <div className="play-modes-container glass-scrollbar">
        {config.entries
          .filter(entry => !entry.event || entry.event === currentEventDescription?.id)
          .map(entry => (
            <section
              className={classNames({ [currentEventDescription?.labelName ?? '']: Boolean(currentEventDescription) })}
              key={entry.name}
            >
              <h3>{entry.name}</h3>
              <img className="play-mode-icon" src={getPlayIconSrc(entry.imgName)} alt={entry.imgAlt} />
              <p>{entry.description}</p>
              <NavLink
                className={classNames({
                  button: true,
                  'blur-background': true,
                  highlighted: entry.isHighlighted
                })}
                to={entry.navigationTo}
                state={entry.navigationState}
              >
                Play
              </NavLink>
              {entry.event && (
                <>
                  <span className="active-event-end-notice">{printEventEnd(currentEventDescription!)}</span>
                  <span className={classNames({ 'active-event-label': true, [currentEventDescription!.id]: true })}>
                    {currentEventDescription!.labelName}
                  </span>
                </>
              )}
              {entry.isLimited && <span className="limited-mode-label">For limited time!</span>}
            </section>
          ))}
      </div>

      <NavLink className="button back-button blur-background" to={Page.MENU}>
        Back to Menu
      </NavLink>
    </main>
  );
}
