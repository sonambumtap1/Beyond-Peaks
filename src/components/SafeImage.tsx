import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  variant?: 'landscape' | 'avatar';
  loading?: 'eager' | 'lazy';
}

function getInitials(label: string): string {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  variant = 'landscape',
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    if (variant === 'avatar') {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex items-center justify-center bg-primary-container text-on-primary-container font-title text-body-md font-semibold shrink-0 ${className}`}
        >
          {getInitials(fallbackLabel ?? alt)}
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-forest-green via-mountain-blue to-charcoal text-white/90 p-gutter-md text-center ${className}`}
      >
        <span className="material-symbols-outlined text-headline-md text-warm-gold" aria-hidden="true">
          landscape
        </span>
        {fallbackLabel && (
          <span className="font-label text-label-sm tracking-wide text-white/90 max-w-[20ch]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
