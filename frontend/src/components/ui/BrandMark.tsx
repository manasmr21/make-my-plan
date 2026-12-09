interface BrandMarkProps {
  className?: string;
  size?: number;
  ariaHidden?: boolean;
}

export function BrandMark({ className, size = 40, ariaHidden = true }: BrandMarkProps) {
  const leaf = 'var(--mk2, #1E5B47)';

  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden={ariaHidden}
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : 'Make My Plan'}
      focusable="false"
    >
      <path d="M8 35V19a12 12 0 0 1 24 0v16" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M20 35V22.5" fill="none" stroke={leaf} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M20 26.2c0-4.2 3.2-6.6 7.6-6.6 0 4.4-3.2 6.6-7.6 6.6z" fill={leaf} />
      <path d="M20 29.6c0-3.2-2.5-5-5.8-5 0 3.3 2.5 5 5.8 5z" fill={leaf} />
    </svg>
  );
}
