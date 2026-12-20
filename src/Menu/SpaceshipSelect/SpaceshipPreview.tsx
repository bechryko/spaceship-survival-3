import type { CSSProperties } from 'react';
import { DifficultyLevel, EnginePower, SpaceshipIcon } from 'spaceship-survival-3/components';
import { type ControlsSettings, type PlayerControlsSettings, useSettings } from 'spaceship-survival-3/context';
import { displayKeyCode } from 'spaceship-survival-3/utility';
import type { SpaceshipAbilityInfo, SpaceshipDefinition } from './spaceship-catalog';

function getAbilityCooldown(ability: SpaceshipAbilityInfo, cooldownMultiplier: number): string {
  if (ability.isHoldable) {
    return 'Holdable';
  }
  return `${ability.cooldown * cooldownMultiplier}s cooldown`;
}

interface Props {
  isMultiplayer: boolean;
  player: '1' | '2';
  preview: SpaceshipDefinition | null;
  color: string;
  selectedId: string | null;
  cooldownMultiplier?: number;
}

export default function SpaceshipPreview({
  isMultiplayer,
  player,
  preview,
  color,
  selectedId,
  cooldownMultiplier = 1
}: Props) {
  const { settings } = useSettings();
  const playerControls = settings.controls[('player' + player) as keyof ControlsSettings] as PlayerControlsSettings;

  return (
    <div className="preview" aria-live="polite">
      {preview ? (
        <>
          <div className="preview-icon" style={{ '--ship-color': color } as CSSProperties}>
            <SpaceshipIcon color={color} shape={preview.shape} balanceScale={true} flame="animated" />
          </div>

          <div className="preview-details glass-scrollbar">
            <h2>
              {preview.name}
              {preview.id === selectedId && <span className="preview-tag blur-background">Selected</span>}
            </h2>
            <EnginePower level={preview.speedLevel} />
            <DifficultyLevel level={preview.difficultyLevel}></DifficultyLevel>
            <p className="preview-description">{preview.description}</p>

            <ul className="abilities">
              {preview.passiveAbility && (
                <li className="ability">
                  <span className="ability-key blur-background">-</span>
                  <div>
                    <span className="ability-name">{preview.passiveAbility.name}</span>
                    <span className="ability-cooldown">Passive</span>
                    <p className="ability-description">{preview.passiveAbility.shortDescription}</p>
                    {preview.passiveAbility.selectionHighlights && (
                      <ul>
                        {preview.passiveAbility.selectionHighlights.map(highlight => (
                          <li key={highlight} className="ability-description-highlight">
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              )}
              {preview.abilities.map(ability => (
                <li key={ability.keyName} className="ability">
                  <span className="ability-key blur-background">{displayKeyCode(playerControls[ability.keyName])}</span>
                  <div>
                    <span className="ability-name">{ability.name}</span>
                    <span className="ability-cooldown">{getAbilityCooldown(ability, cooldownMultiplier)}</span>
                    {isMultiplayer && <span className="ability-type">{ability.type}</span>}
                    <p className="ability-description">{ability.shortDescription}</p>
                    {ability.selectionHighlights && (
                      <ul>
                        {ability.selectionHighlights.map(highlight => (
                          <li key={highlight} className="ability-description-highlight">
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <p className="preview-empty">Choose a spaceship</p>
      )}
    </div>
  );
}
