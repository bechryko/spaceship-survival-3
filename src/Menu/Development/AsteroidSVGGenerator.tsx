import { useId, useState } from 'react';
import {
  AsteroidBlueprint,
  AsteroidShape,
  AsteroidType,
  createAsteroidShape,
  OpalVeinSegment
} from 'spaceship-survival-3/Game/asteroids';
import { createCraters } from 'spaceship-survival-3/Game/asteroids/asteroid-craters';
import { createOpalVeins } from 'spaceship-survival-3/Game/asteroids/level-2';
import { Circle, HSLColor, Point } from 'spaceship-survival-3/Game/models';
import { between, getNumberOrRangeValue } from 'spaceship-survival-3/Game/utils';

interface Props {
  blueprint: AsteroidBlueprint;
  size?: number;
}

interface AsteroidSVG {
  r: number;
  color: HSLColor<number>;
  shape: AsteroidShape;
  craters: readonly Circle[];
  opalVeins?: OpalVeinSegment[];
}

const ASTEROID_SCALE_DOWN_RATIO = 0.35;

function generateAsteroidSVG(blueprint: AsteroidBlueprint): AsteroidSVG {
  const r = (between(blueprint.minSize, blueprint.maxSize) * ASTEROID_SCALE_DOWN_RATIO) / 2;
  const color = {
    hue: getNumberOrRangeValue(blueprint.color.hue),
    saturation: getNumberOrRangeValue(blueprint.color.saturation),
    lightness: getNumberOrRangeValue(blueprint.color.lightness)
  };
  const shape = createAsteroidShape(blueprint);
  const craters = createCraters(blueprint, shape);

  let opalVeins: undefined | OpalVeinSegment[];
  if (blueprint.type === AsteroidType.OPAL) {
    opalVeins = createOpalVeins(shape, craters);
  }

  return { r, color, shape, craters, opalVeins };
}

const toPoints = (points: readonly Point[], r: number): string => points.map(([x, y]) => `${x * r},${y * r}`).join(' ');

const rimPath = ({ x, y, r }: Circle, asteroidRadius: number): string => {
  const radius = asteroidRadius * r;
  const end = (125 * Math.PI) / 180;
  return `M ${asteroidRadius * x + radius} ${asteroidRadius * y} A ${radius} ${radius} 0 0 1 ${asteroidRadius * x + Math.cos(end) * radius} ${asteroidRadius * y + Math.sin(end) * radius}`;
};

function roundTo(num: number, round = 2): number {
  return Math.round(num * 10 ** round) / 10 ** round;
}

function rainbowGradient(id: string) {
  const hue = Math.floor(Math.random() * 360);

  const colors = [0, 60, 120, 180, 240, 300, 360];

  return (
    <linearGradient id={id} x1="0" x2="0" y1="0%" y2="100%">
      {colors.map(offset => {
        const colorHue = (hue + offset) % 360;
        return <stop offset={`${offset / 3.6}%`} stopColor={`hsl(${colorHue}, 100%, 55%)`} />;
      })}
    </linearGradient>
  );
}

export default function AsteroidSVGGenerator({ blueprint, size = 1 }: Props) {
  const [svg, setSvg] = useState(generateAsteroidSVG(blueprint));
  const gradientId = `asteroid-gradient-${useId().replace(/:/g, '')}-1`;
  const gradientId2 = `asteroid-gradient-${useId().replace(/:/g, '')}-2`;

  const { r: rawR, color, shape, craters } = svg;
  const r = rawR * size;
  const { hue, saturation, lightness } = color;

  const regenerate = () => setSvg(generateAsteroidSVG(blueprint));

  const copyCurrentJSON = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const asteroidObj: any = {
      body: shape.map(([x, y]) => [roundTo(x * r), roundTo(y * r)]),
      craters: craters.map(({ x, y, r: radius }) => [roundTo(x * r), roundTo(y * r), roundTo(radius * r)]),
      backgroundGradient: {
        r: roundTo(r),
        fx: roundTo(-r * 0.35),
        fy: roundTo(-r * 0.35),
        fr: roundTo(r * 0.1),
        light: `hsl(${hue} ${saturation}% ${lightness + 14}%)`,
        dark: `hsl(${hue} ${saturation}% ${lightness - 6}%)`
      },
      outlineColor: `hsl(${hue} ${saturation}% ${lightness - 16}%)`,
      craterColor: `hsl(${hue} ${saturation}% ${lightness - 12}%)`,
      rimColor: `hsl(${hue} ${saturation}% ${lightness + 18}%)`
    };

    if (navigator.clipboard?.writeText) {
      const json = JSON.stringify(asteroidObj);
      navigator.clipboard.writeText(json);
      console.log('Clipboard written with asteroid look data');
      console.log(json);
    }
  };

  return (
    <div className="svg-generator-container">
      <h4>{blueprint.type}</h4>

      {/* From AsteroidIcon.tsx */}
      <svg viewBox="-32 -32 64 64" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            cx={0}
            cy={0}
            r={r}
            fx={-r * 0.35}
            fy={-r * 0.35}
            fr={r * 0.1}
          >
            <stop offset="0" stopColor={`hsl(${hue} ${saturation}% ${lightness + 14}%)`} />
            <stop offset="1" stopColor={`hsl(${hue} ${saturation}% ${lightness - 6}%)`} />
          </radialGradient>
          {svg.opalVeins && rainbowGradient(gradientId2)}
        </defs>

        <polygon
          points={toPoints(shape, r)}
          fill={`url(#${gradientId})`}
          stroke={`hsl(${hue} ${saturation}% ${lightness - 16}%)`}
          strokeWidth="0.7"
          strokeLinejoin="round"
        />

        {craters.map(crater => (
          <g key={`${crater.x},${crater.y}`}>
            <circle
              cx={crater.x * r}
              cy={crater.y * r}
              r={crater.r * r}
              fill={`hsl(${hue} ${saturation}% ${lightness - 12}%)`}
            />
            <path
              d={rimPath(crater, r)}
              fill="none"
              stroke={`hsl(${hue} ${saturation}% ${lightness + 18}%)`}
              strokeWidth="0.4"
              strokeLinecap="round"
            />
          </g>
        ))}

        {svg.opalVeins && (
          <g>
            <clipPath>
              <polygon points={toPoints(svg.shape, svg.r)} strokeLinejoin="round" />
            </clipPath>
            <path
              stroke={`url(#${gradientId2})`}
              strokeWidth="0.5"
              strokeLinecap="round"
              d={svg
                .opalVeins!.map(
                  vein =>
                    `M${roundTo(vein.x1 * svg.r)} ${roundTo(vein.y1 * svg.r)}L${roundTo(vein.x2 * svg.r)} ${roundTo(vein.y2 * svg.r)}`
                )
                .join('')}
            ></path>
          </g>
        )}
      </svg>

      <button className="button" onClick={regenerate}>
        Regenerate
      </button>
      <button className="button" onClick={copyCurrentJSON}>
        Copy
      </button>
    </div>
  );
}
