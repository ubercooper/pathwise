/**
 * Persona scoring utilities.
 * Requirements: 5.2, 7.1, 7.2
 * Pure functions — no side effects, fully testable without jsdom.
 */

import type { AnsweredQuestion, PersonaScores } from './types';

/**
 * Computes weighted persona scores across all answered questions.
 *
 * For each answered question, finds the selected option and accumulates:
 *   score[personaId] += option.personaSignals[personaId] * question.weight
 *
 * Only scores persona IDs that exist in activePersonaIds. Signal keys
 * not present in personaSignals default to 0.
 */
export function computeScores(
  answers: AnsweredQuestion[],
  activePersonaIds: string[]
): PersonaScores {
  const scores: PersonaScores = Object.fromEntries(
    activePersonaIds.map((id) => [id, 0])
  );

  for (const { question, selectedOptionId } of answers) {
    const option = question.options.find((o) => o.optionId === selectedOptionId);
    if (!option) continue; // defensive: skip if option not found

    for (const personaId of activePersonaIds) {
      const signal =
        (option.personaSignals as unknown as Record<string, number>)[personaId] ?? 0;
      scores[personaId] += signal * question.weight;
    }
  }

  return scores;
}

/**
 * Returns the persona ID with the highest score.
 * If multiple personas share the maximum score, returns the first one
 * encountered in iteration order (deterministic for a given scores map).
 */
export function selectTopPersona(scores: PersonaScores): string {
  return Object.entries(scores).reduce<[string, number]>(
    (best, [id, score]) => (score > best[1] ? [id, score] : best),
    ['', -Infinity]
  )[0];
}
