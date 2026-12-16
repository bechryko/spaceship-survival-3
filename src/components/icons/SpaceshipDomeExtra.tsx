import { useId } from 'react';
import type { SpaceshipShapeExtra } from 'spaceship-survival-3/Game/spaceships';

type DomeExtra = Extract<SpaceshipShapeExtra, { type: 'dome' }>;

interface Props {
  dome: DomeExtra;
}

function Canopy({ r }: { r: number }) {
  const fruit: [number, number, string][] = [
    [0.5, -0.3, '#ff5a4d'],
    [-0.45, 0.35, '#ffb03b'],
    [0.2, 0.55, '#ff5a4d'],
    [-0.3, -0.55, '#ffb03b'],
    [0.62, 0.2, '#ff5a4d']
  ];

  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <circle
          key={`outer-${i}`}
          cx={Math.cos((i / 8) * Math.PI * 2) * r * 0.52}
          cy={Math.sin((i / 8) * Math.PI * 2) * r * 0.52}
          r={r * 0.36}
          fill="#2f8a3e"
        />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <circle
          key={`inner-${i}`}
          cx={Math.cos((i / 6) * Math.PI * 2 + 0.5) * r * 0.3}
          cy={Math.sin((i / 6) * Math.PI * 2 + 0.5) * r * 0.3}
          r={r * 0.3}
          fill="#47ad55"
        />
      ))}
      <circle r={r * 0.26} fill="#6fd17a" />
      <circle cx={-r * 0.06} cy={-r * 0.08} r={r * 0.12} fill="#9be8a0" />
      {fruit.map(([x, y, color]) => (
        <circle key={`${x},${y}`} cx={x * r} cy={y * r} r={r * 0.07} fill={color} />
      ))}
    </>
  );
}

function Crops({ r }: { r: number }) {
  const rows = [-2, -1, 0, 1, 2];
  const tufts = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

  return (
    <>
      {rows.map(row => (
        <g key={row}>
          <line
            x1={-r}
            x2={r}
            y1={row * r * 0.34}
            y2={row * r * 0.34}
            stroke="rgba(60, 40, 15, 0.6)"
            strokeWidth={r * 0.07}
          />
          {tufts.map(i => (
            <circle
              key={i}
              cx={i * r * 0.26}
              cy={row * r * 0.34 - r * 0.05}
              r={r * 0.11}
              fill={(i + row) % 2 === 0 ? '#6cbf4a' : '#e8c64a'}
            />
          ))}
        </g>
      ))}
    </>
  );
}

function Animals({ r }: { r: number }) {
  const sheep: [number, number][] = [
    [-0.4, -0.3],
    [0.35, -0.05],
    [-0.15, 0.42]
  ];

  return (
    <>
      {sheep.map(([x, y]) => (
        <g key={`${x},${y}`}>
          <ellipse cx={x * r} cy={y * r} rx={r * 0.24} ry={r * 0.17} fill="#f4efe2" />
          <circle cx={(x + 0.2) * r} cy={y * r - r * 0.02} r={r * 0.08} fill="#3a3a40" />
        </g>
      ))}
      <ellipse
        cx={0.42 * r}
        cy={0.45 * r}
        rx={r * 0.2}
        ry={r * 0.13}
        transform={`rotate(17.2 ${0.42 * r} ${0.45 * r})`}
        fill="#9a6a3a"
      />
      <circle cx={0.58 * r} cy={0.5 * r} r={r * 0.07} fill="#5a3a1a" />
    </>
  );
}

function Lab({ r }: { r: number }) {
  const plants: [number, number, string][] = [
    [-0.35, -0.2, '#c58cff'],
    [0.3, -0.35, '#6ef0ff'],
    [0.1, 0.25, '#ff7ad9'],
    [-0.4, 0.4, '#6ef0ff']
  ];
  const bubbles: [number, number, number][] = [
    [0.5, 0.1, 0.07],
    [-0.1, -0.5, 0.05],
    [0, 0, 0.06]
  ];

  return (
    <>
      <circle r={r * 0.85} fill="rgba(182, 119, 255, 0.3)" />
      {plants.map(([x, y, color]) => {
        const turn = x * 3;
        const points = Array.from({ length: 10 }, (_, spike) => {
          const reach = spike % 2 === 0 ? r * 0.3 : r * 0.12;
          const angle = (spike / 10) * Math.PI * 2 + turn;
          return `${(x * r + Math.cos(angle) * reach).toFixed(2)},${(y * r + Math.sin(angle) * reach).toFixed(2)}`;
        }).join(' ');

        return <polygon key={`${x},${y}`} points={points} fill={color} />;
      })}
      {bubbles.map(([x, y, size]) => (
        <circle key={`${x},${y}`} cx={x * r} cy={y * r} r={size * r} fill="rgba(220, 250, 255, 0.7)" />
      ))}
    </>
  );
}

function Flowers({ r }: { r: number }) {
  const colors = ['#ff8fb8', '#ffe066', '#ffffff', '#ff8fb8', '#ffe066'];

  return (
    <>
      {Array.from({ length: 5 }, (_, i) => {
        const angle = i * 1.9;
        return (
          <ellipse
            key={`leaf-${i}`}
            cx={Math.cos(angle) * r * 0.5}
            cy={Math.sin(angle) * r * 0.5}
            rx={r * 0.22}
            ry={r * 0.09}
            transform={`rotate(${(angle * 180) / Math.PI} ${Math.cos(angle) * r * 0.5} ${Math.sin(angle) * r * 0.5})`}
            fill="#2f8a3e"
          />
        );
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const angle = i * 2.4;
        const distance = r * (0.15 + 0.07 * i);
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        return (
          <g key={`flower-${i}`}>
            <circle cx={x} cy={y} r={r * 0.13} fill={colors[i % colors.length]} />
            <circle cx={x} cy={y} r={r * 0.05} fill="#c98a1a" />
          </g>
        );
      })}
    </>
  );
}

/** A glass dome with a garden in it, for a ship icon. */
export default function SpaceshipDomeExtra({ dome }: Props) {
  const { x, y, r, kind, floorColor } = dome;
  // Each dome needs its own clip path id, since a ship has several
  const clipId = `dome-clip-${useId().replace(/:/g, '')}`;

  // The shine on the glass: an arc at the upper left
  const shineRadius = r * 0.74;
  const shineStart = Math.PI * 1.08;
  const shineEnd = Math.PI * 1.55;
  const shine = `M ${Math.cos(shineStart) * shineRadius} ${Math.sin(shineStart) * shineRadius} A ${shineRadius} ${shineRadius} 0 0 1 ${Math.cos(shineEnd) * shineRadius} ${Math.sin(shineEnd) * shineRadius}`;

  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={clipId}>
        <circle r={r - 0.4} />
      </clipPath>

      <g clipPath={`url(#${clipId})`}>
        <circle r={r} fill={floorColor} />
        {kind === 'canopy' && <Canopy r={r} />}
        {kind === 'crops' && <Crops r={r} />}
        {kind === 'animals' && <Animals r={r} />}
        {kind === 'lab' && <Lab r={r} />}
        {kind === 'flowers' && <Flowers r={r} />}
      </g>

      {/* The glass, and the metal rim around it */}
      <circle r={r} fill="rgba(170, 230, 255, 0.28)" stroke="rgba(25, 45, 55, 0.75)" strokeWidth="1.2" />
      <circle r={r - 0.9} fill="none" stroke="rgba(220, 245, 255, 0.55)" strokeWidth="0.7" />
      <path d={shine} fill="none" stroke="rgba(255, 255, 255, 0.65)" strokeWidth={r * 0.14} strokeLinecap="round" />
    </g>
  );
}
