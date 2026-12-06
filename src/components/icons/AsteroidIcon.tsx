import { JSX, useId } from 'react';
import { Circle, Point } from 'spaceship-survival-3/Game/models';

type Crater = readonly [number, number, number];

interface AsteroidLook {
  body: readonly Point[] | Circle;
  craters: readonly Crater[];
  backgroundGradient: { r: number; fx: number; fy: number; fr: number; light: string; dark: string };
  outlineColor: string;
  craterColor: string;
  rimColor: string;
  additionalGradient?: JSX.Element;
  additionalSvg?: JSX.Element;
}

const ASTEROID_ICONS: Record<string, AsteroidLook> = {
  regular: {
    body: [
      [15.4, 0],
      [9.82, 6.54],
      [9.42, 11.99],
      [-0.34, 14.76],
      [-5.64, 12.8],
      [-10.66, 9.83],
      [-13.53, 2.94],
      [-13.22, -1.6],
      [-12.14, -9.47],
      [-6.89, -13.57],
      [0.45, -15.39],
      [6.72, -10.81],
      [12.01, -6.76]
    ],
    craters: [
      [10.84, 0, 1.42],
      [3.86, 3.24, 1.24],
      [1.68, 9.52, 1.59],
      [-4.22, 7.32, 1.66],
      [-11.12, 4.05, 0.98],
      [-1, -0.37, 0.81],
      [-4.68, -8.11, 1.74],
      [1.62, -9.18, 2.09],
      [6.93, -5.82, 1.09]
    ],
    backgroundGradient: { r: 15.4, fx: -5.39, fy: -5.39, fr: 1.54, light: 'hsl(23 15% 49%)', dark: 'hsl(23 15% 29%)' },
    outlineColor: 'hsl(23 15% 19%)',
    craterColor: 'hsl(23 15% 23%)',
    rimColor: 'hsl(23 15% 53%)'
  },

  ice: {
    body: [
      [16.3, 0],
      [11.7, 4.29],
      [8.18, 6.64],
      [9.13, 18.44],
      [-1.46, 16.4],
      [-9.71, 18.43],
      [-11.97, 14.57],
      [-21.17, 6.38],
      [-12.9, -0.37],
      [-19.08, -5.84],
      [-18.81, -15.79],
      [-3.44, -8.27],
      [-0.19, -20.97],
      [2.75, -9.34],
      [7.08, -8.75],
      [24.1, -7.54]
    ],
    craters: [
      [11.27, 0, 1.86],
      [3.33, 2.42, 2.62],
      [3.89, 11.96, 1.88],
      [-3.66, 11.27, 1.87],
      [-12.23, 8.88, 2.52],
      [-4.38, 0, 2.46],
      [-12.99, -9.44, 1.52],
      [1.74, -5.35, 1.54]
    ],
    backgroundGradient: {
      r: 25.252499999999998,
      fx: -8.84,
      fy: -8.84,
      fr: 2.53,
      light: 'hsl(198 59% 72%)',
      dark: 'hsl(198 59% 52%)'
    },
    outlineColor: 'hsl(198 59% 42%)',
    craterColor: 'hsl(198 59% 46%)',
    rimColor: 'hsl(198 59% 76%)'
  },

  iron: {
    body: [
      [12.73, 0],
      [8.51, 9.52],
      [0.17, 12.77],
      [-5.82, 11.37],
      [-12.45, 2.87],
      [-12.58, -2.24],
      [-4.58, -11.21],
      [3.14, -12.05],
      [8.25, -9.4]
    ],
    craters: [
      [4.2, 0, 0.83],
      [6, 7.52, 0.73],
      [-1.21, 5.29, 1.45],
      [-7.12, 3.43, 1.16],
      [-2.42, -1.16, 1.81],
      [-2.12, -9.28, 1.35],
      [4.35, -5.45, 1.5]
    ],
    backgroundGradient: { r: 12.77, fx: -4.47, fy: -4.47, fr: 1.28, light: 'hsl(0 0% 96%)', dark: 'hsl(0 0% 76%)' },
    outlineColor: 'hsl(0 0% 66%)',
    craterColor: 'hsl(0 0% 70%)',
    rimColor: 'hsl(0 0% 100%)'
  },

  stargrazing: {
    body: [
      [8.36, 0],
      [6.28, 7.15],
      [-1.36, 9.71],
      [-7.17, 6.36],
      [-9.54, 2.25],
      [-7.31, -5.61],
      [-0.09, -9.4],
      [6.11, -6.41]
    ],
    craters: [
      [5.7, 0, 0.52],
      [2.4, 4.16, 1.23],
      [-1.61, 2.79, 1.43],
      [-6.84, 0, 0.79],
      [-1.77, -3.07, 1.31],
      [2.44, -4.22, 1.01]
    ],
    backgroundGradient: { r: 9.8, fx: -3.43, fy: -3.43, fr: 0.98, light: 'hsl(11 62% 41%)', dark: 'hsl(11 62% 21%)' },
    outlineColor: 'hsl(11 62% 11%)',
    craterColor: 'hsl(11 62% 15%)',
    rimColor: 'hsl(11 62% 45%)'
  },

  active: {
    body: [
      [15.06, 0],
      [10.73, 7.27],
      [6.57, 11.38],
      [-0.12, 13.84],
      [-6.02, 14.74],
      [-9.74, 8.87],
      [-12.75, 3.78],
      [-15.26, -4.55],
      [-11.73, -8.8],
      [-4.7, -14.6],
      [1.59, -15.07],
      [8.82, -10.64],
      [13.57, -8.34]
    ],
    craters: [
      [8.63, 0, 2.14],
      [7.83, 6.57, 1.18],
      [0.23, 1.32, 1],
      [-5.67, 9.83, 1.19],
      [-9.19, 3.35, 1.17],
      [-8.24, -3, 3.03],
      [-5.09, -8.82, 0.87],
      [0.66, -3.72, 1.07],
      [7.06, -5.93, 1.31]
    ],
    backgroundGradient: {
      r: 15.93,
      fx: -5.57,
      fy: -5.57,
      fr: 1.59,
      light: 'hsl(107 18% 44%)',
      dark: 'hsl(107 18% 24%)'
    },
    outlineColor: 'hsl(107 18% 14%)',
    craterColor: 'hsl(107 18% 18%)',
    rimColor: 'hsl(107 18% 48%)'
  },

  magnetic: {
    body: [
      [15.83, 0],
      [12.92, 10.47],
      [0.1, 15.14],
      [-13.75, 9.34],
      [-16.57, 1.35],
      [-10.1, -11.18],
      [-0.61, -16.28],
      [10.85, -12.59]
    ],
    craters: [
      [13.87, 0, 0.9],
      [9.16, 5.89, 1.13],
      [3.38, 7.4, 2.04],
      [-1.52, 10.55, 1.29],
      [-6.33, 7.3, 1.15],
      [-1.94, 0.57, 1.37],
      [-8.21, -2.41, 1.9],
      [-7.88, -9.09, 1.31],
      [-1.62, -11.27, 1.36],
      [1.42, -3.1, 1.5],
      [8.96, -5.76, 2.61]
    ],
    backgroundGradient: { r: 16.63, fx: -5.82, fy: -5.82, fr: 1.66, light: 'hsl(24 51% 44%)', dark: 'hsl(24 51% 24%)' },
    outlineColor: 'hsl(24 51% 14%)',
    craterColor: 'hsl(24 51% 18%)',
    rimColor: 'hsl(24 51% 48%)'
  },

  opal: {
    body: [
      [19.77, 0],
      [12.59, 11.33],
      [5.34, 13.92],
      [-0.53, 19.77],
      [-9.68, 14.22],
      [-16.71, 4.56],
      [-18.99, -5.52],
      [-13.29, -14.64],
      [-0.61, -14.91],
      [7.06, -14.2],
      [13.22, -9.7]
    ],
    craters: [
      [13.33, 0, 1.75],
      [2.22, 6.83, 2.29],
      [-10.05, 7.31, 2.33],
      [-3.86, -2.8, 3.15],
      [3.16, -9.73, 1.99]
    ],
    backgroundGradient: {
      r: 19.77,
      fx: -6.92,
      fy: -6.92,
      fr: 1.98,
      light: 'hsl(250 11% 30%)',
      dark: 'hsl(250 11% 10%)'
    },
    outlineColor: 'hsl(250 11% 0%)',
    craterColor: 'hsl(250 11% 4%)',
    rimColor: 'hsl(250 11% 34%)',
    additionalGradient: (
      <linearGradient id="asteroid-gradient-_r_g_-2" x1="0" x2="0" y1="0%" y2="100%">
        <stop offset="0%" stop-color="hsl(279, 100%, 55%)"></stop>
        <stop offset="16.666666666666668%" stop-color="hsl(339, 100%, 55%)"></stop>
        <stop offset="33.333333333333336%" stop-color="hsl(39, 100%, 55%)"></stop>
        <stop offset="50%" stop-color="hsl(99, 100%, 55%)"></stop>
        <stop offset="66.66666666666667%" stop-color="hsl(159, 100%, 55%)"></stop>
        <stop offset="83.33333333333333%" stop-color="hsl(219, 100%, 55%)"></stop>
        <stop offset="100%" stop-color="hsl(279, 100%, 55%)"></stop>
      </linearGradient>
    ),
    additionalSvg: (
      <>
        <clipPath>
          <polygon
            points="19.775,0 12.589179202665479,11.332127558757916 5.338599467849177,13.918235200630967 -0.5305717054347957,19.76788098571498 -9.679338381011508,14.22313361437257 -16.707519911611246,4.5621355470477365 -18.987982834620563,-5.523326250743729 -13.291658782206966,-14.641804254168283 -0.6093038870774083,-14.913319535947474 7.057893059546199,-14.196924144327207 13.22236153001414,-9.702790524710059"
            stroke-width="0.7"
            stroke-linejoin="round"
          ></polygon>
        </clipPath>
        <path
          stroke="url(#asteroid-gradient-_r_g_-2)"
          stroke-width="0.5"
          stroke-linecap="round"
          d="M12.770181390779193 11.046684887423874L5.158646067973331 3.0663681876922837M5.158646067973331 3.0663681876922837L9.493553461511148 -4.2521382835861M9.493553461511148 -4.2521382835861L15.15801382552964 -6.8365819221619635M-8.072882435778387 15.196750353696318L-5.7571286999516005 8.621174218486935M-5.7571286999516005 8.621174218486935L2.1148719456157887 2.4409261625344656M2.1148719456157887 2.4409261625344656L4.687922155956012 -4.096519912900004M4.687922155956012 -4.096519912900004L8.23370421125825 -9.452618842354497M8.23370421125825 -9.452618842354497L3.9349075911333045 -14.298559977305262M3.9349075911333045 -14.298559977305262L-1.8715808384493344 -13.197652738620258M-1.8715808384493344 -13.197652738620258L-5.128511629209961 -14.816568264305088M8.23370421125825 -9.452618842354497L10.996997527865263 -11.325166115704663M4.687922155956012 -4.096519912900004L-1.682403485810847 -7.525461771099074M14.455224982226499 -7.877233403379478L4.873126597897664 -2.03001283838488M4.873126597897664 -2.03001283838488L5.231866580147464 4.715008945463289M5.231866580147464 4.715008945463289L12.998649592577257 10.686387730158817M18.11337711558058 -2.4604407602272187L7.74088135620823 -6.6654262344951505M7.74088135620823 -6.6654262344951505L8.414549525500455 -13.207869619492696M-3.0963343747780847 -14.860074946181202L-3.3772046476075857 -7.528867288618882M-3.3772046476075857 -7.528867288618882L-13.804802272067368 -6.1540981026708685M-13.804802272067368 -6.1540981026708685L-14.1767996275566 -1.1807723920847932M-14.1767996275566 -1.1807723920847932L-10.560764200807084 0.9913283834222767M-10.560764200807084 0.9913283834222767L-5.575904594776437 5.281212028718394M-5.575904594776437 5.281212028718394L-3.6906807787963243 10.508850511174531M-14.1767996275566 -1.1807723920847932L-17.254135317894665 2.144701462708022M-13.804802272067368 -6.1540981026708685L-15.823738600180981 -10.588538690154529"
        ></path>
      </>
    )
  },

  platinum: {
    body: [
      [14.24, 0],
      [8.36, 13.04],
      [0.29, 17.79],
      [-10.47, 15.73],
      [-16.06, -0.27],
      [-12.04, -8.04],
      [0.56, -18.89],
      [11.38, -8.23]
    ],
    craters: [
      [9.32, 0, 1.6],
      [0, 8.25, 2.6],
      [-8.72, 0, 1.63],
      [0, -6.59, 2.54]
    ],
    backgroundGradient: { r: 18.9, fx: -6.61, fy: -6.61, fr: 1.89, light: 'hsl(209 8% 76%)', dark: 'hsl(209 8% 56%)' },
    outlineColor: 'hsl(209 8% 46%)',
    craterColor: 'hsl(209 8% 50%)',
    rimColor: 'hsl(209 8% 80%)'
  },

  'christmas:snowball': {
    body: { x: 0, y: 0, r: 31 },
    craters: [],
    backgroundGradient: { r: 31, fx: 0, fy: 30, fr: 3, light: 'hsl(217 44% 76%)', dark: 'hsl(210 60% 99%)' },
    outlineColor: 'hsl(214, 36%, 68%)',
    craterColor: 'hsl(0 0% 0%)',
    rimColor: 'hsl(0 0% 88%)'
  }
};

const OUTLINE_WIDTH = 0.8;

const toPoints = (points: readonly Point[]): string => points.map(([x, y]) => `${x},${y}`).join(' ');

const rimPath = ([cx, cy, r]: Crater): string => {
  const end = (125 * Math.PI) / 180;
  return `M ${cx + r} ${cy} A ${r} ${r} 0 0 1 ${cx + Math.cos(end) * r} ${cy + Math.sin(end) * r}`;
};

type Props = {
  id: string;
};

export function AsteroidIcon({ id }: Props) {
  const gradientId = `asteroid-gradient-${useId().replace(/:/g, '')}`;
  const asteroid = ASTEROID_ICONS[id] ?? ASTEROID_ICONS.regular;
  const { backgroundGradient: gradient } = asteroid;

  let body;
  if (Array.isArray(asteroid.body)) {
    body = (
      <polygon
        points={toPoints(asteroid.body)}
        fill={`url(#${gradientId})`}
        stroke={asteroid.outlineColor}
        strokeWidth={OUTLINE_WIDTH}
        strokeLinejoin="round"
      />
    );
  } else {
    const circle = asteroid.body as Circle;
    body = (
      <circle
        cx={circle.x}
        cy={circle.y}
        r={circle.r}
        fill={`url(#${gradientId})`}
        stroke={asteroid.outlineColor}
        strokeWidth={OUTLINE_WIDTH}
        strokeLinejoin="round"
      ></circle>
    );
  }

  return (
    <svg viewBox="-32 -32 64 64" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          cx={0}
          cy={0}
          r={gradient.r}
          fx={gradient.fx}
          fy={gradient.fy}
          fr={gradient.fr}
        >
          <stop offset="0" stopColor={gradient.light} />
          <stop offset="1" stopColor={gradient.dark} />
        </radialGradient>
        {asteroid.additionalGradient}
      </defs>

      {body}

      {asteroid.craters.map(crater => (
        <g key={`${crater[0]},${crater[1]}`}>
          <circle cx={crater[0]} cy={crater[1]} r={crater[2]} fill={asteroid.craterColor} />
          <path
            d={rimPath(crater)}
            fill="none"
            stroke={asteroid.rimColor}
            strokeWidth={Math.max(0.45, crater[2] * 0.22)}
            strokeLinecap="round"
          />
        </g>
      ))}

      {asteroid.additionalSvg}
    </svg>
  );
}
