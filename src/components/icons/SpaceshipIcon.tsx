import { Polygon } from 'spaceship-survival-3/Game/models';
import { SpaceshipShape } from 'spaceship-survival-3/Game/spaceships';

const toPoints = (points: Polygon): string => points.map(([x, y]) => `${x},${y}`).join(' ');

/** The part of the picture that is shown for the Viridian and the Analyst: left, top, right and bottom. */
const BASE_VIEW_BOX = { left: -28, top: -32, right: 28, bottom: 48 };
const FLAME_LENGTH = 16;
const VIEW_BOX_PADDING = 2; // room for the outline, which is drawn half outside the hull

/** The usual view box, made bigger if the ship, with its flames, doesn't fit in it (like the big Miner). It stays centred. */
function getViewBox(shape: SpaceshipShape): string {
  const flameBottoms = shape.engines.map(([, y]) => y + FLAME_LENGTH);
  const ys = [...shape.hull.map(([, y]) => y), ...flameBottoms];

  const halfWidth = Math.max(
    BASE_VIEW_BOX.right,
    -BASE_VIEW_BOX.left,
    ...shape.hull.map(([x]) => Math.abs(x) + VIEW_BOX_PADDING)
  );
  const top = Math.min(BASE_VIEW_BOX.top, Math.min(...ys) - VIEW_BOX_PADDING);
  const bottom = Math.max(BASE_VIEW_BOX.bottom, Math.max(...ys) + VIEW_BOX_PADDING);

  return `${-halfWidth} ${top} ${halfWidth * 2} ${bottom - top}`;
}

type Props = {
  color: string;
  shape: SpaceshipShape;
  widthRem?: number;
  flame?: 'none' | 'static' | 'animated';
};

export function SpaceshipIcon({ color, shape, widthRem, flame = 'none' }: Props) {
  const flameHalfWidth = shape.engines.length > 1 ? 3 : 4; // ships with twin engines get slimmer flames

  return (
    <svg
      style={{ width: widthRem !== undefined ? `${widthRem}rem` : '' }}
      viewBox={getViewBox(shape)}
      aria-hidden="true"
      focusable="false"
    >
      {flame !== 'none' &&
        shape.engines.map(([x, y], index) => (
          <polygon
            key={index}
            className={flame === 'animated' ? 'spaceship-flame' : undefined}
            points={`${x - flameHalfWidth},${y} ${x},${y + 16} ${x + flameHalfWidth},${y}`}
            fill="#ffb703"
            opacity="0.9"
          />
        ))}

      <polygon
        points={toPoints(shape.hull)}
        fill={color}
        stroke="rgba(0, 0, 0, 0.4)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {shape.panels?.map((panel, index) => (
        <polygon key={index} points={toPoints(panel)} fill="rgba(0, 0, 0, 0.2)" />
      ))}

      {shape.spine && (
        <line
          x1={shape.spine[0][0]}
          y1={shape.spine[0][1]}
          x2={shape.spine[1][0]}
          y2={shape.spine[1][1]}
          stroke="rgba(255, 255, 255, 0.25)"
          strokeWidth="1"
        />
      )}

      {shape.lights?.map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r="1.6" fill="#7fe8ff" />
      ))}

      <ellipse cx={shape.cockpit.cx} cy={shape.cockpit.cy} rx={shape.cockpit.rx} ry={shape.cockpit.ry} fill="#bde0fe" />
    </svg>
  );
}
