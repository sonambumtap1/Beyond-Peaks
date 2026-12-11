import { useEffect, type ReactNode } from 'react';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

export function ModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  headerAction,
  children,
}: ModalShellProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-charcoal/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-shell-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`relative w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-lg bg-surface-lowest border border-outline-variant/70 shadow-xl overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-outline-variant/50 bg-surface-lowest shrink-0">
          <div className="min-w-0">
            <h2
              id="modal-shell-title"
              className="font-headline text-headline-md text-on-surface text-balance leading-tight"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="font-body text-body-md text-on-surface-variant mt-0.5 text-pretty">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant/80 bg-surface-lowest text-on-surface hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
