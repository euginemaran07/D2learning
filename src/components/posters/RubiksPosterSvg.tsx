import React from 'react';

interface RubiksPosterSvgProps {
  scrambled?: boolean;
  className?: string;
}

const SOLVED_TOP = Array(9).fill('#FFFFFF');
const SOLVED_LEFT = Array(9).fill('#6B33D6');
const SOLVED_RIGHT = Array(9).fill('#5A9E3B');

const SCRAMBLED_TOP = [
  '#F8B91E',
  '#FFFFFF',
  '#3AA6F0',
  '#5A9E3B',
  '#FFFFFF',
  '#F26A21',
  '#FFFFFF',
  '#6B33D6',
  '#F8B91E',
];
const SCRAMBLED_LEFT = [
  '#6B33D6',
  '#F26A21',
  '#FFFFFF',
  '#3AA6F0',
  '#6B33D6',
  '#F8B91E',
  '#5A9E3B',
  '#6B33D6',
  '#FFFFFF',
];
const SCRAMBLED_RIGHT = [
  '#5A9E3B',
  '#3AA6F0',
  '#F8B91E',
  '#FFFFFF',
  '#5A9E3B',
  '#6B33D6',
  '#F26A21',
  '#5A9E3B',
  '#3AA6F0',
];

export const RubiksPosterSvg: React.FC<RubiksPosterSvgProps> = ({
  scrambled = false,
  className = '',
}) => {
  const topColors = scrambled ? SCRAMBLED_TOP : SOLVED_TOP;
  const leftColors = scrambled ? SCRAMBLED_LEFT : SOLVED_LEFT;
  const rightColors = scrambled ? SCRAMBLED_RIGHT : SOLVED_RIGHT;

  // Isometric basis vectors centered at (160, 148)
  const cx = 160;
  const cy = 148;
  const step = 30;
  const iso = (u: number, v: number): [number, number] => [
    cx + (u - v) * step * 0.866,
    cy + (u + v) * step * 0.5,
  ];

  const renderTile = (
    p1: [number, number],
    p2: [number, number],
    p3: [number, number],
    p4: [number, number],
    fill: string,
    key: string
  ) => (
    <polygon
      key={key}
      points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]} ${p4[0]},${p4[1]}`}
      fill={fill}
      stroke="#172347"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
  );

  return (
    <svg
      viewBox="0 0 320 300"
      className={`w-full h-auto select-none ${className}`}
      role="img"
      aria-label={
        scrambled ? "Scrambled 3x3 Rubik's Cube illustration" : "3x3 Rubik's Cube illustration"
      }
    >
      {/* Top face (z up -> u, v in 0..3 shifted to center) */}
      {Array.from({ length: 9 }, (_, i) => {
        const r = Math.floor(i / 3);
        const c = i % 3;
        const p1 = iso(c - 3, r - 3);
        const p2 = iso(c - 2, r - 3);
        const p3 = iso(c - 2, r - 2);
        const p4 = iso(c - 3, r - 2);
        return renderTile(p1, p2, p3, p4, topColors[i], `top-${i}`);
      })}

      {/* Left face */}
      {Array.from({ length: 9 }, (_, i) => {
        const r = Math.floor(i / 3);
        const c = i % 3;
        const base = (col: number, row: number): [number, number] => {
          const [x, y] = iso(col - 3, 0);
          return [x, y + row * step];
        };
        return renderTile(
          base(c, r),
          base(c + 1, r),
          base(c + 1, r + 1),
          base(c, r + 1),
          leftColors[i],
          `left-${i}`
        );
      })}

      {/* Right face */}
      {Array.from({ length: 9 }, (_, i) => {
        const r = Math.floor(i / 3);
        const c = i % 3;
        const base = (col: number, row: number): [number, number] => {
          const [x, y] = iso(0, col - 3);
          return [x, y + row * step];
        };
        return renderTile(
          base(c, r),
          base(c + 1, r),
          base(c + 1, r + 1),
          base(c, r + 1),
          rightColors[i],
          `right-${i}`
        );
      })}
    </svg>
  );
};
