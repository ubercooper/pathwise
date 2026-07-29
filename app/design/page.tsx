/**
 * Dev-only design system showcase route: /design
 * Renders colour swatches, typography specimens, Button variants, and Card examples.
 * Not linked from the main app — for development reference only.
 */

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Finley from '@/components/mascot/Finley';

const colourTokens = [
  { name: 'indigo-deep', hex: '#1E1B4B', cls: 'bg-indigo-deep', light: true },
  { name: 'indigo-surface', hex: '#2D2A6E', cls: 'bg-indigo-surface', light: true },
  { name: 'amber-primary', hex: '#F97316', cls: 'bg-amber-primary', light: false },
  { name: 'amber-secondary', hex: '#FBBF24', cls: 'bg-amber-secondary', light: false },
  { name: 'text-primary', hex: '#F8FAFC', cls: 'bg-text-primary', light: false },
  { name: 'text-secondary', hex: '#A5B4FC', cls: 'bg-text-secondary', light: false },
  { name: 'success', hex: '#34D399', cls: 'bg-success', light: false },
] as const;

export default function DesignPage() {
  return (
    <main className="min-h-screen bg-indigo-deep text-text-primary p-10 space-y-16">
      <header>
        <h1 className="font-extrabold text-4xl text-amber-primary mb-2">Pathwise Design System</h1>
        <p className="text-text-secondary text-lg">Dev-only reference — not linked from the main app.</p>
      </header>

      {/* ── Colour tokens ─────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="font-extrabold text-2xl">Colour Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {colourTokens.map(({ name, hex, cls, light }) => (
            <div key={name} className="rounded-xl overflow-hidden border border-indigo-surface">
              <div className={`${cls} h-20`} />
              <div className="bg-indigo-surface px-3 py-2">
                <p className="font-extrabold text-sm text-text-primary">{name}</p>
                <p className="text-text-secondary text-xs">{hex}</p>
                <p className="text-text-secondary text-xs font-mono">bg-{name}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Typography specimens ───────────────────────────────────────── */}
      <section className="space-y-6">
        <h2 className="font-extrabold text-2xl">Typography</h2>
        <div className="space-y-4">
          <div>
            <p className="text-text-secondary text-xs mb-1">H1 — font-extrabold text-5xl</p>
            <h1 className="font-extrabold text-5xl">Find your path.</h1>
          </div>
          <div>
            <p className="text-text-secondary text-xs mb-1">H2 — font-extrabold text-3xl</p>
            <h2 className="font-extrabold text-3xl">Own your career.</h2>
          </div>
          <div>
            <p className="text-text-secondary text-xs mb-1">H3 — font-extrabold text-xl</p>
            <h3 className="font-extrabold text-xl">Discover your career type</h3>
          </div>
          <div>
            <p className="text-text-secondary text-xs mb-1">Body — font-medium text-base</p>
            <p className="font-medium text-base text-text-primary max-w-prose">
              Pathwise guides you through a personalised 10-question assessment and assigns you to
              one of five career confidence personas. Backed by AI-generated insights.
            </p>
          </div>
          <div>
            <p className="text-text-secondary text-xs mb-1">Small — text-sm text-text-secondary</p>
            <p className="text-sm text-text-secondary">Question 1 of 10 · Career Starter</p>
          </div>
        </div>
      </section>

      {/* ── Button variants ────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="font-extrabold text-2xl">Button Variants</h2>
        <div className="flex flex-wrap gap-4 items-center">
          <div className="space-y-1">
            <p className="text-text-secondary text-xs">primary (button)</p>
            <Button variant="primary">Start your assessment →</Button>
          </div>
          <div className="space-y-1">
            <p className="text-text-secondary text-xs">ghost (button)</p>
            <Button variant="ghost">Retake Assessment</Button>
          </div>
          <div className="space-y-1">
            <p className="text-text-secondary text-xs">primary (link)</p>
            <Button variant="primary" href="/assessment">Go to assessment →</Button>
          </div>
          <div className="space-y-1">
            <p className="text-text-secondary text-xs">ghost (link)</p>
            <Button variant="ghost" href="/">Back home</Button>
          </div>
          <div className="space-y-1">
            <p className="text-text-secondary text-xs">primary (disabled)</p>
            <Button variant="primary" disabled className="opacity-50 cursor-not-allowed">
              Disabled
            </Button>
          </div>
        </div>
      </section>

      {/* ── Card examples ─────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="font-extrabold text-2xl">Card Examples</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl">
          <Card>
            <h3 className="font-extrabold text-lg mb-1">Default Card</h3>
            <p className="text-text-secondary text-sm">
              Base indigo-surface background with rounded-2xl corners and p-6 padding.
            </p>
          </Card>
          <Card tint="border border-amber-primary/30">
            <h3 className="font-extrabold text-lg mb-1 text-amber-primary">Highlighted Card</h3>
            <p className="text-text-secondary text-sm">
              With an amber accent border for question cards or featured content.
            </p>
          </Card>
          <Card tint="border border-success/30">
            <h3 className="font-extrabold text-lg mb-1 text-success">Success Tint</h3>
            <p className="text-text-secondary text-sm">
              Career Starter persona tint — emerald success colour.
            </p>
          </Card>
          <Card tint="border border-text-secondary/30">
            <h3 className="font-extrabold text-lg mb-1 text-text-secondary">Lavender Tint</h3>
            <p className="text-text-secondary text-sm">
              Corporate Professional persona tint — text-secondary lavender.
            </p>
          </Card>
          <Card>
            <h3 className="font-extrabold text-lg mb-1">Value Prop Card</h3>
            <p className="text-text-secondary text-sm">
              10 quick questions · Personalised to you · Discover your career type
            </p>
          </Card>
        </div>
      </section>

      {/* ── Finley mascot expressions ─────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="font-extrabold text-2xl">Finley the Fox</h2>
        <div className="flex flex-wrap gap-10 items-end">
          {(['neutral', 'curious', 'excited'] as const).map((expr) => (
            <div key={expr} className="flex flex-col items-center gap-2">
              <Finley expression={expr} size={160} />
              <p className="text-text-secondary text-sm">{expr}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Spacing scale ─────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="font-extrabold text-2xl">Spacing Reference</h2>
        <div className="flex flex-wrap gap-3 items-end">
          {[1, 2, 4, 6, 8, 10, 12, 16].map((n) => (
            <div key={n} className="flex flex-col items-center gap-1">
              <div
                className="bg-amber-primary rounded"
                style={{ width: `${n * 4}px`, height: `${n * 4}px` }}
              />
              <span className="text-text-secondary text-xs">{n}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
