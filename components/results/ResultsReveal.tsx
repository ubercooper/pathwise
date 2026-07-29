'use client';

/**
 * ResultsReveal — client component for animated results display.
 * Requirements: 8.1–8.7
 *
 * Staggered reveal delays:
 *   persona name  →   0 ms
 *   traits        → 150 ms
 *   summary       → 300 ms
 *   Finley        → 450 ms
 */

import { motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import Finley from '@/components/mascot/Finley';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

// ── Persona traits map ────────────────────────────────────────────────────
// 3–5 traits per active persona (Req 8.3)
const PERSONA_TRAITS: Record<string, string[]> = {
  'starting-out': [
    'Eager learner',
    'Coachable',
    'Building foundations',
    'Growth mindset',
  ],
  corporate: [
    'Strategic thinker',
    'Stakeholder savvy',
    'Process-oriented',
    'Collaborative',
    'Influence-focused',
  ],
  'emerging-leader': [
    'Leadership in progress',
    'Team builder',
    'Feedback-driven',
    'Identity shift',
    'Authority builder',
  ],
  'high-performer': [
    'Results-driven',
    'High standards',
    'Self-advocate',
    'Resilient under pressure',
  ],
  'seasoned-veteran': [
    'Executive presence',
    'Legacy builder',
    'Deep expertise',
    'Mentor and advisor',
    'Pattern recognition',
  ],
};

// ── Persona accent tint classes (Req 8.5) ────────────────────────────────
// Career Starter → emerald, Corporate → lavender, Emerging Leader → amber,
// High Performer → rose, Senior Professional → sky
const PERSONA_TINT: Record<string, string> = {
  'starting-out':    'border border-success/40 shadow-[0_0_24px_rgba(52,211,153,0.15)]',
  corporate:         'border border-text-secondary/40 shadow-[0_0_24px_rgba(165,180,252,0.15)]',
  'emerging-leader': 'border border-amber-primary/40 shadow-[0_0_24px_rgba(249,115,22,0.15)]',
  'high-performer':  'border border-[#FB7185]/40 shadow-[0_0_24px_rgba(251,113,133,0.15)]',
  'seasoned-veteran':'border border-[#38BDF8]/40 shadow-[0_0_24px_rgba(56,189,248,0.15)]',
};

const TRAIT_COLOUR: Record<string, string> = {
  'starting-out':    'bg-success/20 text-success',
  corporate:         'bg-text-secondary/20 text-text-secondary',
  'emerging-leader': 'bg-amber-primary/20 text-amber-primary',
  'high-performer':  'bg-[#FB7185]/20 text-[#FB7185]',
  'seasoned-veteran':'bg-[#38BDF8]/20 text-[#38BDF8]',
};

interface ResultsRevealProps {
  personaId: string;
  personaName: string;
  personalisedSummary: string;
}

function fadeUp(delayMs: number) {
  const transition: Transition = { duration: 0.5, ease: 'easeOut', delay: delayMs / 1000 };
  return {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition,
  };
}

export default function ResultsReveal({
  personaId,
  personaName,
  personalisedSummary,
}: ResultsRevealProps) {
  const traits = PERSONA_TRAITS[personaId] ?? ['Professional', 'Capable', 'Growing'];
  const tint = PERSONA_TINT[personaId] ?? '';
  const traitColour = TRAIT_COLOUR[personaId] ?? 'bg-amber-primary/20 text-amber-primary';

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-xl mx-auto">

      {/* Persona name — delay 0 ms (Req 8.6) */}
      <motion.h1
        data-testid="persona-name"
        className="font-extrabold text-4xl sm:text-5xl text-amber-primary text-center"
        {...fadeUp(0)}
      >
        {personaName}
      </motion.h1>

      {/* Trait badges — delay 150 ms (Req 8.6) */}
      <motion.div
        data-testid="trait-badges"
        className="flex flex-wrap justify-center gap-2"
        {...fadeUp(150)}
      >
        {traits.map((trait) => (
          <span
            key={trait}
            data-testid="trait-badge"
            className={`px-3 py-1 rounded-full text-sm font-medium ${traitColour}`}
          >
            {trait}
          </span>
        ))}
      </motion.div>

      {/* Personalised summary — delay 300 ms (Req 8.6) */}
      <motion.div
        className="w-full"
        {...fadeUp(300)}
      >
        <Card tint={tint} className="w-full">
          <p
            data-testid="persona-summary"
            className="text-text-primary text-base leading-relaxed font-medium"
          >
            {personalisedSummary}
          </p>
        </Card>
      </motion.div>

      {/* Finley excited — delay 450 ms (Req 8.6, 8.4) */}
      <motion.div
        data-testid="finley-excited"
        {...fadeUp(450)}
      >
        <Finley expression="excited" size={160} />
      </motion.div>

      {/* Retake button — ghost, links to /assessment (Req 8.7) */}
      <motion.div {...fadeUp(500)}>
        <Button variant="ghost" href="/assessment">
          Retake Assessment
        </Button>
      </motion.div>

    </div>
  );
}
