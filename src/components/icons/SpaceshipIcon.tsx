import type { Polygon } from 'spaceship-survival-3/Game/models';
import type { SpaceshipShape } from 'spaceship-survival-3/Game/spaceships';
import SpaceshipDomeExtra from './SpaceshipDomeExtra';

const toPoints = (points: Polygon): string => points.map(([x, y]) => `${x},${y}`).join(' ');

const BASE_VIEW_BOX = { left: -28, top: -32, right: 28, bottom: 48 };
const FLAME_LENGTH = 16;
const VIEW_BOX_PADDING = 2; // room for the outline, which is drawn half outside the hull
const REFERENCE_VIEWBOX_HALF_WIDTH = 35;

/** The usual view box, made bigger if the ship, with its flames, doesn't fit in it. It stays centred. */
function getViewBox(shape: SpaceshipShape): { viewbox: string; sizeMultiplier: number } {
  const flameBottoms = shape.engines.map(([, y]) => y + FLAME_LENGTH);
  const ys = [...shape.hull.map(([, y]) => y), ...flameBottoms];

  const halfWidth = Math.max(
    BASE_VIEW_BOX.right,
    -BASE_VIEW_BOX.left,
    ...shape.hull.map(([x]) => Math.abs(x) + VIEW_BOX_PADDING)
  );
  const top = Math.min(BASE_VIEW_BOX.top, Math.min(...ys) - VIEW_BOX_PADDING);
  const bottom = Math.max(BASE_VIEW_BOX.bottom, Math.max(...ys) + VIEW_BOX_PADDING);

  return {
    viewbox: `${-halfWidth} ${top} ${halfWidth * 2} ${bottom - top}`,
    sizeMultiplier: halfWidth / REFERENCE_VIEWBOX_HALF_WIDTH
  };
}

type Props = {
  color: string;
  shape: SpaceshipShape;
  balanceScale?: boolean;
  flame?: 'none' | 'static' | 'animated';
};

export function SpaceshipIcon({ color, shape, balanceScale = false, flame = 'none' }: Props) {
  const flameHalfWidth = shape.engines.length > 1 ? 3 : 4; // ships with twin engines get slimmer flames
  const { viewbox, sizeMultiplier } = getViewBox(shape);

  return (
    <svg
      style={{ width: balanceScale ? `${100 * sizeMultiplier}%` : '' }}
      viewBox={viewbox}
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

      {shape.extras &&
        shape.extras.map(extra => {
          switch (extra.type) {
            case 'dot':
              return <circle cx={extra.x} cy={extra.y} r={extra.r} fill={extra.color}></circle>;
            case 'dome':
              return <SpaceshipDomeExtra dome={extra} />;
          }
        })}
    </svg>
  );
}
