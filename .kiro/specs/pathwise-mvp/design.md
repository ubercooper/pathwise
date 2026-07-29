# Design Document: Pathwise MVP

## Overview

Pathwise is a Next.js 15 web application that guides users through a 10-question adaptive assessment and assigns them to one of five career confidence personas. The experience is gamified with Framer Motion animations, anchored by the Finley the Fox mascot, and styled with a deep indigo / amber brand system. Server-side persona scoring uses weighted signal accumulation; AI summarisation calls OpenAI gpt-4o-mini to generate a personalised 2–3 sentence result. All sessions are stored anonymously in Supabase PostgreSQL via Prisma.

The MVP covers seven discrete vertical slices:
1. Design system and brand foundation
2. Data loading and typed interfaces
3. Homepage with mascot
4. Finley SVG mascot component
5. Assessment state machine and adaptive branching
6. Gamified assessment UI
7. Server-side scoring, AI summarisation, and results page

---

## Architecture

```mermaid
graph TD
    A[Browser] -->|GET /| B[app/page.tsx - Homepage]
    A -->|GET /assessment| C[app/assessment/page.tsx - Assessment UI]
    C -->|useAssessment hook| D[hooks/useAssessment.ts - State Machine]
    D -->|loadQuestions / loadActivePersonas| E[lib/data.ts - Data Loaders]
    E -->|reads| F[data/ JSON files]
    C -->|Server Action on complete| G[app/actions/submitAssessment.ts]
    G -->|computeScores| H[lib/scoring.ts - Persona Scorer]
    G -->|generateSummary| I[lib/ai.ts - AI Summariser]
    I -->|gpt-4o-mini| J[OpenAI API]
    G -->|prisma transaction| K[lib/db.ts - Session Store]
    K -->|DATABASE_URL| L[Supabase PostgreSQL]
    G -->|redirect| M[app/results/sessionId/page.tsx - Results Page]
    M -->|prisma query| K
```

**Request flow:**
1. User visits `/` — static homepage, no server data required.
2. User clicks "Start your assessment →" → navigates to `/assessment`.
3. The `useAssessment` hook runs entirely client-side, loading question data from the module-level loaders at startup.
4. On the 10th answer, the hook sets `isComplete: true`, the UI renders the loading state, and calls the `submitAssessment` server action.
5. The server action scores, calls OpenAI, persists to Supabase, and returns the result object.
6. The client navigates to `/results/[sessionId]`.
7. The results page is a Next.js server component that fetches the session record and renders the result.

---

## Components and Interfaces

### Directory Structure

```
app/
  page.tsx                        # Homepage
  layout.tsx                      # Root layout (font, metadata)
  assessment/
    page.tsx                      # Assessment UI (client component)
  results/
    [sessionId]/
      page.tsx                    # Results page (server component)
  actions/
    submitAssessment.ts           # Server action
  design/
    page.tsx                      # Dev-only design system showcase
components/
  mascot/
    Finley.tsx                    # Fox mascot SVG (neutral / curious / excited)
  ui/
    Button.tsx                    # Shared Button component
    Card.tsx                      # Shared Card component
    ProgressBar.tsx               # Assessment progress bar
hooks/
  useAssessment.ts                # Assessment state machine hook
lib/
  data.ts                         # loadQuestions() and loadActivePersonas()
  scoring.ts                      # computeScores(), selectTopPersona()
  ai.ts                           # generatePersonaSummary()
  db.ts                           # Prisma client singleton
prisma/
  schema.prisma                   # AssessmentSession + AssessmentResponse models
data/
  assessments/questions.json
  personas/*.json
  framework/confidence-framework.json
```

### TypeScript Interfaces

```typescript
// lib/types.ts

export interface PersonaSignals {
  'starting-out': number;
  corporate: number;
  'emerging-leader': number;
  'high-performer': number;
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
```

### `useAssessment` Hook Interface

```typescript
interface UseAssessmentReturn {
  currentQuestion: Question | null;
  questionNumber: number;           // 1–10
  scores: PersonaScores;
  isComplete: boolean;
  answers: AnsweredQuestion[];
  mascotExpression: MascotExpression;
  answerQuestion: (optionId: string) => void;
}
```

### `submitAssessment` Server Action Signature

```typescript
async function submitAssessment(
  answers: AnsweredQuestion[]
): Promise<AssessmentResult>
```

---

## Data Models

### Prisma Schema

```prisma
model AssessmentSession {
  sessionId           String               @id @default(uuid())
  createdAt           DateTime             @default(now())
  assignedPersonaId   String
  personalisedSummary String               @db.Text
  responses           AssessmentResponse[]
}

model AssessmentResponse {
  id         Int                @id @default(autoincrement())
  sessionId  String
  questionId String
  optionId   String
  createdAt  DateTime           @default(now())
  session    AssessmentSession  @relation(fields: [sessionId], references: [sessionId])
}
```

### Scoring Algorithm

```typescript
// lib/scoring.ts

export function computeScores(
  answers: AnsweredQuestion[],
  activePersonaIds: string[]
): PersonaScores {
  const scores: PersonaScores = Object.fromEntries(
    activePersonaIds.map(id => [id, 0])
  );
  for (const { question, selectedOptionId } of answers) {
    const option = question.options.find(o => o.optionId === selectedOptionId)!;
    for (const personaId of activePersonaIds) {
      scores[personaId] += (option.personaSignals[personaId] ?? 0) * question.weight;
    }
  }
  return scores;
}

export function selectTopPersona(scores: PersonaScores): string {
  return Object.entries(scores).reduce((best, [id, score]) =>
    score > best[1] ? [id, score] : best
  , ['', -Infinity])[0];
}
```

### Adaptive Question Selection Algorithm

```typescript
// Inside hooks/useAssessment.ts

export function selectNextQuestion(
  answeredIds: Set<string>,
  scores: PersonaScores,
  questions: Question[]
): Question {
  const unanswered = questions.filter(q => !answeredIds.has(q.questionId));

  // Rank personas by score descending; pick top 2
  const ranked = Object.entries(scores)
    .sort(([, a], [, b]) => b - a);
  const [p1] = ranked[0];
  const [p2] = ranked[1];

  // Find question with greatest absolute signal delta between top-2 personas
  return unanswered.reduce((best, q) => {
    const candidates = [best, q];
    return candidates.reduce((winner, candidate) => {
      const bestDelta = Math.abs(
        (best.options[0]?.personaSignals[p1] ?? 0) -
        (best.options[0]?.personaSignals[p2] ?? 0)
      );
      // Evaluate max delta across all options for this question
      const qMaxDelta = Math.max(
        ...candidate.options.map(o =>
          Math.abs((o.personaSignals[p1] ?? 0) - (o.personaSignals[p2] ?? 0))
        )
      );
      const wMaxDelta = Math.max(
        ...winner.options.map(o =>
          Math.abs((o.personaSignals[p1] ?? 0) - (o.personaSignals[p2] ?? 0))
        )
      );
      return qMaxDelta > wMaxDelta ? candidate : winner;
    });
  });
}
```

### Opener Block

The first three questions are always q002, q013, q023 in that fixed order, regardless of any accumulated scores. The hook initialises a hardcoded queue with these IDs and only invokes `selectNextQuestion` for questions 4–10.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: All questions have a valid shape

*For any* question returned by `loadQuestions()`, the question object must contain a non-empty `questionId`, non-empty `text`, a non-empty `options` array where each option has `optionId`, `text`, and `personaSignals` covering all five active persona IDs, a `category` string, a numeric `weight` greater than 0, and a boolean `active` field.

**Validates: Requirements 2.3**

---

### Property 2: Fixed opener ordering

*For any* fresh instantiation of the assessment state machine, the first three `currentQuestion` values (in order) must have `questionId` equal to `q002`, `q013`, and `q023` respectively.

**Validates: Requirements 5.1**

---

### Property 3: Score accumulation correctness

*For any* sequence of answered question-option pairs drawn from the question bank, the running `scores` map maintained by the Assessment_Engine must equal the result of independently computing `sum(option.personaSignals[personaId] * question.weight)` for each persona across all answered pairs.

**Validates: Requirements 5.2, 7.1**

---

### Property 4: Adaptive selector maximises signal delta

*For any* set of persona scores and any non-empty set of unanswered questions, `selectNextQuestion` must return the question whose maximum per-option absolute signal difference between the top two scoring personas is greater than or equal to that of every other unanswered question.

**Validates: Requirements 5.3**

---

### Property 5: Mascot expression follows question number ranges

*For any* question number N in [1, 10], the `mascotExpression` returned by the Assessment_Engine must be `neutral` when N ∈ {1, 2, 3}, `curious` when N ∈ {4, 5, 6, 7, 8}, and `excited` when N ∈ {9, 10}.

**Validates: Requirements 5.5, 4.4**

---

### Property 6: Progress bar label and width correctness

*For any* question number N in [1, 10], the progress bar must render with label text "Question N of 10" and a fill width of exactly `(N / 10) * 100` percent.

**Validates: Requirements 6.3**

---

### Property 7: Top persona selection correctness

*For any* map of five persona scores where at least one score is strictly greater than all others, `selectTopPersona` must return the persona ID with the maximum score value.

**Validates: Requirements 7.2**

---

### Property 8: Server action result shape

*For any* valid set of 10 answered question-option pairs submitted to `submitAssessment`, the returned object must contain a `sessionId` matching the UUID v4 format, a non-empty `personaId` string, a non-empty `personaName` string, and a non-empty `personalisedSummary` string.

**Validates: Requirements 7.6, 7.7**

---

### Property 9: Results page persona-specific tint coverage

*For any* of the five active persona IDs rendered on the results page, the results card must apply exactly one of the five designated accent tint colour classes and must not apply any of the tint classes intended for a different persona.

**Validates: Requirements 8.4, 8.5**

---

### Property 10: Traits count invariant

*For any* of the five active personas rendered on the results page, the number of rendered trait pill badges must be between 3 and 5 inclusive.

**Validates: Requirements 8.3**

---

## Error Handling

| Failure Scenario | Handling |
|---|---|
| `loadQuestions()` reads malformed JSON | Throw descriptive error at startup, halt application |
| `loadActivePersonas()` finds fewer than 5 active personas | Throw descriptive error identifying missing persona ID |
| OpenAI API call times out or returns non-2xx | Fall back to `persona.description` as the summary; continue persistence |
| OpenAI returns an empty or invalid summary string | Fall back to `persona.description` |
| Prisma transaction fails (DB unavailable) | Roll back all writes; return error to client; show generic error UI |
| `sessionId` not found on results page | Render branded 404 page component |
| Unknown `expression` prop on Finley | Default to `neutral` expression |
| Assessment submitted with fewer than 10 answers | Server action validates count; returns 400-equivalent error |

---

## Testing Strategy

### Unit and Property-Based Tests

The project uses **Vitest** with **@fast-check/vitest** for property-based testing and **@testing-library/react** for component render tests.

**Run tests:**
```bash
vitest --run
```

**Property test configuration:** Each property-based test runs a minimum of 100 iterations.

**Tag format for property tests:**
```
// Feature: pathwise-mvp, Property N: <property_text>
```

#### Pure function tests (Vitest + fast-check)

| Test | Type | Property / Description |
|---|---|---|
| `loadQuestions` returns 30 items | Example | Count invariant |
| `loadActivePersonas` returns 5 items | Example | Count invariant |
| All questions have valid shape | **Property 1** | Universal field validation |
| First 3 questions are always q002, q013, q023 | **Property 2** | Opener ordering |
| Score accumulation matches manual sum | **Property 3** | Arithmetic correctness |
| `selectNextQuestion` maximises delta | **Property 4** | Adaptive selector |
| `mascotExpression` per question range | **Property 5** | Expression mapping |
| `selectTopPersona` returns max-score persona | **Property 7** | Argmax correctness |
| OpenAI fallback on error | Edge case | Error handling |
| Tiebreaker returns first unanswered | Edge case | Adaptive selector |

#### Component render tests (@testing-library/react)

| Test | Type |
|---|---|
| Homepage renders hero, wordmark, CTA, and value cards | Example |
| CTA button href is `/assessment` | Example |
| Assessment page renders question card and answer buttons | Example |
| Progress bar label "Question N of 10" | **Property 6** |
| Finley renders with correct SVG colour attributes | Example |
| Finley renders visually distinct state per expression value | Example |
| Results page renders persona name, summary, and traits | Example |
| Results page renders 3–5 trait badges per persona | **Property 10** |
| Results page applies correct tint per persona ID | **Property 9** |
| Results page 404 for unknown sessionId | Edge case |
| Retake button href is `/assessment` | Example |

#### Server action / integration tests (Vitest with mocked Prisma + OpenAI)

| Test | Type |
|---|---|
| `submitAssessment` result has correct shape | **Property 8** |
| `submitAssessment` calls OpenAI with correct payload | Example |
| Prisma transaction creates both record types | Example |
| OpenAI failure triggers description fallback | Edge case |
| `sessionId` in result matches UUID v4 | Example |

### Testing Dualities

Property tests and unit tests are complementary:
- **Property tests** (Properties 1–10) verify universal correctness across generated inputs — catching edge cases that specific examples miss.
- **Unit/example tests** verify concrete behaviour at specific values — ensuring the happy path and documented scenarios work exactly as specified.

### What is Not Property-Tested

- **Database persistence** — integration tests with mocked Prisma cover this; running 100 real DB writes is not cost-effective.
- **OpenAI API calls** — mocked in all tests; the external service is not under test.
- **Framer Motion animations** — tested for presence of correct props, not for visual interpolation.
- **Responsive layout** — checked with viewport-specific render tests, not property-based generation.
