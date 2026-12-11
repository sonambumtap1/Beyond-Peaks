import { useState } from 'react';
import { BTN_PER_USD, formatPrice } from '../data/travelData';
import type { BadgeTone, Currency, TourPackage } from '../types/travel';
import { ModalShell } from './ModalShell';
import { SafeImage } from './SafeImage';

interface PackageDetailModalProps {
  tour: TourPackage | null;
  priceBtn: number;
  currency: Currency;
  isSaved: boolean;
  onCurrencyChange: (currency: Currency) => void;
  onToggleSave: (packageId: string) => void;
  onBook: (tour: TourPackage) => void;
  onPlanCustom: (destination: string) => void;
  onClose: () => void;
}

const BADGE_CLASSES: Record<BadgeTone, string> = {
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  primary: 'bg-primary-container text-on-primary-container',
};

export function PackageDetailModal({
  tour,
  priceBtn,
  currency,
  isSaved,
  onCurrencyChange,
  onToggleSave,
  onBook,
  onPlanCustom,
  onClose,
}: PackageDetailModalProps) {
  const [expandedDay, setExpandedDay] = useState<number>(1);

  if (!tour) return null;

  const secondaryPrice =
    currency === 'BTN'
      ? `≈ $${Math.round(priceBtn / BTN_PER_USD).toLocaleString('en-US')} USD`
      : `Nu. ${priceBtn.toLocaleString('en-US')} BTN`;

  return (
    <ModalShell
      isOpen={Boolean(tour)}
      onClose={onClose}
      title={tour.title}
      subtitle={`${tour.locationLabel} · ${tour.duration}`}
      maxWidthClass="max-w-3xl"
      headerAction={
        <button
          type="button"
          onClick={() => onToggleSave(tour.id)}
          aria-pressed={isSaved}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded border font-label text-label-sm whitespace-nowrap transition-colors duration-state-change ${
            isSaved
              ? 'border-primary bg-primary-container/60 text-on-primary-container'
              : 'border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-container'
          }`}
        >
          <span
            className={`material-symbols-outlined text-body-lg ${isSaved ? 'material-symbol-filled text-primary' : ''}`}
            aria-hidden="true"
          >
            bookmark
          </span>
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      }
    >
      <div className="flex flex-col">
        {/* Banner photo */}
        <div className="relative h-60 sm:h-72 bg-charcoal overflow-hidden">
          <SafeImage
            src={tour.image}
            alt={tour.imageAlt}
            fallbackLabel={tour.title}
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 via-transparent to-transparent" />
          <span
            className={`absolute top-4 left-4 px-3 py-1 rounded-full font-label text-label-sm ${BADGE_CLASSES[tour.badgeTone]}`}
          >
            {tour.badgeLabel}
          </span>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Quick trip facts */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pb-gutter-lg border-b border-outline-variant/50">
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Best Season</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface mt-0.5">
                {tour.bestSeason}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Max Elevation</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface tabular-nums mt-0.5">
                {tour.maxAltitude}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Pace / Difficulty</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface mt-0.5">
                {tour.difficulty}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Group Size</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface tabular-nums mt-0.5">
                {tour.groupSize}
              </dd>
            </div>
          </dl>

          {/* Overview */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-on-surface">Journey Overview</h3>
            <p className="font-body text-body-md text-on-surface-variant leading-relaxed text-pretty">
              {tour.overview}
            </p>
            <p className="font-label text-label-sm text-secondary pt-1">
              Starting point: {tour.startPoint}
            </p>
          </div>

          {/* Highlights */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-on-surface">Signature Highlights</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {tour.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 font-body text-body-md text-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-headline text-title-lg text-on-surface">Day-by-Day Itinerary</h3>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {tour.itinerary.length} Days
              </span>
            </div>
            <div className="divide-y divide-outline-variant/50 border border-outline-variant/60 rounded-md overflow-hidden">
              {tour.itinerary.map((step) => {
                const isOpen = expandedDay === step.day;
                return (
                  <div key={step.day} className="bg-surface-lowest">
                    <button
                      type="button"
                      onClick={() => setExpandedDay(isOpen ? -1 : step.day)}
                      aria-expanded={isOpen}
                      className="w-full px-gutter-md py-3.5 flex items-center justify-between gap-gutter-md text-left hover:bg-surface transition-colors"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono text-mono-sm text-primary shrink-0 tabular-nums">
                          Day {String(step.day).padStart(2, '0')}
                        </span>
                        <span className="font-title text-body-md font-semibold text-on-surface truncate">
                          {step.title}
                        </span>
                      </div>
                      <span
                        className="material-symbols-outlined text-on-surface-variant text-title-lg shrink-0"
                        aria-hidden="true"
                      >
                        {isOpen ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-gutter-md pb-gutter-md pt-1 bg-surface/60 flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-label-sm text-secondary">
                          <span>{step.location}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">Elevation: {step.elevation}</span>
                          <span aria-hidden="true">·</span>
                          <span>Meals: {step.meals}</span>
                        </div>
                        <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inclusions / Exclusions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg pt-gutter-sm">
            <div className="flex flex-col gap-gutter-sm">
              <h4 className="font-title text-title-md text-on-surface">What’s Included</h4>
              <ul className="flex flex-col gap-2">
                {tour.included.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 font-body text-body-md text-on-surface-variant"
                  >
                    <span
                      className="material-symbols-outlined text-success text-body-lg mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      done
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <h4 className="font-title text-title-md text-on-surface">Not Included</h4>
              <ul className="flex flex-col gap-2">
                {tour.excluded.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 font-body text-body-md text-on-surface-variant"
                  >
                    <span
                      className="material-symbols-outlined text-outline text-body-lg mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      remove
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky action footer */}
        <div className="sticky bottom-0 px-gutter-lg py-gutter-md bg-surface border-t border-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div>
              <span className="font-title text-title-lg text-primary tabular-nums block leading-tight">
                {formatPrice(priceBtn, currency)}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                Sample Price · Per Person ({secondaryPrice})
              </span>
            </div>
            <div
              className="inline-flex rounded border border-outline-variant bg-surface-lowest p-0.5"
              role="group"
              aria-label="Display currency"
            >
              {(['BTN', 'USD'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => onCurrencyChange(unit)}
                  className={`px-2 py-1 rounded-sm font-label text-label-sm transition-colors ${
                    currency === unit
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {unit === 'BTN' ? 'Nu.' : 'USD'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onPlanCustom(tour.destinations[0] ?? 'Samdrup Jongkhar')}
              className="px-gutter-md py-2.5 rounded border border-outline-variant bg-surface-lowest text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors whitespace-nowrap"
            >
              Customize
            </button>
            <button
              type="button"
              onClick={() => onBook(tour)}
              className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-forest-green/90 transition-colors whitespace-nowrap"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
