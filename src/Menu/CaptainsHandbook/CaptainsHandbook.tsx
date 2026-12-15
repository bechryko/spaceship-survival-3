import './CaptainsHandbook.css';

import { CSSProperties } from 'react';
import { NavLink, useSearchParams } from 'react-router';
import {
  AsteroidIcon,
  DifficultyLevel,
  EnginePower,
  SpaceshipIcon,
  SpecialAbilityIcon
} from 'spaceship-survival-3/components';
import { useSettings } from 'spaceship-survival-3/context';
import { getCurrentEvent, getEventDescription } from 'spaceship-survival-3/events';
import { SpecialAbilityId, specialAbilityProfiles } from 'spaceship-survival-3/Game/spaceships';
import { Page, useCustomNavigation, useEventListener } from 'spaceship-survival-3/hooks';
import { classNames } from 'spaceship-survival-3/utility';
import { menuKeybinds } from '../menu-keybinds';
import { getSpaceshipDefinition } from '../SpaceshipSelect/spaceship-catalog';
import StarBackground from '../StarBackground';
import { HANDBOOK_ENTRIES, HANDBOOK_GROUPS, HandbookEntry } from './handbook-entries';
import { getEntryStats, HandbookStat } from './handbook-stats';

/** The picture for an entry, or nothing if it has none (asteroids, for now). */
function EntryIcon({
  entry,
  color,
  modifyWidth = false
}: {
  entry: HandbookEntry;
  color: string;
  modifyWidth?: boolean;
}) {
  if (entry.group === 'spaceships') {
    return (
      <SpaceshipIcon
        color={color}
        shape={getSpaceshipDefinition(entry.iconId).shape}
        balanceScale={modifyWidth}
        flame="static"
      />
    );
  }

  if (entry.group === 'special-abilities' && entry.iconId) {
    return <SpecialAbilityIcon id={entry.iconId as SpecialAbilityId} />;
  }

  if (entry.group === 'asteroids' && entry.iconId) {
    return <AsteroidIcon id={entry.iconId}></AsteroidIcon>;
  }

  return null;
}

const SELECTED_ENTRY_URL_PARAM_KEY = 'entryId';
const SPACESHIP_COLOR = '#525252';

export default function CaptainsHandbook() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useCustomNavigation();
  const { settings } = useSettings();

  const selected =
    HANDBOOK_ENTRIES.find(entry => entry.id === searchParams.get(SELECTED_ENTRY_URL_PARAM_KEY)) ?? HANDBOOK_ENTRIES[0];
  const selectedGroup = HANDBOOK_GROUPS.find(group => group.id === selected.group);
  const stats = getEntryStats(selected, settings);
  const selectedEventDescription = selected.event ? getEventDescription(selected.event) : null;
  const hasIcon = selectedGroup?.icons;
  const borderlessIcons = selectedGroup?.borderlessIcons;
  const color = SPACESHIP_COLOR;

  const currentEvent = getCurrentEvent();

  const selectEntry = (id: string) => {
    setSearchParams({ [SELECTED_ENTRY_URL_PARAM_KEY]: id });
  };

  const displayStatValue = (stat: HandbookStat) => {
    if (stat.isEnginePower) {
      return <EnginePower level={Number(stat.value)} label={false} />;
    }
    if (stat.isDifficultyLevel) {
      return <DifficultyLevel level={Number(stat.value)} label={false} />;
    }
    return stat.value;
  };

  useEventListener('keydown', event => {
    if (event.code === menuKeybinds.backToMainMenu) {
      navigate(Page.MENU);
    }
  });

  return (
    <div className="handbook-screen">
      <StarBackground />

      <NavLink className="button handbook-back blur-background" to={Page.MENU}>
        Back to Menu
      </NavLink>

      <nav className="handbook-list glass-scrollbar" aria-label="handbook entries">
        {HANDBOOK_GROUPS.map(group => {
          const entries = HANDBOOK_ENTRIES.filter(
            entry => entry.group === group.id && (!entry.event || entry.event === currentEvent?.id)
          );
          if (entries.length === 0) {
            return null;
          }

          return (
            <section key={group.id} className="handbook-group">
              <h3 className="handbook-group-title">{group.title}</h3>

              <div className={group.icons ? 'handbook-icons' : 'handbook-names'}>
                {entries.map(entry => (
                  <button
                    key={entry.id}
                    type="button"
                    className={classNames({
                      'blur-background': true,
                      'handbook-slot': group.icons,
                      'handbook-chip': !group.icons,
                      'asteroid-icon': group.id === 'asteroids',
                      'spaceship-icon': group.id === 'spaceships'
                    })}
                    aria-label={entry.name}
                    title={entry.name}
                    aria-pressed={entry.id === selected.id}
                    onClick={() => selectEntry(entry.id)}
                  >
                    {group.icons ? <EntryIcon entry={entry} color={color} /> : entry.name}

                    {entry.event && (
                      <span
                        className={classNames({
                          'active-event-label': true,
                          [currentEvent!.id]: true
                        })}
                      >
                        {currentEvent!.labelName}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </nav>

      <div className="divider"></div>

      {/* Remounted for each entry (the key), so the scroll position starts at the top every time */}
      <article key={selected.id} className="handbook-detail glass-scrollbar">
        {selected.event && (
          <span
            className={classNames({
              'detail-active-event-label': true,
              [selected.event]: true
            })}
          >
            {selectedEventDescription!.name}
          </span>
        )}
        <header className="handbook-detail-header">
          {hasIcon &&
            (borderlessIcons ? (
              <div className="borderless-icon">
                <EntryIcon entry={selected} color={color} modifyWidth={true} />
              </div>
            ) : (
              <div
                className={selected.group === 'spaceships' ? 'handbook-detail-ship' : 'handbook-detail-ability'}
                style={{ '--ship-color': color } as CSSProperties}
              >
                <EntryIcon entry={selected} color={color} modifyWidth={true} />
              </div>
            ))}

          <div>
            <p className="handbook-detail-group">{selectedGroup?.title}</p>
            <h2>{selected.name}</h2>
          </div>
        </header>

        <p className="handbook-summary">{selected.summary}</p>

        {stats.length > 0 && (
          <dl
            className={classNames({
              'handbook-stats': true,
              'spaceship-stats': selected.group === 'spaceships'
            })}
          >
            {stats.map(stat => (
              <div key={stat.label} className="handbook-stat">
                <dt>{stat.label}</dt>
                <dd className="handbook-stat-value">{displayStatValue(stat)}</dd>
              </div>
            ))}
          </dl>
        )}

        {selected.sections
          .filter(section => section.paragraphs.length > 0)
          .map(section => (
            <section key={section.heading} className="handbook-section">
              <h3>{section.heading}</h3>
              {section.isList ? (
                <ul>
                  {section.paragraphs.map((paragraph, index) => (
                    <li key={index}>{paragraph}</li>
                  ))}
                </ul>
              ) : section.isSpecialAbilityArray ? (
                <div className="icons-container">
                  {section.paragraphs.map(paragraph => (
                    <div key={paragraph} title={specialAbilityProfiles[paragraph as SpecialAbilityId].name}>
                      <SpecialAbilityIcon id={paragraph as SpecialAbilityId} />
                    </div>
                  ))}
                </div>
              ) : (
                section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
              )}
            </section>
          ))}
      </article>
    </div>
  );
}
