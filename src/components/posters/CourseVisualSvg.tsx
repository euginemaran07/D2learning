import React from 'react';

export type PosterVisualKind =
  | 'abacus'
  | 'vedic'
  | 'finger-math'
  | 'rubiks'
  | 'us-math'
  | 'phonics'
  | 'tamil'
  | 'hindi'
  | 'handwriting'
  | 'camp'
  | 'summer-camp'
  | 'teacher-training';

interface CourseVisualSvgProps {
  kind: PosterVisualKind;
  accentHex?: string;
  className?: string;
}

export const CourseVisualSvg: React.FC<CourseVisualSvgProps> = ({
  kind,
  accentHex = '#11522b',
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 320 180"
      className={`w-full h-auto select-none ${className}`}
      aria-hidden="true"
    >
      <rect width="320" height="180" rx="18" fill={accentHex} fillOpacity="0.08" />
      {/* Subtle graph lines */}
      <path
        d="M40 0 V180 M80 0 V180 M120 0 V180 M160 0 V180 M200 0 V180 M240 0 V180 M280 0 V180 M0 45 H320 M0 90 H320 M0 135 H320"
        stroke="#11522b"
        strokeOpacity="0.07"
        strokeWidth="1"
      />

      {kind === 'abacus' && (
        <g transform="translate(55, 28)">
          <rect x="0" y="0" width="210" height="124" rx="14" fill="#0a3b1e" />
          <rect x="12" y="12" width="186" height="100" rx="8" fill="#f7fbf8" />
          {[0, 1, 2, 3].map((r) => {
            const colors = ['#11522b', '#1a6839', '#268049', '#3c9961'];
            const y = 28 + r * 22;
            return (
              <g key={r}>
                <line x1="16" y1={y} x2="194" y2={y} stroke="#b6dec6" strokeWidth="2.5" />
                {[0, 1, 2, 3, 4].map((b) => (
                  <circle
                    key={b}
                    cx={b < r + 2 ? 32 + b * 17 : 120 + b * 16}
                    cy={y}
                    r="7.5"
                    fill={colors[r]}
                  />
                ))}
              </g>
            );
          })}
        </g>
      )}

      {(kind === 'vedic' || kind === 'us-math') && (
        <g transform="translate(36, 28)">
          <rect x="0" y="0" width="248" height="124" rx="16" fill="#0a3b1e" />
          <text
            x="124"
            y="54"
            textAnchor="middle"
            fill="#b6dec6"
            fontFamily="monospace"
            fontWeight="700"
            fontSize="26"
          >
            {kind === 'vedic' ? '34 × 11 = 374' : '3/4 + 1/8 = 7/8'}
          </text>
          <text
            x="124"
            y="88"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="sans-serif"
            fontWeight="600"
            fontSize="14"
          >
            {kind === 'vedic' ? '3  (3+4)  4 → Mental Speed' : 'Visual Models & Word Problems'}
          </text>
        </g>
      )}

      {kind === 'finger-math' && (
        <g transform="translate(42, 24)">
          <rect
            x="0"
            y="0"
            width="236"
            height="132"
            rx="16"
            fill="#FFFFFF"
            stroke="#268049"
            strokeWidth="3"
          />
          <text
            x="118"
            y="42"
            textAnchor="middle"
            fill="#0a3b1e"
            fontWeight="800"
            fontSize="22"
          >
            2 + 2 = 4
          </text>
          <circle cx="72" cy="86" r="22" fill="#b6dec6" fillOpacity="0.45" />
          <circle cx="164" cy="86" r="22" fill="#7fbf98" fillOpacity="0.35" />
          <text
            x="72"
            y="92"
            textAnchor="middle"
            fill="#0a3b1e"
            fontWeight="800"
            fontSize="16"
          >
            0–9
          </text>
          <text
            x="164"
            y="92"
            textAnchor="middle"
            fill="#0a3b1e"
            fontWeight="800"
            fontSize="16"
          >
            10–90
          </text>
          <text
            x="118"
            y="120"
            textAnchor="middle"
            fill="#1a6839"
            fontWeight="700"
            fontSize="11"
          >
            Addition · Subtraction · Tables
          </text>
        </g>
      )}

      {kind === 'rubiks' && (
        <g transform="translate(106, 26)">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const palette = [
                '#0a3b1e',
                '#11522b',
                '#1a6839',
                '#268049',
                '#7fbf98',
                '#FFFFFF',
              ];
              return (
                <rect
                  key={`${r}-${c}`}
                  x={c * 36}
                  y={r * 36}
                  width="32"
                  height="32"
                  rx="6"
                  fill={palette[(r * 3 + c) % palette.length]}
                  stroke="#0a3b1e"
                  strokeWidth="2.5"
                />
              );
            })
          )}
        </g>
      )}

      {(kind === 'phonics' || kind === 'handwriting') && (
        <g transform="translate(36, 26)">
          <rect
            x="0"
            y="0"
            width="248"
            height="128"
            rx="16"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="3"
          />
          <line
            x1="20"
            y1="54"
            x2="228"
            y2="54"
            stroke="#7fbf98"
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />
          <line x1="20" y1="86" x2="228" y2="86" stroke="#268049" strokeWidth="1.5" />
          <text
            x="124"
            y="76"
            textAnchor="middle"
            fill="#0a3b1e"
            fontWeight="800"
            fontSize="34"
          >
            {kind === 'phonics' ? 's · a · t → sat' : 'Aa Bb Cc'}
          </text>
          <text
            x="124"
            y="112"
            textAnchor="middle"
            fill="#1a6839"
            fontWeight="700"
            fontSize="12"
          >
            {kind === 'phonics'
              ? '42 Sounds · Blending · Grammar'
              : 'Neat Strokes · Cursive & Print'}
          </text>
        </g>
      )}

      {(kind === 'tamil' || kind === 'hindi') && (
        <g transform="translate(36, 26)">
          <rect
            x="0"
            y="0"
            width="248"
            height="128"
            rx="16"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="3"
          />
          <text
            x="124"
            y="64"
            textAnchor="middle"
            fill="#0a3b1e"
            fontWeight="800"
            fontSize="30"
          >
            {kind === 'tamil' ? 'அ ஆ இ ஈ · க' : 'अ आ इ ई · क'}
          </text>
          <text
            x="124"
            y="104"
            textAnchor="middle"
            fill="#1a6839"
            fontWeight="700"
            fontSize="13"
          >
            {kind === 'tamil' ? 'உயிர் · மெய் · உயிர்மெய்' : 'स्वर · व्यंजन · मात्राएँ'}
          </text>
        </g>
      )}

      {(kind === 'camp' || kind === 'summer-camp' || kind === 'teacher-training') && (
        <g transform="translate(34, 24)">
          <rect x="0" y="0" width="252" height="132" rx="16" fill="#0a3b1e" />
          <rect x="14" y="14" width="224" height="104" rx="10" fill="#f7fbf8" />
          <text
            x="126"
            y="54"
            textAnchor="middle"
            fill="#0a3b1e"
            fontWeight="800"
            fontSize="18"
          >
            {kind === 'teacher-training' ? 'Certified Teacher Training' : 'Kids Summer Camp'}
          </text>
          <text
            x="126"
            y="80"
            textAnchor="middle"
            fill="#1a6839"
            fontWeight="700"
            fontSize="13"
          >
            {kind === 'teacher-training'
              ? 'Abacus · Vedic · Phonics · Cube'
              : 'Abacus · Phonics · Grammar · Hindi'}
          </text>
          <rect x="66" y="92" width="120" height="18" rx="9" fill="#dff2e6" />
          <text
            x="126"
            y="105"
            textAnchor="middle"
            fill="#0a3b1e"
            fontWeight="800"
            fontSize="10"
          >
            CERTIFICATE INCLUDED
          </text>
        </g>
      )}
    </svg>
  );
};
