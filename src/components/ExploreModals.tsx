import { formatPrice, POLICY_CONTENT } from '../data/travelData';
import type { Currency, Destination, Experience, PolicyTab, TourPackage } from '../types/travel';
import { ModalShell } from './ModalShell';
import { SafeImage } from './SafeImage';

interface DestinationModalProps {
  destination: Destination | null;
  packages: TourPackage[];
  pricesById: Record<string, number>;
  currency: Currency;
  onFilterByDestination: (filterKey: string) => void;
  onSelectPackage: (tour: TourPackage) => void;
  onPlanCustom: (destinationName: string) => void;
  onClose: () => void;
}

export function DestinationModal({
  destination,
  packages,
  pricesById,
  currency,
  onFilterByDestination,
  onSelectPackage,
  onPlanCustom,
  onClose,
}: DestinationModalProps) {
  if (!destination) return null;

  const matching = packages.filter(
    (pkg) =>
      pkg.destinations.includes(destination.name) ||
      pkg.destinations.includes(destination.filterKey),
  );

  return (
    <ModalShell
      isOpen={Boolean(destination)}
      onClose={onClose}
      title={destination.name}
      subtitle={`${destination.region} · ${destination.elevation}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col">
        <div className="h-56 sm:h-64 bg-charcoal overflow-hidden">
          <SafeImage
            src={destination.image}
            alt={destination.imageAlt}
            fallbackLabel={destination.name}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pb-gutter-md border-b border-outline-variant/50">
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Best Time to Visit</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface mt-0.5">
                {destination.bestTime}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Access Note</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface mt-0.5">
                {destination.travelFromGateway}
              </dd>
            </div>
          </dl>

          <p className="font-body text-body-md text-on-surface-variant leading-relaxed text-pretty">
            {destination.description}
          </p>

          <div>
            <h3 className="font-title text-title-md text-on-surface mb-2">Key Landmarks</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-body text-body-md text-on-surface">
              {destination.highlights.map((spot) => (
                <span key={spot} className="inline-flex items-center gap-1.5">
                  <span
                    className="material-symbols-outlined text-primary text-body-lg"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  {spot}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-md bg-surface-container px-gutter-md py-3.5 font-body text-body-md text-on-surface">
            <span className="font-semibold text-primary">Local Tip: </span>
            {destination.localNote}
          </div>

          {matching.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <h3 className="font-title text-title-md text-on-surface">
                Journeys Visiting {destination.name}
              </h3>
              <div className="divide-y divide-outline-variant/40 border border-outline-variant/60 rounded-md overflow-hidden">
                {matching.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className="w-full px-gutter-md py-3 bg-surface-lowest hover:bg-surface transition-colors flex items-center justify-between gap-gutter-md text-left"
                  >
                    <div className="min-w-0">
                      <span className="block font-title text-body-md font-semibold text-on-surface truncate">
                        {pkg.title}
                      </span>
                      <span className="block font-label text-label-sm text-on-surface-variant tabular-nums">
                        {pkg.duration} · {pkg.badgeLabel}
                      </span>
                    </div>
                    <span className="font-title text-body-md font-semibold text-primary tabular-nums whitespace-nowrap shrink-0">
                      {formatPrice(pricesById[pkg.id] ?? pkg.defaultPriceBtn, currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-2">
            <button
              type="button"
              onClick={() => onPlanCustom(destination.name)}
              className="px-gutter-md py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
            >
              Plan Custom Visit
            </button>
            <button
              type="button"
              onClick={() => onFilterByDestination(destination.filterKey)}
              className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
            >
              Filter Packages
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

interface ExperienceModalProps {
  experience: Experience | null;
  packages: TourPackage[];
  pricesById: Record<string, number>;
  currency: Currency;
  onSelectPackage: (tour: TourPackage) => void;
  onPlanCustom: (experienceTitle: string) => void;
  onClose: () => void;
}

export function ExperienceModal({
  experience,
  packages,
  pricesById,
  currency,
  onSelectPackage,
  onPlanCustom,
  onClose,
}: ExperienceModalProps) {
  if (!experience) return null;

  const related = packages.filter((pkg) => experience.relatedPackageIds.includes(pkg.id));

  return (
    <ModalShell
      isOpen={Boolean(experience)}
      onClose={onClose}
      title={experience.title}
      subtitle={`Best Season: ${experience.bestSeason}`}
      maxWidthClass="max-w-xl"
    >
      <div className="p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex items-start gap-gutter-md">
          <div
            className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${
              experience.accent === 'primary'
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-secondary-container text-on-secondary-container'
            }`}
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              {experience.icon}
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
            {experience.fullDescription}
          </p>
        </div>

        <div className="font-label text-label-sm text-secondary">
          Recommended regions: {experience.idealRegions.join(' · ')}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md text-on-surface">What to Expect</h3>
          <ul className="flex flex-col gap-2">
            {experience.whatToExpect.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 font-body text-body-md text-on-surface"
              >
                <span
                  className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="font-title text-title-md text-on-surface">Matching Tour Packages</h3>
          <div className="divide-y divide-outline-variant/40 border border-outline-variant/60 rounded-md overflow-hidden">
            {related.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => onSelectPackage(pkg)}
                className="w-full px-gutter-md py-3 bg-surface-lowest hover:bg-surface transition-colors flex items-center justify-between gap-gutter-md text-left"
              >
                <div className="min-w-0">
                  <span className="block font-title text-body-md font-semibold text-on-surface truncate">
                    {pkg.title}
                  </span>
                  <span className="block font-label text-label-sm text-on-surface-variant tabular-nums">
                    {pkg.locationLabel} · {pkg.duration}
                  </span>
                </div>
                <span className="font-title text-body-md font-semibold text-primary tabular-nums whitespace-nowrap shrink-0">
                  {formatPrice(pricesById[pkg.id] ?? pkg.defaultPriceBtn, currency)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onPlanCustom(experience.title)}
            className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
          >
            Add to Custom Trip
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

interface PolicyModalProps {
  activeTab: PolicyTab | null;
  onChangeTab: (tab: PolicyTab) => void;
  onClose: () => void;
}

const POLICY_TABS: PolicyTab[] = ['faq', 'privacy', 'terms', 'cancellation'];

export function PolicyModal({ activeTab, onChangeTab, onClose }: PolicyModalProps) {
  if (!activeTab) return null;
  const content = POLICY_CONTENT[activeTab];

  return (
    <ModalShell
      isOpen={Boolean(activeTab)}
      onClose={onClose}
      title={content.title}
      subtitle={content.updated}
      maxWidthClass="max-w-2xl"
    >
      <div className="p-gutter-lg flex flex-col gap-gutter-lg">
        <div
          className="flex flex-wrap gap-1.5 p-1 rounded-md bg-surface-container"
          role="tablist"
          aria-label="Travel policies and FAQ"
        >
          {POLICY_TABS.map((tab) => {
            const active = tab === activeTab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab)}
                className={`px-3 py-1.5 rounded font-label text-label-sm whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-surface-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {POLICY_CONTENT[tab].label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-gutter-md">
          {content.sections.map((section) => (
            <div
              key={section.heading}
              className="pb-gutter-md border-b border-outline-variant/40 last:border-b-0 last:pb-0"
            >
              <h3 className="font-title text-title-md text-on-surface">{section.heading}</h3>
              <p className="font-body text-body-md text-on-surface-variant leading-relaxed mt-1">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </ModalShell>
  );
}
