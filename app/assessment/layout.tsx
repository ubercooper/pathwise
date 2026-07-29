import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Career Assessment — Pathwise',
  description: 'Answer 10 adaptive questions to discover your career confidence persona.',
  openGraph: {
    title: 'Career Assessment — Pathwise',
    description: 'Answer 10 adaptive questions to discover your career confidence persona.',
    type: 'website',
  },
};

export default function AssessmentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
