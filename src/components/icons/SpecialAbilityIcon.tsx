import { SpecialAbilityName } from 'spaceship-survival-3/Game/spaceships';
import { SPECIAL_ABILITY_ICON_SHAPES } from './special-ability-icons';

interface Props {
  id: SpecialAbilityName;
}

export function SpecialAbilityIcon({ id }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {SPECIAL_ABILITY_ICON_SHAPES[id].map(shape => {
        switch (shape.kind) {
          case 'path':
            return <path d={shape.d}></path>;
          case 'circle':
            return <circle cx={shape.cx} cy={shape.cy} r={shape.r}></circle>;
          case 'rect':
            return <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.rx} />;
        }
      })}
    </svg>
  );
}
