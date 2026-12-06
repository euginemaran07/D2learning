import React from 'react';
import {
  ABACUS_ROWS,
  BEADS_PER_ROW,
  RAINBOW_ROW_COLORS,
  type AbacusRowsState,
} from '../../features/three/abacusMath';

interface AbacusPosterSvgProps {
  rows: AbacusRowsState;
  onBeadClick?: (rowIndex: number, beadIndex: number) => void;
  className?: string;
}

export const AbacusPosterSvg: React.FC<AbacusPosterSvgProps> = ({
  rows,
  onBeadClick,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 420 340"
      className={`w-full h-auto select-none ${className}`}
      role={onBeadClick ? undefined : 'img'}
      aria-label={onBeadClick ? undefined : '10-row rainbow counting abacus illustration'}
    >
      <defs>
        <linearGradient id="d2-wood-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8C5A32" />
          <stop offset="100%" stopColor="#5C381B" />
        </linearGradient>
      </defs>

      {/* Outer wooden frame */}
      <rect x="14" y="14" width="392" height="312" rx="22" fill="url(#d2-wood-frame)" />
      <rect x="30" y="30" width="360" height="280" rx="14" fill="#FFFDF7" opacity="0.96" />

      {/* Horizontal steel rods + 10x10 rainbow beads */}
      {Array.from({ length: ABACUS_ROWS }, (_, rowIdx) => {
        const y = 48 + rowIdx * 26;
        const activeCount = rows[rowIdx] ?? 0;
        const color = RAINBOW_ROW_COLORS[rowIdx % RAINBOW_ROW_COLORS.length];
        return (
          <g key={`svg-row-${rowIdx}`}>
            <line
              x1="34"
              y1={y}
              x2="386"
              y2={y}
              stroke="#B8B0A4"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {Array.from({ length: BEADS_PER_ROW }, (__, beadIdx) => {
              const isActive = beadIdx < activeCount;
              const x = isActive ? 50 + beadIdx * 22 : 166 + beadIdx * 22;
              return (
                <g
                  key={`svg-bead-${rowIdx}-${beadIdx}`}
                  transform={`translate(${x}, ${y})`}
                  style={{
                    transition: 'transform 220ms cubic-bezier(0.3, 1.3, 0.5, 1)',
                    cursor: onBeadClick ? 'pointer' : 'default',
                  }}
                  onClick={onBeadClick ? () => onBeadClick(rowIdx, beadIdx) : undefined}
                >
                  <ellipse cx="0" cy="2.5" rx="9.5" ry="9" fill="#00000022" />
                  <ellipse cx="0" cy="0" rx="9.5" ry="9" fill={color} />
                  <ellipse cx="-2.5" cy="-3" rx="3.2" ry="2" fill="#FFFFFF" opacity="0.45" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};
