# Implementation Plan: Pathwise MVP

## Overview

Implement the Pathwise MVP in seven incremental milestones using Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion, Prisma, Supabase PostgreSQL, and OpenAI gpt-4o-mini. Each milestone builds on the previous and ends with all code wired together and tested. The assessment state machine and scoring logic are pure TypeScript with no external dependencies, making them amenable to property-based testing with fast-check.

---

## Tasks

- [ ] 1. Project scaffolding, design system, and typed data layer
  - [ ] 1.1 Bootstrap Next.js 15 with TypeScript, Tailwind CSS, Framer Motion, and Prisma
    - Initialise a Next.js 15 project with `--typescript` and `--app` flags
    - Install `framer-motion`, `@prisma/client`, `prisma`, `@supabase/supabase-js`
    - Install dev dependencies: `vitest`, `@vitest/ui`, `@testing-library/react`, `@testing-library/jest-dom`, `fast-check`, `@fast-check/vitest`, `jsdom`
    - Configure `vitest.config.ts` with jsdom environment and `@testing-library/jest-dom` setup
    - _Requirements: 1.1, 1.2_

  - [ ] 1.2 Configure Tailwind design system with brand tokens and Plus Jakarta Sans
    - Edit `tailwind.config.ts` to add custom colour tokens: `indigo-deep` (#1E1B4B), `indigo-surface` (#2D2A6E), `amber-primary` (#F97316), `amber-secondary` (#FBBF24), `text-primary` (#F8FAFC), `text-secondary` (#A5B4FC), `success` (#34D399)
    - Add Plus Jakarta Sans via next/font/google in `app/layout.tsx` with weights 500 and 800
    - Apply font as default font family via Tailwind config
    - _Requirements: 1.1, 1.2_

  - [ ] 1.3 Define TypeScript interfaces and write data loaders
    - Create `lib/types.ts` with `Question`, `QuestionOption`, `PersonaSignals`, `Persona`, `AnsweredQuestion`, `PersonaScores`, `MascotExpression`, and `AssessmentResult` interfaces as specified in the design document
    - Create `lib/data.ts` with `loadQuestions()` and `loadActivePersonas()` functions that read from `data/` JSON files, filter to 5 active personas, and throw descriptive errors on missing/malformed data
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 1.4 Write unit and property tests for data loaders
    - Assert `loadQuestions()` returns exactly 30 items
    - Assert `loadActivePersonas()` returns exactly 5 items and excludes `serial-entrepreneur`, `startup`, `general`
    - **Property 1: All questions have a valid shape** — for any question in the returned array, assert all required fields are present and valid
    - **Validates: Requirements 2.3**
    - Assert malformed input throws descriptive error (edge case)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ] 1.5 Create shared Button and Card UI components
    - Create `components/ui/Button.tsx` accepting `variant` prop (`primary` | `ghost`) with correct design token classes
    - Create `components/ui/Card.tsx` applying `indigo-surface` background with rounded corners and consistent padding
    - _Requirements: 1.3, 1.4_

  - [ ]* 1.6 Write render tests for Button and Card
    - Assert Button renders with correct class for each variant
    - Assert Card renders with correct background class
    - _Requirements: 1.3, 1.4_

  - [ ] 1.7 Create dev-only `/design` route
    - Create `app/design/page.tsx` rendering colour swatches for all 7 tokens, typography specimens (h1–h3, body), Button variants, and Card examples
    - _Requirements: 1.5_

  - [ ] 1.8 Configure Prisma schema and run initial migration
    - Define `AssessmentSession` and `AssessmentResponse` models in `prisma/schema.prisma` as specified in the design document
    - Create `lib/db.ts` exporting a Prisma client singleton
    - Create `.env.example` with `DATABASE_URL` and `OPENAI_API_KEY` placeholders
    - Run `prisma migrate dev --name init` against the Supabase PostgreSQL URL
    - _Requirements: 9.1, 9.2, 10.4_

- [ ] 2. Checkpoint — data layer complete
  - Ensure `loadQuestions()` returns 30 questions, `loadActivePersonas()` returns 5 personas, and all unit/property tests pass. Ask the user if questions arise.

- [ ] 3. Finley the Fox mascot component
  - [ ] 3.1 Build Finley SVG component with three expression states
    - Create `components/mascot/Finley.tsx` accepting `expression: MascotExpression` prop
    - Implement `neutral` expression: forward-facing fox face, relaxed eyes, slight smile
    - Implement `curious` expression: raised eyebrow, slightly tilted head indicator
    - Implement `excited` expression: wide eyes, open mouth smile
    - Use amber #F97316 as primary fill, deep indigo #1E1B4B for thick outlines, warm yellow #FBBF24 for highlights
    - Apply geometric flat-illustration style with thick strokes
    - Default to `neutral` for unknown expression values
    - _Requirements: 4.1, 4.2_

  - [ ] 3.2 Add Framer Motion expression transition animation
    - Wrap expression-variant elements with Framer Motion `motion.g` or `motion.div`
    - Apply scale-and-fade transition (`initial={{ scale: 0.8, opacity: 0 }}`, `animate={{ scale: 1, opacity: 1 }}`) on expression change
    - Apply looping bounce animation when expression is `excited` (`animate={{ y: [0, -8, 0] }}` on loop)
    - _Requirements: 4.3, 4.4, 4.5_

  - [ ]* 3.3 Write render tests for Finley
    - Assert Finley renders SVG element with correct amber fill attribute
    - Assert each expression value renders a visually distinct element (different test ID or aria attribute)
    - Assert unknown expression prop defaults to neutral
    - _Requirements: 4.1, 4.2_

- [ ] 4. Homepage
  - [ ] 4.1 Build homepage hero section
    - Create `app/page.tsx` with full-height hero section using `indigo-deep` background
    - Position Finley (neutral expression) on the right using absolute/flex layout
    - Place Pathwise wordmark and tagline "Find your path. Own your career." on the left using Plus Jakarta Sans weight 800
    - Render primary CTA Button linking to `/assessment` with label "Start your assessment →"
    - _Requirements: 3.1, 3.2, 3.3_

  - [ ] 4.2 Build homepage value proposition section
    - Add a below-fold section with three Cards communicating: "10 quick questions", "Personalised to you", "Discover your career type"
    - Ensure responsive stacking at 375 px viewport via Tailwind responsive classes (flex-col on mobile)
    - _Requirements: 3.4, 3.5_

  - [ ]* 4.3 Write render tests for homepage
    - Assert hero section, Finley SVG, wordmark, and tagline are present
    - Assert CTA button has `href="/assessment"`
    - Assert at least 3 value card elements are rendered
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ] 5. Assessment state machine and adaptive branching
  - [ ] 5.1 Implement scoring utility functions
    - Create `lib/scoring.ts` with `computeScores(answers, activePersonaIds)` and `selectTopPersona(scores)` as specified in the design document
    - _Requirements: 5.2, 7.1, 7.2_

  - [ ]* 5.2 Write property tests for scoring utilities
    - **Property 3: Score accumulation correctness** — for any sequence of answered question-option pairs, `computeScores` result must equal the manually computed sum
    - **Validates: Requirements 5.2, 7.1**
    - **Property 7: Top persona selection correctness** — for any map of 5 persona scores with a unique maximum, `selectTopPersona` must return that persona's ID
    - **Validates: Requirements 7.2**
    - _Requirements: 5.2, 7.1, 7.2_

  - [ ] 5.3 Implement `selectNextQuestion` adaptive selector
    - Create `lib/adaptive.ts` with `selectNextQuestion(answeredIds, scores, questions)` as specified in the design document
    - Return the unanswered question with the maximum per-option signal delta between the top two scoring personas
    - On tie, return the first unanswered question by position in the array
    - _Requirements: 5.3, 5.6_

  - [ ]* 5.4 Write property tests for adaptive selector
    - **Property 4: Adaptive selector maximises signal delta** — for any persona scores and unanswered question set, the returned question must have the greatest signal delta between the top two personas
    - **Validates: Requirements 5.3**
    - Assert tiebreaker returns first unanswered question (edge case)
    - _Requirements: 5.3, 5.6_

  - [ ] 5.5 Implement `useAssessment` hook
    - Create `hooks/useAssessment.ts` managing answered questions, running scores, and question queue
    - Hardcode the opener block: q002, q013, q023 as the first three questions in that order
    - For questions 4–10, call `selectNextQuestion` with the current answers and scores
    - Expose `currentQuestion`, `questionNumber`, `scores`, `isComplete`, `answers`, `mascotExpression`, `answerQuestion`
    - Derive `mascotExpression`: neutral for Q1–3, curious for Q4–8, excited for Q9–10
    - Set `isComplete: true` when `answers.length === 10`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ]* 5.6 Write property tests for `useAssessment` hook
    - **Property 2: Fixed opener ordering** — fresh hook instance always produces q002, q013, q023 as the first three questions
    - **Validates: Requirements 5.1**
    - **Property 5: Mascot expression per question range** — for any question number N in [1,10], `mascotExpression` returns the correct value
    - **Validates: Requirements 5.5, 4.4**
    - Assert `isComplete` becomes true after exactly 10 answers
    - _Requirements: 5.1, 5.4, 5.5_

- [ ] 6. Checkpoint — state machine complete
  - Ensure all scoring, adaptive selection, and hook tests pass. Verify first three questions are always q002, q013, q023 in a quick browser console test. Ask the user if questions arise.

- [ ] 7. Gamified assessment UI
  - [ ] 7.1 Build `ProgressBar` component
    - Create `components/ui/ProgressBar.tsx` accepting `current` and `total` props
    - Render label "Question N of 10" and a fill bar with `success` colour scaled to `(current/total) * 100%`
    - At `current === 5`, apply a one-cycle amber pulse animation via Framer Motion
    - _Requirements: 6.3, 6.4_

  - [ ]* 7.2 Write property test for ProgressBar
    - **Property 6: Progress bar label and width correctness** — for any N in [1,10], assert label text equals "Question N of 10" and bar fill width equals `(N/10)*100%`
    - **Validates: Requirements 6.3**
    - _Requirements: 6.3_

  - [ ] 7.3 Build assessment page and wire to `useAssessment`
    - Create `app/assessment/page.tsx` as a client component
    - Use `useAssessment` hook; render `ProgressBar`, question Card, and answer option buttons
    - Style answer buttons with amber accent border on hover/focus
    - Position Finley top-right, passing `mascotExpression` from the hook
    - _Requirements: 6.1, 6.2_

  - [ ] 7.4 Add Framer Motion question card transitions
    - Wrap the question card in `AnimatePresence` with a slide-left exit and slide-from-right enter animation
    - Use `key={currentQuestion.questionId}` to trigger re-animation on question change
    - _Requirements: 6.2_

  - [ ] 7.5 Add assessment loading state
    - When `isComplete` is true, replace the question card with a loading overlay showing "Analysing your answers…", Finley in `excited` expression, and a pulsing amber spinner
    - Call the `submitAssessment` server action inside a `useEffect` triggered by `isComplete`
    - On success, `router.push` to `/results/[sessionId]`
    - _Requirements: 6.5_

  - [ ]* 7.6 Write render tests for assessment page
    - Assert question card and answer buttons are rendered
    - Assert selecting an answer advances to the next question (questionNumber increments)
    - Assert `isComplete` triggers the loading overlay
    - Assert Finley receives the correct expression for each question stage
    - _Requirements: 6.1, 6.2, 6.5_

- [ ] 8. Checkpoint — assessment UI complete
  - Run all tests. Manually walk through the assessment in the browser, verifying card animations, progress bar, mascot expression changes, and the loading state on completion. Ask the user if questions arise.

- [ ] 9. Server-side AI scoring and persona assignment
  - [ ] 9.1 Implement `submitAssessment` server action
    - Create `app/actions/submitAssessment.ts` as a `'use server'` module
    - Import `computeScores`, `selectTopPersona` from `lib/scoring.ts`
    - Call `computeScores` on the answers array using the 5 active persona IDs
    - Call `selectTopPersona` to identify the winning persona
    - _Requirements: 7.1, 7.2_

  - [ ] 9.2 Integrate OpenAI gpt-4o-mini summarisation
    - Create `lib/ai.ts` with `generatePersonaSummary(answers, scores, persona)` function
    - Install `openai` package
    - Call `openai.chat.completions.create` with the persona's `promptBlock`, the Q&A pairs, and computed scores, requesting a 2–3 sentence personalised summary referencing specific answers
    - Implement fallback: if the API throws or returns an empty string, return `persona.description`
    - _Requirements: 7.3, 7.5_

  - [ ]* 9.3 Write tests for AI summarisation with mocked OpenAI
    - Mock `openai` client; assert `generatePersonaSummary` sends question-answer pairs, scores, and `promptBlock` in the request
    - Assert fallback returns `persona.description` when OpenAI throws (edge case)
    - Assert fallback returns `persona.description` when response is empty string (edge case)
    - _Requirements: 7.3, 7.5_

  - [ ] 9.4 Persist session and responses in a Prisma transaction
    - In `submitAssessment`, generate a UUID using `crypto.randomUUID()`
    - Call `generatePersonaSummary` to get the personalised summary
    - Open a `prisma.$transaction` that creates one `AssessmentSession` record and N `AssessmentResponse` records (one per answered question)
    - Return `{ sessionId, personaId, personaName, personalisedSummary }`
    - _Requirements: 7.4, 7.6, 7.7, 9.1, 9.2, 9.3, 9.4_

  - [ ]* 9.5 Write integration tests for `submitAssessment` with mocked Prisma
    - Mock Prisma client; assert transaction creates both record types
    - **Property 8: Server action result shape** — for any valid 10-answer input, result must contain `sessionId` (UUID v4 format), `personaId`, `personaName`, `personalisedSummary`
    - **Validates: Requirements 7.6, 7.7**
    - Assert DB transaction failure returns an error without partial writes (edge case)
    - Assert `sessionId` matches UUID v4 regex
    - _Requirements: 7.4, 7.6, 7.7, 9.4, 9.5_

- [ ] 10. Results page
  - [ ] 10.1 Build results page server component
    - Create `app/results/[sessionId]/page.tsx` as a server component
    - Fetch `AssessmentSession` by `sessionId` using Prisma
    - If not found, render a branded 404 component with the Pathwise wordmark and a "Go Home" link
    - _Requirements: 8.1, 8.8_

  - [ ] 10.2 Render persona result with persona-specific tint
    - Render persona name as a large heading with `amber-primary` colour
    - Render personalised summary in a highlighted Card
    - Render 3–5 key traits as amber pill badges (define traits as a static map keyed by `personaId`)
    - Apply persona-specific accent tint to the results card per the design spec mapping
    - _Requirements: 8.1, 8.2, 8.3, 8.5_

  - [ ]* 10.3 Write property tests for tint and trait coverage
    - **Property 9: Results page persona-specific tint coverage** — for any of the 5 active persona IDs, the results card must apply exactly the designated tint class
    - **Validates: Requirements 8.4, 8.5**
    - **Property 10: Traits count invariant** — for any of the 5 active personas, trait badge count must be between 3 and 5 inclusive
    - **Validates: Requirements 8.3**
    - _Requirements: 8.3, 8.4, 8.5_

  - [ ] 10.4 Add Framer Motion staggered reveal and Finley
    - Render Finley in `excited` expression with looping bounce
    - Wrap reveal elements in Framer Motion with staggered delays: persona name (0 ms), traits (150 ms), summary (300 ms), Finley (450 ms)
    - Add "Retake Assessment" ghost Button linking to `/assessment`
    - _Requirements: 8.4, 8.6, 8.7_

  - [ ]* 10.5 Write render tests for results page
    - Assert persona name heading, summary card, and traits badges are present for a valid session
    - Assert branded 404 renders for unknown sessionId
    - Assert Finley receives `expression="excited"`
    - Assert retake button has `href="/assessment"`
    - Assert staggered animation delay props are present on reveal elements
    - _Requirements: 8.1, 8.2, 8.6, 8.7, 8.8_

- [ ] 11. Checkpoint — core features complete
  - Run the full test suite (`vitest --run`). Walk through the complete flow in the browser. Ask the user if questions arise.

- [ ] 12. End-to-end wiring, polish, and metadata
  - [ ] 12.1 Add Next.js page metadata and robots.txt
    - Add `generateMetadata` or static `metadata` export to homepage, assessment page, and results page with title, description, and Open Graph image referencing Finley and the Pathwise wordmark
    - Create `public/robots.txt`
    - _Requirements: 10.2, 10.3_

  - [ ] 12.2 Mobile responsiveness pass
    - Audit all pages at 375 px viewport: ensure assessment cards and Finley stack vertically, no horizontal overflow on any page
    - Apply Tailwind responsive utilities (`sm:`, `md:`) as needed
    - _Requirements: 3.5, 6.6, 8.9_

  - [ ] 12.3 Background texture and visual polish
    - Add a subtle radial gradient or noise texture overlay to the deep indigo base across all pages using a Tailwind custom class or inline style
    - _Requirements: 10.1_

  - [ ] 12.4 Configure Vercel deployment and seed test session
    - Confirm `DATABASE_URL` and `OPENAI_API_KEY` are set in Vercel project settings
    - Run `prisma db push` against the production Supabase URL if not already migrated
    - Write and run a seed script (`prisma/seed.ts`) that inserts one test `AssessmentSession` + 10 `AssessmentResponse` records
    - _Requirements: 10.5_

  - [ ]* 12.5 Final end-to-end smoke test
    - Write a Vitest integration test covering: homepage renders, CTA links to `/assessment`, assessment page renders question, submitting 10 mocked answers returns a result with the correct shape, results page renders with the returned sessionId
    - _Requirements: 10.1_

- [ ] 13. Final checkpoint — Ensure all tests pass
  - Run `vitest --run` and confirm zero failures. Verify the live Vercel URL delivers the full Pathwise experience from homepage to personalised results with all sessions persisting to Supabase. Ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP build, but all property tests map directly to correctness properties in the design document and are strongly recommended.
- All property-based tests use **fast-check** with a minimum of 100 iterations per property.
- Each property test is tagged with `// Feature: pathwise-mvp, Property N: <property text>` for traceability.
- The `useAssessment` hook is a pure React state machine with no side effects — it does not call any APIs and is fully testable in jsdom.
- `submitAssessment` is a Next.js server action; test it with mocked Prisma and mocked OpenAI clients — do not make real API calls in tests.
- Inactive personas (`serial-entrepreneur`, `startup`, `general`) must never appear in scores or results.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "1.5", "1.7"] },
    { "id": 2, "tasks": ["1.4", "1.6", "1.8"] },
    { "id": 3, "tasks": ["3.1", "4.1", "5.1", "5.3"] },
    { "id": 4, "tasks": ["3.2", "4.2", "5.5", "5.2", "5.4"] },
    { "id": 5, "tasks": ["3.3", "4.3", "5.6", "7.1", "9.1"] },
    { "id": 6, "tasks": ["7.2", "7.3", "9.2"] },
    { "id": 7, "tasks": ["7.4", "9.3", "9.4"] },
    { "id": 8, "tasks": ["7.5", "9.5"] },
    { "id": 9, "tasks": ["7.6", "10.1"] },
    { "id": 10, "tasks": ["10.2", "10.4"] },
    { "id": 11, "tasks": ["10.3", "10.5"] },
    { "id": 12, "tasks": ["12.1", "12.2", "12.3"] },
    { "id": 13, "tasks": ["12.4"] },
    { "id": 14, "tasks": ["12.5"] }
  ]
}
```
