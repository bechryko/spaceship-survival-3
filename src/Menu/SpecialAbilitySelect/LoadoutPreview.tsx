import { CSSProperties } from 'react';
import { SpaceshipIcon, SpecialAbilityIcon } from 'spaceship-survival-3/components';
import { SpaceshipDefinition } from '../SpaceshipSelect/spaceship-catalog';
import { SpecialAbilityDefinition } from './special-ability-catalog';

interface Props {
  isMultiplayer: boolean;
  specialAbilityPreview?: SpecialAbilityDefinition;
  color: string;
  spaceship: SpaceshipDefinition;
  selectedId: string | null;
  cooldownMultiplier?: number;
  note?: string;
}

export default function LoadoutPreview({
  isMultiplayer,
  specialAbilityPreview,
  color,
  spaceship,
  selectedId,
  cooldownMultiplier = 1,
  note
}: Props) {
  return (
    <div className="loadout">
      <div className="loadout-ship">
        <div className="loadout-ship-icon" style={{ '--ship-color': color } as CSSProperties}>
          <SpaceshipIcon color={color} shape={spaceship.shape} flame="animated" />
        </div>
        <h2>{spaceship.name}</h2>
      </div>

      <div className="loadout-ability glass-scrollbar" aria-live="polite">
        {specialAbilityPreview ? (
          <>
            <div className="loadout-ability-icon blur-background">
              <SpecialAbilityIcon id={specialAbilityPreview.id} />
            </div>

            <div>
              <h2>
                {specialAbilityPreview.name}
                {specialAbilityPreview.id === selectedId && <span className="preview-tag">Selected</span>}
              </h2>
              <p className="loadout-ability-meta">
                {specialAbilityPreview.activation === 'passive'
                  ? 'Passive'
                  : `Press R · ${specialAbilityPreview.cooldown! * cooldownMultiplier}s cooldown`}
                {isMultiplayer && <span className="loadout-ability-type">{specialAbilityPreview.type}</span>}
              </p>
              <p className="loadout-ability-description">{specialAbilityPreview.shortDescription}</p>
            </div>
          </>
        ) : (
          <p className="preview-empty">{note ?? 'Choose a special ability'}</p>
        )}
      </div>
    </div>
  );
}
