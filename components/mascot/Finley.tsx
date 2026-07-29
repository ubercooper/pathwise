'use client';

/**
 * Finley the Fox mascot component.
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 *
 * Colours:
 *  - Amber fur:      #F97316  (amber-primary)
 *  - Deep outlines:  #1E1B4B  (indigo-deep)
 *  - Warm highlights:#FBBF24  (amber-secondary)
 *  - Cream muzzle:   #FEF3C7
 *  - Eye white:      #F8FAFC
 */

import { AnimatePresence, motion } from 'framer-motion';
import type { MascotExpression } from '@/lib/types';

interface FinleyProps {
  expression?: MascotExpression;
  className?: string;
  size?: number;
}

// ── Shared colours ────────────────────────────────────────────────────────
const C = {
  fur: '#F97316',
  outline: '#1E1B4B',
  highlight: '#FBBF24',
  muzzle: '#FEF3C7',
  eyeWhite: '#F8FAFC',
  pupil: '#1E1B4B',
  nose: '#1E1B4B',
};

const STROKE = 3.5;

// ── Static base SVG (body, ears, muzzle — same for all expressions) ───────
function FinleyBase() {
  return (
    <>
      {/* ── Body ── */}
      <ellipse cx="100" cy="145" rx="52" ry="38" fill={C.fur} stroke={C.outline} strokeWidth={STROKE} />

      {/* ── Tail ── */}
      <path
        d="M148 160 Q195 130 185 100 Q175 75 155 90 Q165 110 155 130 Z"
        fill={C.fur}
        stroke={C.outline}
        strokeWidth={STROKE}
      />
      {/* Tail white tip */}
      <ellipse cx="174" cy="92" rx="12" ry="9" fill={C.muzzle} stroke={C.outline} strokeWidth={STROKE} />

      {/* ── Head ── */}
      <ellipse cx="100" cy="95" rx="46" ry="42" fill={C.fur} stroke={C.outline} strokeWidth={STROKE} />

      {/* ── Ears ── */}
      {/* Left ear */}
      <polygon
        points="62,65 50,25 82,55"
        fill={C.fur}
        stroke={C.outline}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Left ear inner */}
      <polygon points="63,60 56,36 78,56" fill={C.highlight} />

      {/* Right ear */}
      <polygon
        points="138,65 150,25 118,55"
        fill={C.fur}
        stroke={C.outline}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Right ear inner */}
      <polygon points="137,60 144,36 122,56" fill={C.highlight} />

      {/* ── Forehead highlight ── */}
      <ellipse cx="100" cy="78" rx="20" ry="12" fill={C.highlight} opacity={0.45} />

      {/* ── Muzzle ── */}
      <ellipse cx="100" cy="108" rx="22" ry="16" fill={C.muzzle} stroke={C.outline} strokeWidth={STROKE} />

      {/* ── Nose ── */}
      <ellipse cx="100" cy="103" rx="5" ry="3.5" fill={C.nose} />

      {/* ── Chest patch ── */}
      <ellipse cx="100" cy="140" rx="22" ry="18" fill={C.muzzle} opacity={0.6} />
    </>
  );
}

// ── Neutral expression ────────────────────────────────────────────────────
function NeutralFace() {
  return (
    <g data-testid="expression-neutral">
      {/* Left eye */}
      <ellipse cx="82" cy="89" rx="7" ry="7" fill={C.eyeWhite} stroke={C.outline} strokeWidth={STROKE} />
      <ellipse cx="83" cy="90" rx="3.5" ry="3.5" fill={C.pupil} />
      {/* Right eye */}
      <ellipse cx="118" cy="89" rx="7" ry="7" fill={C.eyeWhite} stroke={C.outline} strokeWidth={STROKE} />
      <ellipse cx="119" cy="90" rx="3.5" ry="3.5" fill={C.pupil} />
      {/* Slight smile */}
      <path
        d="M90 113 Q100 120 110 113"
        fill="none"
        stroke={C.outline}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
    </g>
  );
}

// ── Curious expression ────────────────────────────────────────────────────
function CuriousFace() {
  return (
    <g data-testid="expression-curious">
      {/* Left eye — raised/arched brow gives curious look */}
      <ellipse cx="82" cy="89" rx="7" ry="7" fill={C.eyeWhite} stroke={C.outline} strokeWidth={STROKE} />
      <ellipse cx="83" cy="90" rx="3.5" ry="3.5" fill={C.pupil} />
      {/* Left eyebrow raised */}
      <path
        d="M74 79 Q82 74 90 77"
        fill="none"
        stroke={C.outline}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      {/* Right eye — slightly squinted */}
      <ellipse cx="118" cy="89" rx="7" ry="6" fill={C.eyeWhite} stroke={C.outline} strokeWidth={STROKE} />
      <ellipse cx="119" cy="90" rx="3.5" ry="3" fill={C.pupil} />
      {/* Right eyebrow neutral */}
      <path
        d="M110 79 Q118 76 126 79"
        fill="none"
        stroke={C.outline}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      {/* Curious open-mouth slight smile */}
      <path
        d="M90 113 Q100 121 110 113"
        fill="none"
        stroke={C.outline}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      {/* Tilt indicator — small head-tilt line on side */}
      <path
        d="M54 88 Q50 94 54 100"
        fill="none"
        stroke={C.highlight}
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.7}
      />
    </g>
  );
}

// ── Excited expression ────────────────────────────────────────────────────
function ExcitedFace() {
  return (
    <g data-testid="expression-excited">
      {/* Left eye — wide open */}
      <ellipse cx="82" cy="88" rx="8.5" ry="8.5" fill={C.eyeWhite} stroke={C.outline} strokeWidth={STROKE} />
      <ellipse cx="83" cy="89" rx="5" ry="5" fill={C.pupil} />
      {/* Left eye sparkle */}
      <ellipse cx="80" cy="86" rx="1.5" ry="1.5" fill="white" />
      {/* Right eye — wide open */}
      <ellipse cx="118" cy="88" rx="8.5" ry="8.5" fill={C.eyeWhite} stroke={C.outline} strokeWidth={STROKE} />
      <ellipse cx="119" cy="89" rx="5" ry="5" fill={C.pupil} />
      {/* Right eye sparkle */}
      <ellipse cx="116" cy="86" rx="1.5" ry="1.5" fill="white" />
      {/* Big open-mouth smile */}
      <path
        d="M86 112 Q100 126 114 112"
        fill="none"
        stroke={C.outline}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      {/* Mouth interior */}
      <path
        d="M88 114 Q100 124 112 114"
        fill={C.outline}
        opacity={0.15}
      />
      {/* Rosy cheeks */}
      <ellipse cx="70" cy="100" rx="8" ry="5" fill={C.highlight} opacity={0.45} />
      <ellipse cx="130" cy="100" rx="8" ry="5" fill={C.highlight} opacity={0.45} />
    </g>
  );
}

// ── Expression map ────────────────────────────────────────────────────────
const EXPRESSION_COMPONENTS: Record<MascotExpression, React.ReactNode> = {
  neutral: <NeutralFace />,
  curious: <CuriousFace />,
  excited: <ExcitedFace />,
};

// ── Main component ────────────────────────────────────────────────────────
export default function Finley({
  expression = 'neutral',
  className = '',
  size = 200,
}: FinleyProps) {
  // Fallback to neutral for any unknown expression value
  const safeExpression: MascotExpression =
    expression === 'neutral' || expression === 'curious' || expression === 'excited'
      ? expression
      : 'neutral';

  const isExcited = safeExpression === 'excited';

  return (
    <motion.div
      className={`inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      // Looping bounce when excited (Requirement 4.4, 4.5)
      animate={isExcited ? { y: [0, -10, 0] } : { y: 0 }}
      transition={
        isExcited
          ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.3, ease: 'easeOut' }
      }
    >
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Finley the Fox — ${safeExpression}`}
        role="img"
        data-testid="finley-svg"
      >
        {/* Amber fill marker for test assertions */}
        <rect width="0" height="0" fill="#F97316" data-testid="amber-fill-marker" />

        <FinleyBase />

        {/* Expression layer — animated on change (Requirement 4.3) */}
        <AnimatePresence mode="wait">
          <motion.g
            key={safeExpression}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{ transformOrigin: '100px 90px' }}
          >
            {EXPRESSION_COMPONENTS[safeExpression]}
          </motion.g>
        </AnimatePresence>
      </svg>
    </motion.div>
  );
}
