type IconShape = IconPath | IconCircle | IconRect;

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

function path(d: string): IconPath {
  return { kind: 'path', d };
}

export const svgIconShapes: Record<string, IconShape[]> = {
  specialAbilityStrongerEngines: [path('M6 11l6-6 6 6'), path('M6 18l6-6 6 6')],

  specialAbilityBomb: [
    { kind: 'circle', cx: 10.5, cy: 14, r: 6 },
    path('M15 9.5l2.2-2.2c1-1 2.4-1 3.2-.3'),
    path('M20.5 3.5v1.8M23 5.5h-1.8M22.3 3.7l-1.2 1.2')
  ],

  specialAbilityShieldGenerator: [path('M12 3l7 3v5.5c0 4.4-2.9 7.6-7 9.5-4.1-1.9-7-5.1-7-9.5V6z')],

  specialAbilityUrgentOrders: [
    path('M9.97 3.08Q9.9 8.66 11.64 14.57Q15.36 9.65 17.25 4.41z'),
    { kind: 'circle', cx: 10.76, cy: 19.39, r: 1.8 }
  ],

  specialAbilityRocketSupport: [
    path('M10 11.5v3.5l-9 -9h3.5c0.5 -2 4.5 -5 9.5 -5c0 0 0.5 0 1 0c0 -0.5 0 0.5 0 1c0 5 -3 9 -5 9.5'),
    path('M4 12l-1 1'),
    path('M5.5 13.5l-1 1'),
    path('M2.5 10.5l-1 1'),
    path('M18 19.5v3.5l-9 -9h3.5c0.5 -2 4.5 -5 9.5 -5c0 0 0.5 0 1 0c0 -0.5 0 0.5 0 1c0 5 -3 9 -5 9.5'),
    path('M12 20l-1 1'),
    path('M13.5 21.5l-1 1'),
    path('M10.5 18.5l-1 1')
  ],

  specialAbilityRebuild: [
    path(
      'M22,8.5A6.5,6.5,0,0,1,15.5,15a6.38,6.38,0,0,1-2-.3L6.62,21.62,2.38,17.38,9.3,10.46a6.38,6.38,0,0,1-.3-2,6.49,6.49,0,0,1,9.34-5.84L14,7l3,3,4.34-4.34A6.45,6.45,0,0,1,22,8.5Z'
    )
  ],

  specialAbilityShieldTunnel: [
    { kind: 'rect', x: 2, y: 7, width: 20, height: 10, rx: 5 },
    path('M9 9.3l2.34 1.35v2.7L9 14.7l-2.34-1.35v-2.7z'),
    path('M13.68 9.3l2.34 1.35v2.7l-2.34 1.35-2.34-1.35v-2.7z'),
    path('M18 9.6l1.4 4.8')
  ],

  specialAbilityAsteroidScanner: [
    path('M12 21L4 4M12 21L20 4'),
    path('M10.3 17.2a2.4 2.4 0 0 1 3.4 0'),
    path('M8.2 13a5 5 0 0 1 7.6 0'),
    { kind: 'circle', cx: 13.4, cy: 6.8, r: 1.7 }
  ],

  specialAbilityParticleAccelerator: [
    path(
      'M9.87868 5.63603L10.5858 4.92892C12.9289 2.58577 16.7279 2.58577 19.0711 4.92892C21.4142 7.27207 21.4142 11.0711 19.0711 13.4142L16.9498 15.5355M7.75736 7.75735L5.63604 9.87867M3.51472 12L2.80762 12.7071M14.8284 17.6568L13.4142 19.0711M12.7071 14.1213L12 14.8284M9.87868 16.9497L7.75736 19.0711M9.87868 11.2929L3.51472 17.6568'
    )
  ],

  specialAbilityCoilOvercharge: [
    path(
      'M12.261 1.03462C12.6971 1.15253 13 1.54819 13 1.99997V8.99997H19C19.3581 8.99997 19.6888 9.19141 19.8671 9.50191C20.0455 9.8124 20.0442 10.1945 19.8638 10.5038L12.8638 22.5038C12.6361 22.8941 12.1751 23.0832 11.739 22.9653C11.3029 22.8474 11 22.4517 11 22V15H5C4.64193 15 4.3112 14.8085 4.13286 14.498Z'
    )
  ],

  specialAbilityCaptureNet: [path('m3 3h18 v18 h-18 zm6 0 v18m6 -18 v18m-12 -12 h18m-18 6 h18')],

  christmasGiftSnowstorm: [
    { kind: 'circle', cx: 21, cy: 6, r: 1 },
    { kind: 'circle', cx: 21, cy: 18, r: 1 },
    { kind: 'circle', cx: 18, cy: 20, r: 1 },
    { kind: 'circle', cx: 18, cy: 4, r: 1 },
    { kind: 'circle', cx: 21, cy: 12, r: 1 },
    { kind: 'circle', cx: 18, cy: 9, r: 1 },
    { kind: 'circle', cx: 18, cy: 15, r: 1 },
    path(
      'M15,10H8c-1.7,0-3-1.3-3-3s1.3-3,3-3c0.9,0,1.7,0.4,2.2,1c0.4,0.4,0.3,1-0.1,1.4c-0.4,0.4-1,0.3-1.4-0.1    C8.6,6.1,8.3,6,8,6C7.4,6,7,6.4,7,7s0.4,1,1,1h7c0.6,0,1,0.4,1,1S15.6,10,15,10z'
    ),
    path(
      'M5,17c-1.7,0-3-1.3-3-3s1.3-3,3-3h13c0.6,0,1,0.4,1,1s-0.4,1-1,1H5c-0.6,0-1,0.4-1,1s0.4,1,1,1c0.3,0,0.6-0.1,0.7-0.3    c0.4-0.4,1-0.4,1.4-0.1c0.4,0.4,0.4,1,0.1,1.4C6.7,16.6,5.9,17,5,17z'
    ),
    path(
      'M11,20c-1.7,0-3-1.3-3-3s1.3-3,3-3h4c0.6,0,1,0.4,1,1s-0.4,1-1,1h-4c-0.6,0-1,0.4-1,1s0.4,1,1,1c0.3,0,0.6-0.1,0.8-0.4    c0.3-0.4,1-0.5,1.4-0.2c0.4,0.3,0.5,1,0.2,1.4C12.8,19.6,11.9,20,11,20z'
    )
  ],

  christmasGiftDefrostRocket: [
    path('M14 15.5v3.5l-9 -9h3.5c0.5 -2 4.5 -5 9.5 -5c0 0 0.5 0 1 0c0 -0.5 0 0.5 0 1c0 5 -3 9 -5 9.5'),
    path('M12.5 6l4 4'),
    path('M8 16l-1 1'),
    path('M9.5 17.5l-1 1'),
    path('M6.5 14.5l-1 1')
  ],

  christmasGiftDecorations: [
    path(
      'M14 5V4C14 2.89543 13.1046 2 12 2C10.8954 2 10 2.89543 10 4V5M19.1332 9.37408C17.2127 11.0116 14.7219 12 12.0002 12C9.27853 12 6.78773 11.0116 4.86719 9.37408M19.9794 13.5711C17.975 15.6831 15.141 17 11.9995 17C8.8579 17 6.02394 15.6831 4.01953 13.5711M20 13C20 17.4183 16.4183 21 12 21C7.58172 21 4 17.4183 4 13C4 8.58172 7.58172 5 12 5C16.4183 5 20 8.58172 20 13Z'
    )
  ]
};
