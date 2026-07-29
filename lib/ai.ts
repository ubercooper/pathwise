/**
 * AI summarisation utility.
 * Requirements: 7.3, 7.5
 *
 * Calls OpenAI gpt-4o-mini to generate a personalised 2–3 sentence summary
 * for the winning persona. Falls back to persona.description on any failure.
 */

import OpenAI from 'openai';
import type { AnsweredQuestion, Persona, PersonaScores } from './types';

// Lazy singleton — only instantiated when first called (server-side only)
let _openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return _openai;
}

/**
 * Builds a human-readable Q&A string from answered questions.
 */
function formatAnswers(answers: AnsweredQuestion[]): string {
  return answers
    .map(({ question, selectedOptionId }, i) => {
      const option = question.options.find((o) => o.optionId === selectedOptionId);
      return `Q${i + 1}: ${question.text}\nA: ${option?.text ?? selectedOptionId}`;
    })
    .join('\n\n');
}

/**
 * Builds a readable scores summary string.
 */
function formatScores(scores: PersonaScores): string {
  return Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([id, score]) => `  ${id}: ${score.toFixed(2)}`)
    .join('\n');
}

/**
 * Generates a personalised 2–3 sentence summary for the winning persona.
 *
 * If OpenAI throws, times out, or returns an empty/invalid response,
 * falls back to persona.description (Req 7.5).
 */
export async function generatePersonaSummary(
  answers: AnsweredQuestion[],
  scores: PersonaScores,
  persona: Persona
): Promise<string> {
  try {
    const client = getOpenAIClient();

    const prompt = `${persona.promptBlock}

---

The user has completed a career confidence assessment. Here are their answers:

${formatAnswers(answers)}

Persona score breakdown (higher = stronger match):
${formatScores(scores)}

Based on these specific answers, write a personalised 2–3 sentence summary explaining why this person matches the "${persona.name}" profile. Reference 1–2 of their specific answers to make it feel personal. Be direct and encouraging. Do not use bullet points.`;

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200,
      temperature: 0.7,
    });

    const summary = response.choices[0]?.message?.content?.trim() ?? '';

    if (!summary) {
      return persona.description;
    }

    return summary;
  } catch {
    // Any API failure — network error, auth error, rate limit — falls back gracefully
    return persona.description;
  }
}
