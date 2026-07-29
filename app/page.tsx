/**
 * Pathwise Homepage
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
 */

import type { Metadata } from 'next';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Finley from '@/components/mascot/Finley';

export const metadata: Metadata = {
  title: 'Pathwise — Find your path. Own your career.',
  description:
    'A personalised career confidence assessment. Answer 10 quick questions and discover your career type.',
  openGraph: {
    title: 'Pathwise — Find your path. Own your career.',
    description: 'Discover your career confidence persona in under 3 minutes.',
    type: 'website',
  },
};

const valueProps = [
  {
    icon: '⚡',
    heading: '10 quick questions',
    body: 'Takes less than 3 minutes. No sign-up required.',
  },
  {
    icon: '🎯',
    heading: 'Personalised to you',
    body: 'Adaptive questions that respond to your answers in real time.',
  },
  {
    icon: '🦊',
    heading: 'Discover your career type',
    body: 'Get assigned to one of five career confidence personas with an AI-generated summary.',
  },
] as const;

export default function HomePage() {
  return (
    <main className="flex flex-col min-h-screen bg-indigo-deep text-text-primary">

      {/* ── Hero section ─────────────────────────────────────────────── */}
      <section
        data-testid="hero-section"
        className="relative flex flex-col md:flex-row items-center justify-between min-h-screen px-6 md:px-16 lg:px-24 py-16 gap-10 overflow-hidden"
      >
        {/* Background radial glow */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 60% 40%, rgba(45,42,110,0.9) 0%, rgba(30,27,75,0) 100%)',
          }}
        />

        {/* Left — wordmark + tagline + CTA */}
        <div className="relative z-10 flex flex-col items-start gap-6 max-w-lg">
          {/* Wordmark */}
          <div data-testid="wordmark" className="flex items-center gap-2">
            <span className="text-amber-primary font-extrabold text-3xl tracking-tight">
              Pathwise
            </span>
          </div>

          {/* Tagline */}
          <h1
            data-testid="tagline"
            className="font-extrabold text-5xl sm:text-6xl leading-tight text-text-primary"
          >
            Find your path.{' '}
            <span className="text-amber-primary">Own your career.</span>
          </h1>

          <p className="text-text-secondary text-lg leading-relaxed max-w-sm">
            A gamified career confidence assessment that adapts to your answers and reveals the
            type of professional you are — in under 3 minutes.
          </p>

          {/* CTA */}
          <Button variant="primary" href="/assessment" className="mt-2 text-lg px-8 py-4">
            Start your assessment →
          </Button>
        </div>

        {/* Right — Finley: smaller on mobile to avoid overflow at 375px */}
        <div
          data-testid="finley-container"
          className="relative z-10 flex-shrink-0"
        >
          <span className="block md:hidden">
            <Finley expression="neutral" size={160} />
          </span>
          <span className="hidden md:block">
            <Finley expression="neutral" size={280} />
          </span>
        </div>
      </section>

      {/* ── Value proposition section ────────────────────────────────── */}
      <section
        data-testid="value-props-section"
        className="px-6 md:px-16 lg:px-24 pb-24 -mt-10"
      >
        <div className="flex flex-col sm:flex-row gap-5 max-w-4xl">
          {valueProps.map(({ icon, heading, body }) => (
            <Card
              key={heading}
              data-testid="value-card"
              className="flex-1 flex flex-col gap-3"
            >
              <span className="text-3xl" role="img" aria-hidden>
                {icon}
              </span>
              <h2 className="font-extrabold text-lg text-text-primary">{heading}</h2>
              <p className="text-text-secondary text-sm leading-relaxed">{body}</p>
            </Card>
          ))}
        </div>
      </section>

    </main>
  );
}
