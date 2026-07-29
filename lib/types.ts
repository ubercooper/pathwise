// TypeScript interfaces for Pathwise MVP
// Feature: pathwise-mvp

/**
 * PersonaSignals maps each persona ID to a numeric weight (0.0–1.0).
 * Keys match the personaSignals keys used in questions.json.
 * Note: questions were authored with the original persona IDs
 * (starting-out, corporate, startup, serial-entrepreneur, seasoned-veteran).
 * The active assessment personas are mapped via loadActivePersonas().
 */
export interface PersonaSignals {
  'starting-out': number;
  corporate: number;
  startup: number;
  'serial-entrepreneur': number;
  'seasoned-veteran': number;
}

export interface QuestionOption {
  optionId: string;
  text: string;
  personaSignals: PersonaSignals;
}

export interface Question {
  questionId: string;
  text: string;
  type: 'multiple-choice';
  options: QuestionOption[];
  category: string;
  weight: number;
  active: boolean;
  createdAt: string;
}

export interface Persona {
  personaId: string;
  name: string;
  version: number;
  description: string;
  promptBlock: string;
  active: boolean;
  createdAt: number;
}

export interface AnsweredQuestion {
  question: Question;
  selectedOptionId: string;
}

export type PersonaScores = Record<string, number>;

export type MascotExpression = 'neutral' | 'curious' | 'excited';

export interface AssessmentResult {
  sessionId: string;
  personaId: string;
  personaName: string;
  personalisedSummary: string;
}
