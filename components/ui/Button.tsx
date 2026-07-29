import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
  /** Render as an anchor tag — pass href to use */
  href?: string;
  children: React.ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-amber-primary text-indigo-deep font-extrabold hover:opacity-90 focus-visible:ring-2 focus-visible:ring-amber-primary',
  ghost:
    'bg-transparent border-2 border-amber-primary text-amber-primary font-extrabold hover:bg-amber-primary hover:text-indigo-deep focus-visible:ring-2 focus-visible:ring-amber-primary',
};

/**
 * Shared Button component.
 * Pass `href` to render an <a> tag instead of <button>.
 */
export default function Button({
  variant = 'primary',
  href,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-base transition-all duration-150 outline-none focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-deep cursor-pointer';
  const classes = [base, variantClasses[variant], className].join(' ');

  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
