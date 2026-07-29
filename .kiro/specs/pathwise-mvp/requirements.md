# Requirements Document

## Introduction

Pathwise is a career assessment web application targeting early-to-mid career professionals. The MVP delivers a gamified, adaptive 10-question assessment that assigns users to one of five career confidence personas using AI-assisted scoring. The experience is anchored by Finley the Fox — a bold geometric mascot — and a deep indigo brand aesthetic with amber accents. At the end of the assessment, users receive a personalised persona result backed by an LLM-generated summary. All sessions are stored anonymously in a PostgreSQL database; no user authentication is required for the MVP.

---

## Glossary

- **Assessment_Engine**: The client-side state machine (`useAssessment` hook) that manages question sequencing, running scores, and assessment completion state.
- **Adaptive_Selector**: The pure function `selectNextQuestion` that, given answered question IDs and current persona scores, returns the next unanswered question with the greatest signal delta between the top two scoring personas.
- **Persona_Scorer**: The server-side module that computes final weighted persona scores from all answered question-option pairs.
- **AI_Summariser**: The server-side module that calls the OpenAI API (gpt-4o-mini) to produce a personalised 2–3 sentence summary for the winning persona.
- **Session_Store**: The Prisma/Supabase PostgreSQL data layer that persists `AssessmentSession` and `AssessmentResponse` records.
- **Finley**: The fox mascot SVG component with three expression states: `neutral`, `curious`, and `excited`.
- **Persona**: One of the five active career confidence profiles — Career Starter, Corporate Professional, Emerging Leader, High Performer Under Pressure, Senior Professional.
- **PersonaSignal**: A numeric weight (0.0–1.0) on an answer option indicating how strongly that answer correlates with a given persona.
- **Question_Weight**: A numeric multiplier (0.8–1.5) applied to PersonaSignal values when updating running scores.
- **Opener_Block**: The three fixed questions always presented first: q002, q013, q023.
- **AssessmentSession**: A database record holding the session UUID, assigned persona ID, personalised summary, and creation timestamp.
- **AssessmentResponse**: A database record linking a session to a single answered question-option pair.
- **Results_Page**: The page at `/results/[sessionId]` that renders the assigned persona and personalised summary.
- **Design_System**: The shared Tailwind configuration, colour tokens, and reusable components (Button, Card) establishing the Pathwise brand.

---

## Requirements

### Requirement 1: Design System and Brand Foundation

**User Story:** As a developer, I want a configured design system with the Pathwise colour palette and typography, so that all components render a consistent on-brand appearance.

#### Acceptance Criteria

1. THE Design_System SHALL define the following Tailwind colour tokens: `indigo-deep` (#1E1B4B), `indigo-surface` (#2D2A6E), `amber-primary` (#F97316), `amber-secondary` (#FBBF24), `text-primary` (#F8FAFC), `text-secondary` (#A5B4FC), `success` (#34D399).
2. THE Design_System SHALL load Plus Jakarta Sans from Google Fonts and apply it as the default font family with weight 800 for headings and weight 500 for body text.
3. THE Design_System SHALL expose a reusable `Button` component that accepts `variant` (primary, ghost) and renders the appropriate colour tokens and border-radius.
4. THE Design_System SHALL expose a reusable `Card` component that applies the `indigo-surface` background with rounded corners and consistent padding.
5. WHERE a `/design` route is enabled in development mode, THE Design_System SHALL render colour swatches, typography specimens, Button variants, and Card examples.

---

### Requirement 2: Data Loading and Type Safety

**User Story:** As a developer, I want typed loaders for the question bank and active personas, so that the rest of the application can consume assessment data with compile-time safety.

#### Acceptance Criteria

1. THE Assessment_Engine SHALL expose a `loadQuestions()` utility that reads `data/assessments/questions.json` and returns an array of exactly 30 typed `Question` objects.
2. THE Assessment_Engine SHALL expose a `loadActivePersonas()` utility that reads from the five active persona files and returns an array of exactly 5 typed `Persona` objects (Career Starter, Corporate Professional, Emerging Leader, High Performer Under Pressure, Senior Professional).
3. WHEN `loadQuestions()` is called, THE Assessment_Engine SHALL include for each question: `questionId`, `text`, `options` (with `optionId`, `text`, `personaSignals`), `category`, `weight`, and `active` fields.
4. WHEN `loadActivePersonas()` is called, THE Assessment_Engine SHALL exclude the three inactive personas: `serial-entrepreneur`, `startup`, and `general`.
5. IF a question file is missing or malformed, THEN THE Assessment_Engine SHALL throw a descriptive error identifying the missing or invalid field.

---

### Requirement 3: Homepage

**User Story:** As a prospective user, I want a compelling homepage with the Pathwise brand and mascot, so that I understand what the app offers and feel motivated to start the assessment.

#### Acceptance Criteria

1. THE Homepage SHALL render a full-height hero section with Finley in the `neutral` expression state on the right and the Pathwise wordmark on the left against the `indigo-deep` background.
2. THE Homepage SHALL display the tagline "Find your path. Own your career." as a large heading using Plus Jakarta Sans weight 800.
3. THE Homepage SHALL render a primary CTA button labelled "Start your assessment →" that navigates to `/assessment`.
4. THE Homepage SHALL render at least three value proposition cards below the hero section communicating the assessment's key benefits.
5. WHEN the homepage is viewed on a 375 px wide viewport, THE Homepage SHALL stack Finley and the hero text vertically without horizontal overflow.

---

### Requirement 4: Finley the Fox Mascot

**User Story:** As a user, I want to see an animated fox mascot throughout the experience, so that the assessment feels engaging and reinforces the Pathwise brand.

#### Acceptance Criteria

1. THE Finley component SHALL render as an SVG using amber (#F97316) as the primary fur colour, deep indigo (#1E1B4B) for outlines, and warm yellow (#FBBF24) for highlights in a geometric flat-illustration style with thick strokes.
2. THE Finley component SHALL accept an `expression` prop with values `neutral`, `curious`, and `excited`, rendering visually distinct facial states for each value.
3. WHEN the `expression` prop changes, THE Finley component SHALL transition between states using a scale-and-fade animation.
4. WHEN the assessment reaches question 9 or 10, THE Finley component SHALL display the `excited` expression and play a bounce animation.
5. WHEN the results page loads, THE Finley component SHALL display the `excited` expression with a looping bounce animation.

---

### Requirement 5: Assessment State Machine

**User Story:** As a user, I want the assessment to intelligently select questions based on my previous answers, so that I receive a personalised and relevant experience.

#### Acceptance Criteria

1. THE Assessment_Engine SHALL always present questions q002, q013, and q023 as the first three questions in that fixed order.
2. WHEN a user answers a question, THE Assessment_Engine SHALL update running scores using the formula: `score[personaId] += option.personaSignals[personaId] * question.weight` for each active persona.
3. WHEN selecting the next question after the Opener_Block, THE Adaptive_Selector SHALL identify the top two scoring personas and return the unanswered question with the greatest absolute signal difference between those two personas.
4. WHEN 10 questions have been answered, THE Assessment_Engine SHALL set `isComplete` to `true`.
5. THE Assessment_Engine SHALL expose `mascotExpression` returning `neutral` for questions 1–3, `curious` for questions 4–8, and `excited` for questions 9–10.
6. IF all remaining questions have equal signal delta between the top two personas, THEN THE Adaptive_Selector SHALL return the first unanswered question by its position in the question bank.

---

### Requirement 6: Gamified Assessment UI

**User Story:** As a user, I want an animated, game-like assessment interface, so that completing all 10 questions feels engaging and rewarding.

#### Acceptance Criteria

1. THE Assessment_UI SHALL display the current question text inside a `Card` component and render each answer option as a large tappable button with an amber accent border on hover/focus.
2. WHEN a user selects an answer, THE Assessment_UI SHALL animate the outgoing question card exiting to the left and the incoming question card entering from the right using Framer Motion `AnimatePresence`.
3. THE Assessment_UI SHALL display a progress bar at the top of the page that fills with the `success` (#34D399) colour, labelled "Question N of 10" where N is the current question number.
4. WHEN the progress bar reaches question 5, THE Assessment_UI SHALL pulse the progress bar with an amber colour for one cycle.
5. WHEN 10 questions have been answered, THE Assessment_UI SHALL display a loading state with the label "Analysing your answers…", Finley in the `excited` expression, and a pulsing amber spinner while the server action executes.
6. WHEN the assessment is viewed on a 375 px wide viewport, THE Assessment_UI SHALL stack question cards and Finley vertically without horizontal overflow.

---

### Requirement 7: Server-Side Persona Scoring and AI Summarisation

**User Story:** As a user, I want my answers to be scored and summarised by AI, so that my result feels personalised rather than generic.

#### Acceptance Criteria

1. WHEN the assessment is complete, THE Persona_Scorer SHALL compute a final weighted score for each of the five active personas by summing `option.personaSignals[personaId] * question.weight` across all 10 answered questions.
2. THE Persona_Scorer SHALL identify the active persona with the highest total score as the assigned persona.
3. WHEN a persona has been assigned, THE AI_Summariser SHALL call the OpenAI gpt-4o-mini model with: the full list of question-answer pairs, the computed scores, and the winning persona's `promptBlock`, requesting a 2–3 sentence personalised summary that references the user's specific answers.
4. WHEN the AI_Summariser receives a valid response from OpenAI, THE Session_Store SHALL persist one `AssessmentSession` record and one `AssessmentResponse` record per answered question in a single Prisma database transaction.
5. IF the OpenAI API call fails or returns an invalid response, THEN THE AI_Summariser SHALL fall back to the winning persona's `description` field as the summary and complete the session persistence without interruption.
6. WHEN the server action completes successfully, THE Persona_Scorer SHALL return `{ sessionId, personaId, personaName, personalisedSummary }` to the client.
7. THE Session_Store SHALL generate a UUID for each `AssessmentSession` record.

---

### Requirement 8: Results Page

**User Story:** As a user, I want to see my assigned persona and a personalised description on a results page, so that I gain meaningful insight from completing the assessment.

#### Acceptance Criteria

1. WHEN a valid `sessionId` is provided, THE Results_Page SHALL fetch the `AssessmentSession` record and display the persona name as a large heading in the `amber-primary` (#F97316) accent colour.
2. THE Results_Page SHALL display the AI-generated personalised summary inside a highlighted card.
3. THE Results_Page SHALL render 3–5 key traits for the assigned persona as amber pill badges.
4. THE Results_Page SHALL display Finley in the `excited` expression with a looping bounce animation.
5. THE Results_Page SHALL apply a persona-specific accent tint to the results card: Career Starter → emerald (#34D399), Corporate Professional → lavender (#A5B4FC), Emerging Leader → amber (#F97316), High Performer Under Pressure → rose (#FB7185), Senior Professional → sky (#38BDF8).
6. WHEN the results page loads, THE Results_Page SHALL reveal the persona name at 0 ms, traits at 150 ms, personalised summary at 300 ms, and Finley at 450 ms using Framer Motion staggered animations.
7. THE Results_Page SHALL render a "Retake Assessment" ghost button that navigates to `/assessment`.
8. IF the provided `sessionId` does not correspond to an existing session, THEN THE Results_Page SHALL render a branded 404 page.
9. WHEN the results page is viewed on a 375 px wide viewport, THE Results_Page SHALL stack all content vertically without horizontal overflow.

---

### Requirement 9: Anonymous Session Persistence

**User Story:** As a product owner, I want all assessment sessions stored anonymously in a database, so that I can analyse usage patterns without collecting personal data.

#### Acceptance Criteria

1. THE Session_Store SHALL persist an `AssessmentSession` record containing: `sessionId` (UUID), `createdAt` (timestamp), `assignedPersonaId` (string), and `personalisedSummary` (text).
2. THE Session_Store SHALL persist one `AssessmentResponse` record per answered question containing: `id` (auto-increment), `sessionId` (foreign key), `questionId` (string), `optionId` (string), and `createdAt` (timestamp).
3. THE Session_Store SHALL NOT collect or store any personally identifiable information including name, email, IP address, or device fingerprint.
4. WHEN persisting session data, THE Session_Store SHALL write both the `AssessmentSession` and all `AssessmentResponse` records in a single atomic Prisma transaction.
5. IF the database transaction fails, THEN THE Session_Store SHALL roll back all writes and return an error to the server action.

---

### Requirement 10: End-to-End Application Flow

**User Story:** As a user, I want the complete journey from homepage to personalised results to work seamlessly, so that I can complete the assessment without encountering broken flows or errors.

#### Acceptance Criteria

1. THE Application SHALL provide a navigable flow from `/` (homepage) → `/assessment` (assessment UI) → server action → `/results/[sessionId]` (results page) without broken links or unhandled navigation states.
2. THE Application SHALL include Next.js page-level metadata (title, description, and Open Graph image featuring Finley and the Pathwise wordmark) for the homepage, assessment page, and results page.
3. THE Application SHALL serve a `robots.txt` file.
4. THE Application SHALL document all required environment variables (`DATABASE_URL`, `OPENAI_API_KEY`) in a `.env.example` file at the project root.
5. WHEN the application is deployed to Vercel, THE Application SHALL connect to the Supabase PostgreSQL database using the `DATABASE_URL` environment variable.
