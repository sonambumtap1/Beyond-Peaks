import { useState, type FormEvent } from 'react';
import {
  ACCOMMODATION_SUPPLEMENTS_BTN,
  BTN_PER_USD,
  formatPrice,
  generateReference,
} from '../data/travelData';
import { getDefaultPaymentStatus } from '../lib/sheetSchema';
import type {
  AccommodationTier,
  Booking,
  Currency,
  MbobDetails,
  PaymentMethod,
  TourPackage,
  TravelerProfile,
  VisitorTier,
} from '../types/travel';
import { ModalShell } from './ModalShell';

interface BookingModalProps {
  isOpen: boolean;
  packages: TourPackage[];
  pricesById: Record<string, number>;
  mbobDetails: MbobDetails;
  initialPackageId: string;
  initialDate: string;
  initialTravelers: number;
  currency: Currency;
  profile: TravelerProfile | null;
  onSubmitBooking: (booking: Booking) => Promise<boolean> | boolean | void;
  onViewMyTrips: () => void;
  onClose: () => void;
}

const VISITOR_TIERS: VisitorTier[] = [
  'International',
  'Regional (India/BD/MV)',
  'Domestic (Bhutanese)',
];

const ACCOMMODATION_TIERS: AccommodationTier[] = [
  'Standard Boutique',
  'Heritage 4-Star',
  'Luxury Lodge',
];

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  title: string;
  description: string;
  icon: string;
}[] = [
  {
    value: 'mBOB (Bank of Bhutan)',
    title: 'Bank of Bhutan (mBOB)',
    description: 'Direct transfer via mBOB mobile banking app.',
    icon: 'account_balance',
  },
  {
    value: 'Cash',
    title: 'Cash Payment',
    description: 'Pay in cash (Nu.) at our office or on arrival.',
    icon: 'payments',
  },
];

export function BookingModal({
  isOpen,
  packages,
  pricesById,
  mbobDetails,
  initialPackageId,
  initialDate,
  initialTravelers,
  currency,
  profile,
  onSubmitBooking,
  onViewMyTrips,
  onClose,
}: BookingModalProps) {
  const [packageId, setPackageId] = useState(initialPackageId || packages[0]?.id || '');
  const [travelDate, setTravelDate] = useState(initialDate || '2027-04-15');
  const [travelersCount, setTravelersCount] = useState(Math.max(1, initialTravelers || 2));
  const [visitorTier, setVisitorTier] = useState<VisitorTier>('International');
  const [accommodation, setAccommodation] = useState<AccommodationTier>('Standard Boutique');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mBOB (Bank of Bhutan)');
  const [mbobJournalNo, setMbobJournalNo] = useState('');
  const [fullName, setFullName] = useState(profile?.name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [syncedToSheet, setSyncedToSheet] = useState(false);

  if (!isOpen) return null;

  const selectedPackage = packages.find((pkg) => pkg.id === packageId) ?? packages[0];
  const baseUnitBtn = pricesById[selectedPackage.id] ?? selectedPackage.defaultPriceBtn;
  const nights = Math.max(1, selectedPackage.days - 1);
  const supplementPerPerson = ACCOMMODATION_SUPPLEMENTS_BTN[accommodation].perNight * nights;
  const unitPriceBtn = baseUnitBtn + supplementPerPerson;
  const totalPriceBtn = unitPriceBtn * travelersCount;
  const soloSupplementApplies = travelersCount === 1;
  const soloFeeBtn = soloSupplementApplies ? nights * 3400 : 0;
  const grandTotalBtn = totalPriceBtn + soloFeeBtn;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (trimmedPhone.length < 7) {
      setError('Please provide a contact phone or WhatsApp number.');
      return;
    }
    if (!travelDate) {
      setError('Please select a preferred travel start date.');
      return;
    }

    const trimmedJournal = mbobJournalNo.trim();
    if (paymentMethod === 'mBOB (Bank of Bhutan)' && trimmedJournal && !/^[A-Za-z0-9-]{4,40}$/.test(trimmedJournal)) {
      setError('Enter a valid mBOB journal number (4–40 letters, numbers, or hyphens), or leave it blank for now.');
      return;
    }

    setError('');
    const resolvedJournal =
      paymentMethod === 'mBOB (Bank of Bhutan)' && trimmedJournal ? trimmedJournal : undefined;
    const newBooking: Booking = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      reference: generateReference('BP'),
      packageId: selectedPackage.id,
      packageTitle: selectedPackage.title,
      duration: selectedPackage.duration,
      travelDate,
      travelersCount,
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      visitorTier,
      accommodation,
      paymentMethod,
      paymentStatus: getDefaultPaymentStatus({ paymentMethod, mbobJournalNo: resolvedJournal }),
      mbobJournalNo: resolvedJournal,
      specialRequests: specialRequests.trim(),
      unitPriceBtn,
      totalPriceBtn: grandTotalBtn,
      status: 'Pending Confirmation',
      createdAt: new Date().toISOString(),
    };

    setSubmitting(true);
    try {
      const synced = await onSubmitBooking(newBooking);
      setSyncedToSheet(Boolean(synced));
      setConfirmed({ ...newBooking, syncedToSheet: Boolean(synced) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={confirmed ? 'Booking Request Received' : 'Book Your Bhutan Journey'}
      subtitle={
        confirmed
          ? syncedToSheet
            ? 'Your booking request has been saved to Travel Beyond Peaks and recorded in Google Sheets.'
            : 'Your booking request has been saved on this browser. Once Google Sheets Apps Script is connected, new requests sync automatically.'
          : 'Reserve your preferred dates with our Samdrup Jongkhar travel desk. Pay only via Bank of Bhutan (mBOB) or Cash.'
      }
      maxWidthClass="max-w-2xl"
    >
      {confirmed ? (
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="p-gutter-lg rounded-md bg-surface-container flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                task_alt
              </span>
              <span className="font-mono text-body-md font-medium tabular-nums">
                Ref: {confirmed.reference}
              </span>
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">
              {confirmed.packageTitle}
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Thank you, {confirmed.fullName}. Our coordinator in Samdrup Jongkhar will confirm availability and coordinate{' '}
              {confirmed.paymentMethod === 'mBOB (Bank of Bhutan)'
                ? 'your Bank of Bhutan (mBOB) transfer verification.'
                : 'cash payment upon arrival.'}
            </p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md border-y border-outline-variant/50 py-gutter-md">
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Departure Date</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface tabular-nums mt-0.5">
                {confirmed.travelDate} ({confirmed.duration})
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Travelers</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface tabular-nums mt-0.5">
                {confirmed.travelersCount} {confirmed.travelersCount === 1 ? 'Traveler' : 'Travelers'} · {confirmed.visitorTier}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Accommodation Tier</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface mt-0.5">
                {confirmed.accommodation}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Payment Method</dt>
              <dd className="font-title text-body-md font-semibold text-on-surface mt-0.5">
                {confirmed.paymentMethod}
                {confirmed.mbobJournalNo && (
                  <span className="block font-mono text-mono-sm text-secondary font-normal tabular-nums">
                    Journal No.: {confirmed.mbobJournalNo}
                  </span>
                )}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-label text-label-sm text-on-surface-variant">Estimated Sample Total</dt>
              <dd className="font-title text-body-md font-semibold text-primary tabular-nums mt-0.5">
                {formatPrice(confirmed.totalPriceBtn, currency)}{' '}
                <span className="font-label text-label-sm text-on-surface-variant font-normal">
                  (Nu. {confirmed.totalPriceBtn.toLocaleString('en-US')})
                </span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onViewMyTrips}
              className="px-gutter-md py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
            >
              View My Bookings
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
            >
              Back to Homepage
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="p-gutter-lg flex flex-col gap-gutter-lg">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 px-gutter-md py-3 rounded bg-error/10 border border-error/30 text-error font-body text-body-md"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                error
              </span>
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Tour Package</span>
              <select
                value={packageId}
                onChange={(e) => setPackageId(e.target.value)}
                className="bp-select w-full rounded border border-outline-variant bg-surface-lowest pl-3.5 pr-10 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.title} ({pkg.duration} · {formatPrice(pricesById[pkg.id] ?? pkg.defaultPriceBtn, currency)})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Preferred Start Date</span>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                required
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Number of Travelers</span>
              <div className="flex items-center justify-between rounded border border-outline-variant bg-surface-lowest px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setTravelersCount((count) => Math.max(1, count - 1))}
                  aria-label="Decrease travelers"
                  className="w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    remove
                  </span>
                </button>
                <span className="font-title text-body-md font-semibold text-on-surface tabular-nums">
                  {travelersCount} {travelersCount === 1 ? 'Traveler' : 'Travelers'}
                </span>
                <button
                  type="button"
                  onClick={() => setTravelersCount((count) => Math.min(20, count + 1))}
                  aria-label="Increase travelers"
                  className="w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                </button>
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Visitor Category</span>
              <select
                value={visitorTier}
                onChange={(e) => setVisitorTier(e.target.value as VisitorTier)}
                className="bp-select w-full rounded border border-outline-variant bg-surface-lowest pl-3.5 pr-10 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {VISITOR_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Stay Preference</span>
              <select
                value={accommodation}
                onChange={(e) => setAccommodation(e.target.value as AccommodationTier)}
                className="bp-select w-full rounded border border-outline-variant bg-surface-lowest pl-3.5 pr-10 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {ACCOMMODATION_TIERS.map((tier) => {
                  const extra = ACCOMMODATION_SUPPLEMENTS_BTN[tier].perNight;
                  return (
                    <option key={tier} value={tier}>
                      {tier}
                      {extra > 0 ? ` (+${formatPrice(extra, currency)}/night)` : ''}
                    </option>
                  );
                })}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-md border-t border-outline-variant/40">
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Tashi Dorji or Clara Weber"
                required
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Email Address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Phone / WhatsApp</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+975 17 000 000"
                required
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">
                Special Requests or Notes (Optional)
              </span>
              <textarea
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Dietary needs, Guwahati pickup request, photography interests, senior pacing..."
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </label>
          </div>

          {/* Payment method: Bank of Bhutan (mBOB) or Cash only */}
          <fieldset className="pt-gutter-md border-t border-outline-variant/40 flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-sm text-on-surface mb-1">
              Payment Method (mBOB or Cash Only)
            </legend>
            <div
              role="radiogroup"
              aria-label="Payment method"
              className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"
            >
              {PAYMENT_OPTIONS.map((option) => {
                const selected = paymentMethod === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPaymentMethod(option.value)}
                    className={`text-left p-gutter-md rounded-md border flex items-start gap-3 transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      selected
                        ? 'border-primary bg-primary-container/35'
                        : 'border-outline-variant bg-surface-lowest hover:bg-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-title-lg mt-0.5 shrink-0 ${
                        selected ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {option.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-title text-body-md font-semibold text-on-surface">
                        {option.title}
                      </span>
                      <span className="block font-label text-label-sm text-on-surface-variant mt-0.5">
                        {option.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'mBOB (Bank of Bhutan)' ? (
              <div className="rounded-md bg-surface-container p-gutter-md flex flex-col gap-3 mt-1">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-md">
                  <div>
                    <dt className="font-label text-label-sm text-on-surface-variant">Account Name</dt>
                    <dd className="font-title text-body-md font-semibold text-on-surface">
                      {mbobDetails.accountName}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-on-surface-variant">
                      mBOB Account Number
                    </dt>
                    <dd className="font-mono text-body-md font-medium text-primary tabular-nums">
                      {mbobDetails.accountNumber}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-label text-label-sm text-on-surface-variant">Bank &amp; Branch</dt>
                    <dd className="font-body text-body-md text-on-surface">{mbobDetails.branch}</dd>
                  </div>
                </dl>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface">
                    mBOB Journal / Reference Number (Optional)
                  </span>
                  <input
                    type="text"
                    value={mbobJournalNo}
                    onChange={(e) => setMbobJournalNo(e.target.value)}
                    placeholder="Leave blank if paying after confirmation"
                    maxLength={40}
                    className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2 text-body-md font-mono text-on-surface placeholder:font-body placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
            ) : (
              <p className="rounded-md bg-surface-container px-gutter-md py-3 font-body text-body-md text-on-surface-variant mt-1">
                Pay directly in cash (Bhutanese Ngultrum, Nu.) at our Samdrup Jongkhar desk or to your Travel Beyond Peaks guide upon arrival.
              </p>
            )}
          </fieldset>

          {/* Sample estimate breakdown */}
          <div className="rounded-md bg-surface p-gutter-md border border-outline-variant/50 flex flex-col gap-2">
            <div className="flex items-center justify-between text-body-md text-on-surface-variant">
              <span>
                Base package ({formatPrice(baseUnitBtn, currency)} × {travelersCount})
              </span>
              <span className="tabular-nums text-on-surface">
                {formatPrice(baseUnitBtn * travelersCount, currency)}
              </span>
            </div>
            {supplementPerPerson > 0 && (
              <div className="flex items-center justify-between text-body-md text-on-surface-variant">
                <span>
                  {accommodation} ({nights} nights × {travelersCount})
                </span>
                <span className="tabular-nums text-on-surface">
                  {formatPrice(supplementPerPerson * travelersCount, currency)}
                </span>
              </div>
            )}
            {soloSupplementApplies && (
              <div className="flex items-center justify-between text-body-md text-on-surface-variant">
                <span>Single-traveler private vehicle surcharge ({nights} nights)</span>
                <span className="tabular-nums text-on-surface">
                  {formatPrice(soloFeeBtn, currency)}
                </span>
              </div>
            )}
            <div className="pt-2 mt-1 border-t border-outline-variant/50 flex items-baseline justify-between gap-gutter-md">
              <div>
                <span className="font-title text-title-md text-on-surface block">
                  Estimated Sample Total
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">
                  Excludes applicable government SDF · Ref. rate 1 USD ≈ Nu. {BTN_PER_USD}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="font-title text-title-lg text-primary tabular-nums block">
                  {formatPrice(grandTotalBtn, currency)}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                  {currency === 'BTN'
                    ? `≈ $${Math.round(grandTotalBtn / BTN_PER_USD).toLocaleString('en-US')} USD`
                    : `Nu. ${grandTotalBtn.toLocaleString('en-US')}`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-forest-green/90 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
