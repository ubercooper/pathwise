/**
 * Adaptive question selector.
 * Requirements: 5.3, 5.6
 * Pure function — no side effects, fully testable without jsdom.
 */

import type { Question, PersonaScores } from './types';

/**
 * Given the set of already-answered question IDs, current persona scores,
 * and the full question bank, returns the next question to present.
 *
 * Algorithm:
 *  1. Filter to unanswered questions.
 *  2. Rank personas by score descending; identify top-2 (p1, p2).
 *  3. For each unanswered question, compute the maximum absolute signal
 *     delta between p1 and p2 across all of its options.
 *  4. Return the question with the greatest delta.
 *  5. Tiebreaker: first unanswered question by position in the array (Req 5.6).
 *
 * If all scores are equal (e.g. at the very start), p1/p2 are the first two
 * personas in iteration order and the tiebreaker applies immediately.
 */
export function selectNextQuestion(
  answeredIds: Set<string>,
  scores: PersonaScores,
  questions: Question[]
): Question {
  const unanswered = questions.filter((q) => !answeredIds.has(q.questionId));

  if (unanswered.length === 0) {
    throw new Error('selectNextQuestion: no unanswered questions remaining');
  }

  // Rank personas by score descending
  const ranked = Object.entries(scores).sort(([, a], [, b]) => b - a);
  const p1 = ranked[0]?.[0] ?? '';
  const p2 = ranked[1]?.[0] ?? '';

  /**
   * Compute the maximum absolute signal delta between p1 and p2
   * across all options of a given question.
   */
  function maxDelta(question: Question): number {
    if (!p1 || !p2) return 0;
    return Math.max(
      ...question.options.map((o) => {
        const signals = o.personaSignals as unknown as Record<string, number>;
        return Math.abs((signals[p1] ?? 0) - (signals[p2] ?? 0));
      })
    );
  }

  // Find question with greatest delta; preserve first-position tiebreaker
  // by iterating in array order and only replacing on strict improvement.
  let best = unanswered[0];
  let bestDelta = maxDelta(best);

  for (let i = 1; i < unanswered.length; i++) {
    const candidate = unanswered[i];
    const delta = maxDelta(candidate);
    if (delta > bestDelta) {
      best = candidate;
      bestDelta = delta;
    }
  }

  return best;
}
