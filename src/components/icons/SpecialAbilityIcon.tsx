import { specialAbilityDataMap, SpecialAbilityId } from 'spaceship-survival-3/Game/spaceships';
import { svgIconShapes } from 'spaceship-survival-3/svg-icons';

interface Props {
  id: SpecialAbilityId;
}

export function SpecialAbilityIcon({ id }: Props) {
  const { iconId } = specialAbilityDataMap[id];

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
      {svgIconShapes[iconId].map(shape => {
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
