import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  /** Optional tint class applied on top of the base surface colour */
  tint?: string;
}

/**
 * Shared Card component.
 * Uses indigo-surface background with rounded corners and consistent padding.
 * Pass `tint` to apply a persona-specific accent overlay (e.g. for results page).
 */
export default function Card({ children, className = '', tint, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={[
        'bg-indigo-surface rounded-2xl p-6',
        tint ?? '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
