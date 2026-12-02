import { useId } from 'react';
import { Circle, Point } from 'spaceship-survival-3/Game/models';

type Crater = readonly [number, number, number];

interface AsteroidLook {
  body: readonly Point[] | Circle;
  craters: readonly Crater[];
  backgroundGradient: { r: number; fx: number; fy: number; fr: number; light: string; dark: string };
  outlineColor: string;
  craterColor: string;
  rimColor: string;
}

const ASTEROID_ICONS: Record<string, AsteroidLook> = {
  regular: {
    body: [
      [12.954519825187626, 0],
      [10.543870552533383, 4.752913462664098],
      [7.83350777799767, 13.055143848002977],
      [-0.662011790574051, 14.672503967943081],
      [-10.538519324880003, 10.988186176031544],
      [-13.946159109645654, 6.107804113463982],
      [-13.194949643095825, -5.960020398729913],
      [-9.237897744688915, -10.571696245989077],
      [-0.9697827804812921, -15.106885318578845],
      [5.443067533870165, -12.427264646706053],
      [11.581651296448895, -6.872695518517987]
    ],
    craters: [
      [8.998355796889989, 0, 1.2727455543974788],
      [5.30065026300511, 4.44777368068734, 2.398776298675458],
      [1.8796739747368703, 10.660160839733766, 0.9733034739643506],
      [-4.136797182524019, 7.1651429007393865, 2.0404153274165973],
      [-10.411452735047636, 3.789458891026783, 1.2291451136066958],
      [-5.704506716097946, -2.076270645831294, 1.0753131380117564],
      [-0.46355582958947156, -0.8029022489937041, 1.1542209148898441],
      [1.6834548070016604, -9.547346641096578, 2.1418936546827267],
      [4.706799167947098, -3.949473445849941, 1.6962878955979577]
    ],
    backgroundGradient: {
      r: 15.225,
      fx: -5.328749999999999,
      fy: -5.328749999999999,
      fr: 1.5225,
      light: 'hsl(31 13% 50%)',
      dark: 'hsl(31 13% 30%)'
    },
    outlineColor: 'hsl(31 13% 20%)',
    craterColor: 'hsl(31 13% 24%)',
    rimColor: 'hsl(31 13% 54%)'
  },

  ice: {
    body: [
      [15.170453541433712, 0],
      [7.6327205699992104, 4.123402649346522],
      [11.195449611104433, 12.855627627611332],
      [7.139429265553402, 13.062701745699972],
      [1.845776836240971, 19.621176992740736],
      [-5.794523422443885, 12.143285565073503],
      [-12.224337262187866, 15.486719197184986],
      [-14.636048422509868, 7.917811497686016],
      [-22.823711950085933, -1.5916137260327199],
      [-17.65697087577687, -5.599474438265279],
      [-6.47848310952689, -7.309302456322006],
      [-8.415898464348501, -18.15035572497639],
      [-0.04124131970664219, -23.1564523267292],
      [4.46923635293301, -13.439980624819535],
      [15.32186582452327, -18.91554212559888],
      [15.633636597275661, -6.670792151553934]
    ],
    craters: [
      [6.2919093985920584, 0, 2.149566482438531],
      [4.294986724513895, 9.404709078780932, 1.7873176586899346],
      [-0.6877175394668713, 4.783180550820248, 1.3046369559298805],
      [-6.789511322712197, 7.835513760765323, 1.5108119050458153],
      [-9.360748821889093, 2.7485638478482417, 1.4979337370432677],
      [-10.333776630568577, -3.0342705908422998, 1.8606465827445375],
      [-2.8128313480047846, -3.2461804224813147, 2.357602455057788],
      [-2.0421526855077077, -14.203483910993565, 1.0657701452739217],
      [2.992166093374803, -6.551929826224888, 1.8093423138597657],
      [9.453065308075583, -6.075116188123903, 1.5240891887738224]
    ],
    backgroundGradient: {
      r: 24.342499999999998,
      fx: -8.519874999999999,
      fy: -8.519874999999999,
      fr: 2.43425,
      light: 'hsl(197 61% 78%)',
      dark: 'hsl(197 61% 58%)'
    },
    outlineColor: 'hsl(197 61% 48%)',
    craterColor: 'hsl(197 61% 52%)',
    rimColor: 'hsl(197 61% 82%)'
  },

  iron: {
    body: [
      [12.723576898109421, 0],
      [10.244651042690837, 7.0127819523750405],
      [7.613371863331024, 10.76558656982572],
      [1.2099668732339057, 13.2448473062424],
      [-5.570169124437061, 12.077384481963305],
      [-10.985912064465177, 7.4966483252076355],
      [-12.540102950096253, 0.14432742638356483],
      [-11.797860484113388, -6.140072312065699],
      [-6.64393239441932, -10.144069304865534],
      [-1.5114631616516732, -11.956906818301274],
      [6.34911430180863, -10.333103538845378],
      [11.57181597610641, -6.556147879290734]
    ],
    craters: [
      [6.620306538098381, 0, 0.5766975939560153],
      [5.510999136723684, 4.624277343043151, 1.6257227782034294],
      [1.9175524291530572, 10.874980229619506, 1.1044759815664489],
      [-3.5348769072532633, 6.122586401864593, 1.6968347538044843],
      [-8.410720504719265, 3.061251912450224, 2.078243260306764],
      [-4.514624446191844, -1.6431889173043692, 0.7249787686239364],
      [-4.882237316524469, -8.456283086829105, 1.013109807460098],
      [1.666741795218789, -9.452562441221323, 0.9982107732582212],
      [4.754410447585372, -3.9894240530342953, 0.7529720499755788]
    ],
    backgroundGradient: {
      r: 13.299999999999999,
      fx: -4.654999999999999,
      fy: -4.654999999999999,
      fr: 1.33,
      light: 'hsl(0 0% 89%)',
      dark: 'hsl(0 0% 69%)'
    },
    outlineColor: 'hsl(0 0% 59%)',
    craterColor: 'hsl(0 0% 63%)',
    rimColor: 'hsl(0 0% 93%)'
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
    </svg>
  );
}
