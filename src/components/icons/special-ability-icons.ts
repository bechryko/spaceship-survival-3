import { SpecialAbilityName } from 'spaceship-survival-3/Game/spaceships';

interface IconPath {
  kind: 'path';
  d: string;
}

interface IconCircle {
  kind: 'circle';
  cx: number;
  cy: number;
  r: number;
}

interface IconRect {
  kind: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
}

type IconShape = IconPath | IconCircle | IconRect;

function path(d: string): IconPath {
  return { kind: 'path', d };
}

export const SPECIAL_ABILITY_ICON_SHAPES: Record<SpecialAbilityName, IconShape[]> = {
  [SpecialAbilityName.STRONGER_ENGINES]: [path('M6 11l6-6 6 6'), path('M6 18l6-6 6 6')],

  [SpecialAbilityName.BOMB]: [
    { kind: 'circle', cx: 10.5, cy: 14, r: 6 },
    path('M15 9.5l2.2-2.2c1-1 2.4-1 3.2-.3'),
    path('M20.5 3.5v1.8M23 5.5h-1.8M22.3 3.7l-1.2 1.2')
  ],

  [SpecialAbilityName.SHIELD_GENERATOR]: [path('M12 3l7 3v5.5c0 4.4-2.9 7.6-7 9.5-4.1-1.9-7-5.1-7-9.5V6z')],

  [SpecialAbilityName.URGENT_ORDERS]: [{ kind: 'circle', cx: 12, cy: 12, r: 8.5 }, path('M12 7v5l3.2 2')],

  [SpecialAbilityName.ROCKET_SUPPORT]: [
    path('M10 11.5v3.5l-9 -9h3.5c0.5 -2 4.5 -5 9.5 -5c0 0 0.5 0 1 0c0 -0.5 0 0.5 0 1c0 5 -3 9 -5 9.5'),
    path('M4 12l-1 1'),
    path('M5.5 13.5l-1 1'),
    path('M2.5 10.5l-1 1'),
    path('M18 19.5v3.5l-9 -9h3.5c0.5 -2 4.5 -5 9.5 -5c0 0 0.5 0 1 0c0 -0.5 0 0.5 0 1c0 5 -3 9 -5 9.5'),
    path('M12 20l-1 1'),
    path('M13.5 21.5l-1 1'),
    path('M10.5 18.5l-1 1')
  ],

  [SpecialAbilityName.REBUILD]: [
    path(
      'M22,8.5A6.5,6.5,0,0,1,15.5,15a6.38,6.38,0,0,1-2-.3L6.62,21.62,2.38,17.38,9.3,10.46a6.38,6.38,0,0,1-.3-2,6.49,6.49,0,0,1,9.34-5.84L14,7l3,3,4.34-4.34A6.45,6.45,0,0,1,22,8.5Z'
    )
  ],

  [SpecialAbilityName.SHIELD_TUNNEL]: [
    { kind: 'rect', x: 2, y: 7, width: 20, height: 10, rx: 5 },
    path('M9 9.3l2.34 1.35v2.7L9 14.7l-2.34-1.35v-2.7z'),
    path('M13.68 9.3l2.34 1.35v2.7l-2.34 1.35-2.34-1.35v-2.7z'),
    path('M18 9.6l1.4 4.8')
  ]
};
