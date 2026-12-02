import { useId, useState } from 'react';
import { AsteroidBlueprint, AsteroidShape, createAsteroidShape } from 'spaceship-survival-3/Game/asteroids';
import { createCraters } from 'spaceship-survival-3/Game/asteroids/asteroid-craters';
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

  return { r, color, shape, craters };
}

const toPoints = (points: readonly Point[], r: number): string => points.map(([x, y]) => `${x * r},${y * r}`).join(' ');

const rimPath = ({ x, y, r }: Circle, asteroidRadius: number): string => {
  const radius = asteroidRadius * r;
  const end = (125 * Math.PI) / 180;
  return `M ${asteroidRadius * x + radius} ${asteroidRadius * y} A ${radius} ${radius} 0 0 1 ${asteroidRadius * x + Math.cos(end) * radius} ${asteroidRadius * y + Math.sin(end) * radius}`;
};

export default function AsteroidSVGGenerator({ blueprint, size = 1 }: Props) {
  const [svg, setSvg] = useState(generateAsteroidSVG(blueprint));
  const gradientId = `asteroid-gradient-${useId().replace(/:/g, '')}`;

  const { r: rawR, color, shape, craters } = svg;
  const r = rawR * size;
  const { hue, saturation, lightness } = color;

  const regenerate = () => setSvg(generateAsteroidSVG(blueprint));

  const copyCurrentJSON = () => {
    const asteroidObj = {
      body: shape.map(([x, y]) => [x * r, y * r]),
      craters: craters.map(({ x, y, r: radius }) => [x * r, y * r, radius * r]),
      backgroundGradient: {
        r,
        fx: -r * 0.35,
        fy: -r * 0.35,
        fr: r * 0.1,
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
