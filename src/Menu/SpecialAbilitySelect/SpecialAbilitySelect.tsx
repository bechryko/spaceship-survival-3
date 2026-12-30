import './SpecialAbilitySelect.css';

import { CSSProperties, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { SpecialAbilityIcon } from 'spaceship-survival-3/components';
import { useSettings } from 'spaceship-survival-3/context';
import { GameConfig } from 'spaceship-survival-3/Game/game-config';
import { abilityProfiles, type AbilityClass } from 'spaceship-survival-3/Game/spaceships';
import { Page, forceRedirect, useCustomNavigation, useEventListener } from 'spaceship-survival-3/hooks';
import { loadColor } from 'spaceship-survival-3/localstorage';
import { classNames } from 'spaceship-survival-3/utility';
import { getSpaceshipDefinition } from '../SpaceshipSelect/spaceship-catalog';
import StarBackground from '../StarBackground';
import LoadoutPreview from './LoadoutPreview';
import {
  SPECIAL_ABILITY_CATALOG,
  SPECIAL_ABILITY_GRID_COLUMNS,
  SPECIAL_ABILITY_GRID_ROWS,
  getSpecialAbility
} from './special-ability-catalog';

interface SelectionState {
  gameConfig: GameConfig;
  spaceshipIds?: Array<string | null>;
  specialAbilityIds?: Array<string | null>;
}

const LOCKED_NOTE = 'You cannot select a special ability with this spaceship.';

function startsWithoutSpecialAbility(spaceshipId?: string | null): boolean {
  return Boolean(spaceshipId && abilityProfiles[spaceshipId as AbilityClass]?.startsWithoutSpecialAbility);
}

const SLOTS = Array.from(
  { length: SPECIAL_ABILITY_GRID_COLUMNS * SPECIAL_ABILITY_GRID_ROWS },
  (_, index) => SPECIAL_ABILITY_CATALOG[index] ?? null
);

export default function SpecialAbilitySelect() {
  const navigate = useCustomNavigation();
  const returned = useLocation().state as SelectionState | null;

  const [selectedId1, setSelectedId1] = useState<string | null>(returned?.specialAbilityIds?.[0] ?? null);

  const [selectedId2, setSelectedId2] = useState<string | null>(returned?.specialAbilityIds?.[1] ?? null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // A player who has nothing to select is ready from the start, and only the other player selects
  const isMultiplayerLoadout = Boolean(returned?.spaceshipIds) && returned?.spaceshipIds?.[1] !== null;
  const isLocked1 = startsWithoutSpecialAbility(returned?.spaceshipIds?.[0]);
  const isLocked2 = isMultiplayerLoadout && startsWithoutSpecialAbility(returned?.spaceshipIds?.[1]);
  const [readyState, setReadyState] = useState<[boolean, boolean]>([
    isMultiplayerLoadout && isLocked1,
    isMultiplayerLoadout && isLocked2
  ]);
  const activeSelection = readyState[0] ? 2 : 1;
  const activeSelectedId = activeSelection === 1 ? selectedId1 : selectedId2;
  const isActiveLocked = activeSelection === 1 ? isLocked1 : isLocked2;

  const { settings } = useSettings();

  useEventListener('keydown', event => {
    if (event.code === settings.controls.menuBack) {
      navigate(Page.SPACESHIP_SELECTION, {
        gameConfig: returned!.gameConfig,
        spaceshipIds: returned?.spaceshipIds,
        specialAbilityIds: [selectedId1, selectedId2]
      });
    }
  });

  if (!returned?.gameConfig) {
    forceRedirect(Page.MENU);
    return;
  }
  if (!returned?.spaceshipIds) {
    forceRedirect(Page.SPACESHIP_SELECTION);
    return;
  }

  const [spaceshipId1, spaceshipId2] = returned.spaceshipIds;
  const isMultiplayer = spaceshipId2 !== null;
  const spaceship1 = getSpaceshipDefinition(spaceshipId1);
  const spaceship2 = getSpaceshipDefinition(spaceshipId2);
  const activeSpaceship = activeSelection === 1 ? spaceship1 : spaceship2;
  const color1 = loadColor();
  const color2 = loadColor(true);

  const previewId = hoveredId ?? (activeSelection === 1 ? selectedId1 : selectedId2);
  const preview = previewId ? getSpecialAbility(previewId) : undefined;

  const preview1 = activeSelection === 1 ? preview : selectedId1 ? getSpecialAbility(selectedId1) : undefined;
  const preview2 = activeSelection === 2 ? preview : selectedId2 ? getSpecialAbility(selectedId2) : undefined;

  const selectSpecialAbility = (id: string, isDisabled: boolean) => {
    if (isDisabled) {
      return;
    }

    if (!readyState[0]) {
      setSelectedId1(id);
    } else {
      setSelectedId2(id);
    }
  };

  const start = () => {
    if (selectedId1 || isLocked1) {
      navigate(Page.GAME, {
        gameConfig: returned.gameConfig,
        players: !isMultiplayer ? 1 : 2,
        spaceshipIds: returned.spaceshipIds,
        specialAbilityIds: [isLocked1 ? null : selectedId1, isLocked2 ? null : selectedId2]
      });
    }
  };

  const ready = (player: 0 | 1) => {
    const previousReadyState = readyState[player];
    const newReadyState: [boolean, boolean] = [...readyState];
    newReadyState[player] = !previousReadyState;

    if (newReadyState[0] && newReadyState[1]) {
      start();
    } else {
      setReadyState(newReadyState);
    }
  };

  const cooldownMultiplier = returned.gameConfig.additionalConfig?.cooldownMultiplier;

  return (
    <div className="select-screen ability-screen">
      <StarBackground />

      <div className="select-side">
        <NavLink
          className="button back-button blur-background"
          to={Page.SPACESHIP_SELECTION}
          state={{
            gameConfig: returned.gameConfig,
            spaceshipIds: returned.spaceshipIds,
            specialAbilityIds: [selectedId1, selectedId2]
          }}
        >
          Back to Spaceship selection
        </NavLink>
      </div>

      <div className="select-top">
        <section
          className={classNames({
            'loadout-container': true,
            singleplayer: !isMultiplayer,
            active: activeSelection === 1 && isMultiplayer
          })}
        >
          <LoadoutPreview
            isMultiplayer={isMultiplayer}
            specialAbilityPreview={preview1}
            color={color1}
            spaceship={spaceship1}
            selectedId={selectedId1}
            cooldownMultiplier={cooldownMultiplier}
            note={isLocked1 ? LOCKED_NOTE : undefined}
          />

          {!isMultiplayer || (isLocked1 && isLocked2) ? (
            <button
              type="button"
              className="button start-button blur-background"
              disabled={!selectedId1 && !isLocked1}
              onClick={start}
            >
              Start
            </button>
          ) : (
            !isLocked1 && (
              <button
                type="button"
                className="button ready-button blur-background"
                disabled={!selectedId1}
                onClick={() => ready(0)}
              >
                {readyState[0] ? 'Not ready' : 'Ready'}
              </button>
            )
          )}
        </section>

        {isMultiplayer && (
          <section
            className={classNames({ 'loadout-container': true, active: activeSelection === 2 && isMultiplayer })}
          >
            <LoadoutPreview
              isMultiplayer={isMultiplayer}
              specialAbilityPreview={preview2}
              color={color2}
              spaceship={spaceship2}
              selectedId={selectedId2}
              cooldownMultiplier={cooldownMultiplier}
              note={isLocked2 ? LOCKED_NOTE : undefined}
            />

            {!isLocked2 && (
              <button
                type="button"
                className="button ready-button blur-background"
                disabled={!selectedId2}
                onClick={() => ready(1)}
              >
                {readyState[1] ? 'Not ready' : 'Ready'}
              </button>
            )}
          </section>
        )}
      </div>

      <hr className="select-divider" />

      <section className="select-bottom">
        <div className="slot-grid" style={{ '--columns': SPECIAL_ABILITY_GRID_COLUMNS } as CSSProperties}>
          {SLOTS.map((slotAbility, index) => {
            const isHighlighted = activeSpaceship.suggestedSpecialAbilities.includes(slotAbility?.id);

            const isDisabledMultiplayer = slotAbility?.conditions?.isMultiplayerOnly && !isMultiplayer;
            const isDisabled = Boolean(isDisabledMultiplayer) || isActiveLocked;
            const disabledText = isActiveLocked
              ? LOCKED_NOTE
              : isDisabledMultiplayer
                ? 'Unavailable in singleplayer'
                : '';

            return slotAbility ? (
              <button
                key={slotAbility.id}
                type="button"
                className={classNames({ slot: true, highlighted: isHighlighted })}
                disabled={isDisabled}
                title={disabledText}
                aria-label={slotAbility.id}
                aria-pressed={slotAbility.id === activeSelectedId}
                onClick={() => selectSpecialAbility(slotAbility.id, isDisabled)}
                onMouseEnter={() => setHoveredId(slotAbility.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(slotAbility.id)}
                onBlur={() => setHoveredId(null)}
              >
                <SpecialAbilityIcon id={slotAbility.id} />
              </button>
            ) : (
              <span key={`empty-${index}`} className="slot slot-empty" aria-hidden="true" />
            );
          })}
        </div>
      </section>
    </div>
  );
}
