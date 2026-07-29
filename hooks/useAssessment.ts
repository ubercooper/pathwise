'use client';

/**
 * useAssessment — Assessment state machine hook.
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 *
 * - Hardcodes opener block: q002, q013, q023 (first 3 questions, fixed order)
 * - Questions 4-10 selected adaptively via selectNextQuestion
 * - mascotExpression: neutral (Q1-3), curious (Q4-8), excited (Q9-10)
 * - isComplete: true when answers.length === 10
 * - Pure state machine — no API calls, fully testable in jsdom
 */

import { useState, useMemo, useCallback } from 'react';
import { loadQuestions, loadActivePersonas } from '@/lib/data';
import { computeScores } from '@/lib/scoring';
import { selectNextQuestion } from '@/lib/adaptive';
import type {
  Question,
  AnsweredQuestion,
  PersonaScores,
  MascotExpression,
} from '@/lib/types';

// ── Constants ──────────────────────────────────────────────────────────────

const OPENER_IDS = ['q002', 'q013', 'q023'] as const;
const TOTAL_QUESTIONS = 10;

// Load data once at module level (server-safe — these are pure file reads)
const ALL_QUESTIONS: Question[] = loadQuestions();
const ACTIVE_PERSONAS = loadActivePersonas();
const ACTIVE_PERSONA_IDS: string[] = ACTIVE_PERSONAS.map((p) => p.personaId);

// Build a lookup map for fast question retrieval
const QUESTION_MAP = new Map<string, Question>(
  ALL_QUESTIONS.map((q) => [q.questionId, q])
);

// ── Types ──────────────────────────────────────────────────────────────────

export interface UseAssessmentReturn {
  currentQuestion: Question | null;
  questionNumber: number; // 1–10
  scores: PersonaScores;
  isComplete: boolean;
  answers: AnsweredQuestion[];
  mascotExpression: MascotExpression;
  answerQuestion: (optionId: string) => void;
}

// ── Helper: derive mascot expression from question number ──────────────────

function getMascotExpression(questionNumber: number): MascotExpression {
  if (questionNumber >= 9) return 'excited';
  if (questionNumber >= 4) return 'curious';
  return 'neutral';
}

// ── Helper: get next question ──────────────────────────────────────────────

function getNextQuestion(
  answeredIds: Set<string>,
  scores: PersonaScores,
  questionIndex: number // 0-based index of the question we need (0–9)
): Question | null {
  // Opener block: first three are always fixed
  if (questionIndex < OPENER_IDS.length) {
    const id = OPENER_IDS[questionIndex];
    return QUESTION_MAP.get(id) ?? null;
  }

  // Adaptive selection for questions 4–10
  try {
    return selectNextQuestion(answeredIds, scores, ALL_QUESTIONS);
  } catch {
    return null;
  }
}

// ── Hook ───────────────────────────────────────────────────────────────────

export function useAssessment(): UseAssessmentReturn {
  const [answers, setAnswers] = useState<AnsweredQuestion[]>([]);

  // Derived scores — recomputed whenever answers change
  const scores = useMemo(
    () => computeScores(answers, ACTIVE_PERSONA_IDS),
    [answers]
  );

  // Derived set of answered question IDs
  const answeredIds = useMemo(
    () => new Set(answers.map((a) => a.question.questionId)),
    [answers]
  );

  const isComplete = answers.length === TOTAL_QUESTIONS;

  // Current question index (0-based) = number of answers already given
  const questionIndex = answers.length;
  const questionNumber = questionIndex + 1; // 1-based for display

  const currentQuestion = useMemo(() => {
    if (isComplete) return null;
    return getNextQuestion(answeredIds, scores, questionIndex);
  }, [answeredIds, scores, questionIndex, isComplete]);

  const mascotExpression = getMascotExpression(questionNumber);

  const answerQuestion = useCallback(
    (optionId: string) => {
      if (isComplete || !currentQuestion) return;

      // Validate the optionId exists on the current question
      const option = currentQuestion.options.find((o) => o.optionId === optionId);
      if (!option) return;

      setAnswers((prev) => [
        ...prev,
        { question: currentQuestion, selectedOptionId: optionId },
      ]);
    },
    [isComplete, currentQuestion]
  );

  return {
    currentQuestion,
    questionNumber,
    scores,
    isComplete,
    answers,
    mascotExpression,
    answerQuestion,
  };
}
