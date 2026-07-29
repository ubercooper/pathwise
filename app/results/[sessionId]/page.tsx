/**
 * Results page — server component.
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9
 */

import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { loadActivePersonas } from '@/lib/data';
import ResultsReveal from '@/components/results/ResultsReveal';
import Button from '@/components/ui/Button';

interface Props {
  params: Promise<{ sessionId: string }>;
}

// ── Static persona name map (avoids re-reading files per metadata call) ───
const PERSONA_NAMES: Record<string, string> = {
  'starting-out': 'Career Starter',
  corporate: 'Corporate Professional',
  'emerging-leader': 'Emerging Leader',
  'high-performer': 'High Performer Under Pressure',
  'seasoned-veteran': 'Senior Professional',
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sessionId } = await params;
  const session = await prisma.assessmentSession.findUnique({
    where: { sessionId },
    select: { assignedPersonaId: true },
  });
  if (!session) {
    return {
      title: 'Results Not Found — Pathwise',
      openGraph: {
        title: 'Results Not Found — Pathwise',
        description: 'Find your path. Own your career.',
        type: 'website',
      },
    };
  }
  const personaName =
    PERSONA_NAMES[session.assignedPersonaId] ?? session.assignedPersonaId;
  const title = `You're a ${personaName} — Pathwise`;
  const description = `Your career confidence persona is ${personaName}. Discover what it means for your career path.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
  };
}

// ── Branded 404 ────────────────────────────────────────────────────────────

function NotFound() {
  return (
    <main
      data-testid="results-not-found"
      className="min-h-screen bg-indigo-deep text-text-primary flex flex-col items-center justify-center px-6 gap-8"
    >
      <span className="text-5xl font-extrabold text-amber-primary tracking-tight">
        Pathwise
      </span>
      <h1 className="font-extrabold text-3xl text-text-primary text-center">
        Results not found
      </h1>
      <p className="text-text-secondary text-center max-w-sm">
        This assessment session doesn&apos;t exist or may have expired. Take the
        assessment to get your personalised result.
      </p>
      <Button variant="primary" href="/">
        Go Home
      </Button>
    </main>
  );
}

// ── Results page ───────────────────────────────────────────────────────────

export default async function ResultsPage({ params }: Props) {
  const { sessionId } = await params;

  const session = await prisma.assessmentSession.findUnique({
    where: { sessionId },
  });

  if (!session) {
    return <NotFound />;
  }

  // Resolve display name — prefer live persona file, fall back to static map
  let personaName =
    PERSONA_NAMES[session.assignedPersonaId] ?? session.assignedPersonaId;

  try {
    const personas = loadActivePersonas();
    const match = personas.find((p) => p.personaId === session.assignedPersonaId);
    if (match) personaName = match.name;
  } catch {
    // Non-fatal — static map covers all active personas
  }

  return (
    <main className="min-h-screen bg-indigo-deep text-text-primary flex flex-col items-center px-4 sm:px-8 py-16">
      {/* Background radial glow */}
      <div
        aria-hidden
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(45,42,110,0.8) 0%, rgba(30,27,75,0) 100%)',
        }}
      />

      <div className="relative z-10 w-full flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <ResultsReveal
          personaId={session.assignedPersonaId}
          personaName={personaName}
          personalisedSummary={session.personalisedSummary}
        />
      </div>
    </main>
  );
}
