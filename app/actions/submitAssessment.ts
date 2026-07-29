'use server';

/**
 * submitAssessment server action.
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 9.1–9.5
 *
 * 1. Validates 10 answers were submitted
 * 2. Computes weighted persona scores via computeScores
 * 3. Selects the top persona via selectTopPersona
 * 4. Calls generatePersonaSummary (OpenAI gpt-4o-mini, falls back to description)
 * 5. Persists AssessmentSession + AssessmentResponse records in a single Prisma transaction
 * 6. Returns { sessionId, personaId, personaName, personalisedSummary }
 */

import type { AnsweredQuestion, AssessmentResult } from '@/lib/types';
import { computeScores } from '@/lib/scoring';
import { selectTopPersona } from '@/lib/scoring';
import { loadActivePersonas } from '@/lib/data';
import { generatePersonaSummary } from '@/lib/ai';
import { prisma } from '@/lib/db';

export async function submitAssessment(
  answers: AnsweredQuestion[]
): Promise<AssessmentResult> {
  // ── Validation ──────────────────────────────────────────────────────────
  if (answers.length !== 10) {
    throw new Error(
      `submitAssessment: expected exactly 10 answers, received ${answers.length}`
    );
  }

  // ── Scoring ─────────────────────────────────────────────────────────────
  const activePersonas = loadActivePersonas();
  const activePersonaIds = activePersonas.map((p) => p.personaId);
  const scores = computeScores(answers, activePersonaIds);
  const topPersonaId = selectTopPersona(scores);
  const topPersona = activePersonas.find((p) => p.personaId === topPersonaId);

  if (!topPersona) {
    throw new Error(
      `submitAssessment: could not find persona with id "${topPersonaId}"`
    );
  }

  // ── AI summarisation ────────────────────────────────────────────────────
  // Falls back to topPersona.description on any OpenAI failure (Req 7.5)
  const personalisedSummary = await generatePersonaSummary(
    answers,
    scores,
    topPersona
  );

  // ── Persist to database in a single atomic transaction (Req 9.4) ────────
  const sessionId = crypto.randomUUID();

  try {
    await prisma.$transaction([
      prisma.assessmentSession.create({
        data: {
          sessionId,
          assignedPersonaId: topPersona.personaId,
          personalisedSummary,
        },
      }),
      ...answers.map(({ question, selectedOptionId }) =>
        prisma.assessmentResponse.create({
          data: {
            sessionId,
            questionId: question.questionId,
            optionId: selectedOptionId,
          },
        })
      ),
    ]);
  } catch (err) {
    // DB failure — roll back is automatic with $transaction; surface to client
    throw new Error(
      `submitAssessment: database transaction failed — ${err instanceof Error ? err.message : String(err)}`
    );
  }

  // ── Return result ────────────────────────────────────────────────────────
  return {
    sessionId,
    personaId: topPersona.personaId,
    personaName: topPersona.name,
    personalisedSummary,
  };
}
