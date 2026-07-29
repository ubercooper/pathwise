'use client';

/**
 * Assessment UI page.
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6
 *
 * - Wired to useAssessment hook (state machine)
 * - AnimatePresence slide-left/right transitions on question card
 * - Loading overlay when isComplete
 * - Calls submitAssessment server action then navigates to /results/[sessionId]
 */

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

import { useAssessment } from '@/hooks/useAssessment';
import { submitAssessment } from '@/app/actions/submitAssessment';
import Finley from '@/components/mascot/Finley';
import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';

export default function AssessmentPage() {
  const router = useRouter();
  const {
    currentQuestion,
    questionNumber,
    isComplete,
    answers,
    mascotExpression,
    answerQuestion,
  } = useAssessment();

  // Track submission to prevent double-fire
  const submitted = useRef(false);

  useEffect(() => {
    if (!isComplete || submitted.current) return;
    submitted.current = true;

    submitAssessment(answers)
      .then((result) => {
        router.push(`/results/${result.sessionId}`);
      })
      .catch((err) => {
        console.error('Assessment submission failed:', err);
        // Reset so user can retry
        submitted.current = false;
      });
  }, [isComplete, answers, router]);

  return (
    <main className="min-h-screen bg-indigo-deep text-text-primary flex flex-col px-4 sm:px-8 py-8">

      {/* ── Header row: progress bar + Finley ─────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10 max-w-2xl mx-auto w-full">
        <div className="flex-1 w-full">
          <ProgressBar current={questionNumber} total={10} />
        </div>
        <div className="sm:ml-6 flex-shrink-0">
          <Finley
            expression={mascotExpression}
            size={80}
            data-testid="finley-mascot"
          />
        </div>
      </div>

      {/* ── Question card with slide transition ───────────────────────── */}
      <div className="flex-1 flex items-start justify-center max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {!isComplete && currentQuestion && (
            <motion.div
              key={currentQuestion.questionId}
              className="w-full"
              initial={{ x: 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -60, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              <Card className="w-full space-y-6">
                {/* Question text */}
                <h2
                  data-testid="question-text"
                  className="font-extrabold text-xl sm:text-2xl text-text-primary leading-snug"
                >
                  {currentQuestion.text}
                </h2>

                {/* Answer options */}
                <div
                  className="flex flex-col gap-3"
                  data-testid="answer-options"
                >
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option.optionId}
                      data-testid={`option-${option.optionId}`}
                      onClick={() => answerQuestion(option.optionId)}
                      className={[
                        'w-full text-left px-5 py-4 rounded-xl font-medium text-base',
                        'bg-indigo-deep text-text-primary',
                        'border-2 border-indigo-surface',
                        'transition-all duration-150 cursor-pointer',
                        'hover:border-amber-primary focus-visible:border-amber-primary',
                        'hover:text-amber-primary focus-visible:text-amber-primary',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-primary focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-surface',
                        'active:scale-[0.98]',
                      ].join(' ')}
                    >
                      {option.text}
                    </button>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Loading overlay when complete ────────────────────────────── */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            data-testid="loading-overlay"
            className="fixed inset-0 bg-indigo-deep flex flex-col items-center justify-center gap-8 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Finley expression="excited" size={160} />

            <p className="font-extrabold text-2xl text-text-primary tracking-tight">
              Analysing your answers…
            </p>

            {/* Pulsing amber spinner */}
            <motion.div
              className="w-12 h-12 rounded-full border-4 border-amber-primary border-t-transparent"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
            />
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}
