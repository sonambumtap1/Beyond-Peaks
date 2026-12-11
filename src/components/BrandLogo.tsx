interface BrandLogoProps {
  variant?: 'header' | 'footer';
}

export function BrandLogo({ variant = 'header' }: BrandLogoProps) {
  const size = variant === 'header' ? 40 : 36;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="8" fill="#174B3A" />
      <path d="M7 29L15.5 14L21.5 23.5L26 17L33 29H7Z" fill="#315D7A" />
      <path d="M7 29L15.5 14L19.5 20.5L15 29H7Z" fill="#FFFFFF" fillOpacity="0.92" />
      {variant === 'header' && (
        <path d="M16 10.5L20 7.5L24 10.5L20 13.5L16 10.5Z" stroke="#D6A84F" strokeWidth="1.6" />
      )}
      <path d="M9 32H31" stroke="#D6A84F" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
