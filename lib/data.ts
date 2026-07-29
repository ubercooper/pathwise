import path from 'path';
import fs from 'fs';
import type { Question, Persona, PersonaSignals } from './types';

// IDs of the 5 active personas — excludes serial-entrepreneur, startup, general
const ACTIVE_PERSONA_IDS = [
  'starting-out',
  'corporate',
  'emerging-leader',
  'high-performer',
  'seasoned-veteran',
] as const;

const ACTIVE_PERSONA_FILE_MAP: Record<string, string> = {
  'starting-out': 'starting-out.json',
  corporate: 'corporate.json',
  'emerging-leader': 'emerging-leader.json',
  'high-performer': 'high-performer.json',
  'seasoned-veteran': 'seasoned-veteran.json',
};

const DATA_DIR = path.join(process.cwd(), 'data');

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------

interface QuestionsFile {
  questions: unknown[];
  [key: string]: unknown;
}

function validateOption(
  opt: unknown,
  questionId: string,
  optIdx: number
): asserts opt is { optionId: string; text: string; personaSignals: PersonaSignals } {
  if (typeof opt !== 'object' || opt === null) {
    throw new Error(
      `Question ${questionId}: option[${optIdx}] is not an object`
    );
  }
  const o = opt as Record<string, unknown>;
  if (typeof o.optionId !== 'string' || !o.optionId) {
    throw new Error(
      `Question ${questionId}: option[${optIdx}] missing or empty optionId`
    );
  }
  if (typeof o.text !== 'string' || !o.text) {
    throw new Error(
      `Question ${questionId}: option[${optIdx}] (${o.optionId}) missing or empty text`
    );
  }
  if (typeof o.personaSignals !== 'object' || o.personaSignals === null) {
    throw new Error(
      `Question ${questionId}: option[${optIdx}] (${o.optionId}) missing personaSignals`
    );
  }
}

function validateQuestion(q: unknown, idx: number): asserts q is Question {
  if (typeof q !== 'object' || q === null) {
    throw new Error(`Question at index ${idx} is not an object`);
  }
  const question = q as Record<string, unknown>;

  if (typeof question.questionId !== 'string' || !question.questionId) {
    throw new Error(`Question at index ${idx}: missing or empty questionId`);
  }
  const id = question.questionId as string;

  if (typeof question.text !== 'string' || !question.text) {
    throw new Error(`Question ${id}: missing or empty text`);
  }
  if (question.type !== 'multiple-choice') {
    throw new Error(`Question ${id}: type must be "multiple-choice", got "${question.type}"`);
  }
  if (!Array.isArray(question.options) || question.options.length === 0) {
    throw new Error(`Question ${id}: options must be a non-empty array`);
  }
  question.options.forEach((opt, optIdx) => validateOption(opt, id, optIdx));

  if (typeof question.category !== 'string' || !question.category) {
    throw new Error(`Question ${id}: missing or empty category`);
  }
  if (typeof question.weight !== 'number' || question.weight <= 0) {
    throw new Error(`Question ${id}: weight must be a positive number, got "${question.weight}"`);
  }
  if (typeof question.active !== 'boolean') {
    throw new Error(`Question ${id}: active must be a boolean`);
  }
}

/**
 * Loads all 30 questions from data/assessments/questions.json.
 * Throws a descriptive error if the file is missing, malformed, or has unexpected count.
 */
export function loadQuestions(): Question[] {
  const filePath = path.join(DATA_DIR, 'assessments', 'questions.json');

  let raw: string;
  try {
    raw = fs.readFileSync(filePath, 'utf-8');
  } catch {
    throw new Error(
      `loadQuestions: could not read questions file at "${filePath}". ` +
        'Ensure data/assessments/questions.json exists.'
    );
  }

  let parsed: QuestionsFile;
  try {
    parsed = JSON.parse(raw) as QuestionsFile;
  } catch {
    throw new Error(`loadQuestions: questions.json contains invalid JSON`);
  }

  if (!Array.isArray(parsed.questions)) {
    throw new Error(
      'loadQuestions: questions.json must have a top-level "questions" array'
    );
  }

  parsed.questions.forEach((q, idx) => validateQuestion(q, idx));

  const questions = parsed.questions as Question[];

  if (questions.length !== 30) {
    throw new Error(
      `loadQuestions: expected exactly 30 questions, but found ${questions.length}`
    );
  }

  return questions;
}

// ---------------------------------------------------------------------------
// Personas
// ---------------------------------------------------------------------------

function validatePersona(p: unknown, file: string): asserts p is Persona {
  if (typeof p !== 'object' || p === null) {
    throw new Error(`Persona in ${file}: root value is not an object`);
  }
  const persona = p as Record<string, unknown>;

  if (typeof persona.personaId !== 'string' || !persona.personaId) {
    throw new Error(`Persona in ${file}: missing or empty personaId`);
  }
  if (typeof persona.name !== 'string' || !persona.name) {
    throw new Error(`Persona ${persona.personaId}: missing or empty name`);
  }
  if (typeof persona.version !== 'number') {
    throw new Error(`Persona ${persona.personaId}: version must be a number`);
  }
  if (typeof persona.description !== 'string' || !persona.description) {
    throw new Error(`Persona ${persona.personaId}: missing or empty description`);
  }
  if (typeof persona.promptBlock !== 'string' || !persona.promptBlock) {
    throw new Error(`Persona ${persona.personaId}: missing or empty promptBlock`);
  }
  if (typeof persona.active !== 'boolean') {
    throw new Error(`Persona ${persona.personaId}: active must be a boolean`);
  }
}

/**
 * Loads the 5 active personas from data/personas/*.json.
 * Excludes serial-entrepreneur, startup, and general.
 * Throws a descriptive error if any active persona file is missing or malformed.
 */
export function loadActivePersonas(): Persona[] {
  const personasDir = path.join(DATA_DIR, 'personas');
  const personas: Persona[] = [];

  for (const personaId of ACTIVE_PERSONA_IDS) {
    const fileName = ACTIVE_PERSONA_FILE_MAP[personaId];
    const filePath = path.join(personasDir, fileName);

    let raw: string;
    try {
      raw = fs.readFileSync(filePath, 'utf-8');
    } catch {
      throw new Error(
        `loadActivePersonas: could not read persona file for "${personaId}" ` +
          `at "${filePath}". Ensure the file exists.`
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error(
        `loadActivePersonas: persona file for "${personaId}" contains invalid JSON`
      );
    }

    validatePersona(parsed, fileName);
    const persona = parsed as Persona;

    if (!persona.active) {
      throw new Error(
        `loadActivePersonas: persona "${personaId}" is marked inactive. ` +
          'Only active personas should be in ACTIVE_PERSONA_IDS.'
      );
    }

    personas.push(persona);
  }

  if (personas.length !== 5) {
    throw new Error(
      `loadActivePersonas: expected exactly 5 active personas, but loaded ${personas.length}`
    );
  }

  return personas;
}
