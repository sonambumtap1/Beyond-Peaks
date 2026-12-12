import { useState, type FormEvent } from 'react';
import { BTN_PER_USD, DEFAULT_MBOB_DETAILS, formatPrice } from '../data/travelData';
import type {
  Booking,
  Currency,
  Inquiry,
  MbobDetails,
  TourPackage,
  TravelerProfile,
} from '../types/travel';
import { ModalShell } from './ModalShell';

interface AccountModalProps {
  isOpen: boolean;
  profile: TravelerProfile | null;
  bookings: Booking[];
  inquiries: Inquiry[];
  savedPackageIds: string[];
  packages: TourPackage[];
  pricesById: Record<string, number>;
  currency: Currency;
  onSaveProfile: (profile: TravelerProfile) => void;
  onSignOut: () => void;
  onCancelBooking: (bookingId: string) => void;
  onRemoveSaved: (packageId: string) => void;
  onViewPackage: (tour: TourPackage) => void;
  onOpenAdminPricing: () => void;
  onClose: () => void;
}

type AccountTab = 'trips' | 'saved' | 'inquiries' | 'profile';

export function AccountModal({
  isOpen,
  profile,
  bookings,
  inquiries,
  savedPackageIds,
  packages,
  pricesById,
  currency,
  onSaveProfile,
  onSignOut,
  onCancelBooking,
  onRemoveSaved,
  onViewPackage,
  onOpenAdminPricing,
  onClose,
}: AccountModalProps) {
  const hasActivity = bookings.length > 0 || savedPackageIds.length > 0 || inquiries.length > 0;
  const [activeTab, setActiveTab] = useState<AccountTab>(
    profile || hasActivity ? 'trips' : 'profile',
  );
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState(profile?.name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [country, setCountry] = useState(profile?.country ?? 'Bhutan');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const savedPackages = packages.filter((pkg) => savedPackageIds.includes(pkg.id));

  const handleProfileSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    const resolvedName =
      authMode === 'login' && !name.trim()
        ? trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ')
        : name.trim();
    if (resolvedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    setError('');
    onSaveProfile({
      name: resolvedName,
      email: trimmedEmail,
      country: country.trim() || 'International',
      phone: phone.trim(),
      joinedAt: profile?.joinedAt ?? new Date().toISOString(),
    });
    setActiveTab('trips');
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={profile ? `Welcome, ${profile.name}` : 'Traveler Account & Trips'}
      subtitle="Manage your saved tours, booking requests, and traveler details stored on this browser."
      maxWidthClass="max-w-2xl"
    >
      <div className="p-gutter-lg flex flex-col gap-gutter-lg">
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-outline-variant/50"
          role="tablist"
          aria-label="Traveler portal sections"
        >
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'trips', label: `Bookings (${bookings.length})` },
                { id: 'saved', label: `Saved (${savedPackages.length})` },
                { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
                { id: 'profile', label: profile ? 'Profile' : 'Login / Register' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 rounded font-label text-label-sm whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onOpenAdminPricing}
            className="inline-flex items-center gap-1 font-label text-label-sm text-secondary hover:text-primary transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>Admin Panel</span>
          </button>
        </div>

        {activeTab === 'trips' && (
          <div className="flex flex-col gap-gutter-md">
            {bookings.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-2">
                <span
                  className="material-symbols-outlined text-headline-lg text-outline"
                  aria-hidden="true"
                >
                  luggage
                </span>
                <p className="font-title text-title-md text-on-surface">No booking requests yet</p>
                <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                  Select any featured tour package on the homepage to calculate sample pricing and submit a booking request.
                </p>
              </div>
            ) : (
              bookings.map((booking) => (
                <article
                  key={booking.id}
                  className="p-gutter-md rounded-md bg-surface border border-outline-variant/60 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-mono-sm text-secondary tabular-nums">
                        {booking.reference}
                      </span>
                      <h3 className="font-headline text-title-lg text-on-surface leading-snug">
                        {booking.packageTitle}
                      </h3>
                    </div>
                    <span
                      className={`font-label text-label-sm px-2.5 py-1 rounded ${
                        booking.status === 'Cancelled'
                          ? 'bg-surface-container-high text-on-surface-variant'
                          : booking.status === 'Confirmed'
                            ? 'bg-primary-container text-on-primary-container'
                            : booking.status === 'Completed'
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-tertiary-container text-on-tertiary-container'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-body-md text-on-surface-variant tabular-nums">
                    <span>Date: {booking.travelDate}</span>
                    <span>·</span>
                    <span>
                      {booking.travelersCount}{' '}
                      {booking.travelersCount === 1 ? 'Traveler' : 'Travelers'}
                    </span>
                    <span>·</span>
                    <span>{booking.accommodation}</span>
                    <span>·</span>
                    <span>
                      {booking.paymentMethod ?? 'Cash'}
                      {booking.mbobJournalNo ? ` (Jrnl: ${booking.mbobJournalNo})` : ''}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/40">
                    <span className="font-title text-title-md text-primary tabular-nums">
                      {formatPrice(booking.totalPriceBtn, currency)}
                    </span>
                    {booking.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => onCancelBooking(booking.id)}
                        className="font-label text-label-sm text-error hover:underline"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="flex flex-col gap-3">
            {savedPackages.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-2">
                <span
                  className="material-symbols-outlined text-headline-lg text-outline"
                  aria-hidden="true"
                >
                  bookmark_border
                </span>
                <p className="font-title text-title-md text-on-surface">No saved packages</p>
                <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                  Open View Details on any tour and click Save to keep a shortlist here.
                </p>
              </div>
            ) : (
              savedPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="p-gutter-md rounded-md bg-surface border border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md"
                >
                  <div>
                    <h3 className="font-headline text-title-lg text-on-surface">{pkg.title}</h3>
                    <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      {pkg.locationLabel} · {pkg.duration} ·{' '}
                      {formatPrice(pricesById[pkg.id] ?? pkg.defaultPriceBtn, currency)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(pkg.id)}
                      className="px-3 py-1.5 rounded border border-outline-variant text-on-surface-variant font-label text-label-sm hover:bg-surface-container"
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewPackage(pkg)}
                      className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'inquiries' && (
          <div className="flex flex-col gap-3">
            {inquiries.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-2">
                <span
                  className="material-symbols-outlined text-headline-lg text-outline"
                  aria-hidden="true"
                >
                  mail
                </span>
                <p className="font-title text-title-md text-on-surface">No custom inquiries yet</p>
                <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                  Use Plan Your Journey in the hero banner to request a bespoke eastern or western Bhutan route.
                </p>
              </div>
            ) : (
              inquiries.map((inq) => (
                <article
                  key={inq.id}
                  className="p-gutter-md rounded-md bg-surface border border-outline-variant/60 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-secondary tabular-nums">
                      {inq.reference}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      Target: {inq.preferredDate}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">
                    {inq.destinations.join(', ')}
                  </h3>
                  <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {inq.durationDays} · {inq.travelersCount}{' '}
                    {inq.travelersCount === 1 ? 'Traveler' : 'Travelers'}
                    {inq.experiences.length > 0 ? ` · ${inq.experiences.slice(0, 2).join(', ')}` : ''}
                  </p>
                  {inq.notes && (
                    <p className="font-body text-body-md text-on-surface-variant pt-1">
                      {inq.notes}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="flex flex-col gap-gutter-md">
            {!profile && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setError('');
                  }}
                  className={`px-3 py-1.5 rounded font-label text-label-sm border transition-colors ${
                    authMode === 'register'
                      ? 'border-primary bg-primary-container/50 text-on-primary-container'
                      : 'border-outline-variant text-on-surface-variant'
                  }`}
                >
                  Create Traveler Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setError('');
                  }}
                  className={`px-3 py-1.5 rounded font-label text-label-sm border transition-colors ${
                    authMode === 'login'
                      ? 'border-primary bg-primary-container/50 text-on-primary-container'
                      : 'border-outline-variant text-on-surface-variant'
                  }`}
                >
                  Quick Sign In
                </button>
              </div>
            )}

            <p className="font-body text-body-md text-on-surface-variant">
              Save your contact details locally so booking and custom itinerary forms pre-fill automatically on this device. No password is required or sent externally.
            </p>

            {error && (
              <div
                role="alert"
                className="px-gutter-md py-2.5 rounded bg-error/10 border border-error/30 text-error font-body text-body-md"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleProfileSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {(authMode === 'register' || profile) && (
                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface">Full Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sonam Wangchuk"
                    className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              )}

              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface">Email Address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              {(authMode === 'register' || profile) && (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface">Country / Region</span>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface">Phone / WhatsApp</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+975 ..."
                      className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </label>
                </>
              )}

              <div className="sm:col-span-2 flex items-center justify-between gap-gutter-sm pt-2">
                {profile ? (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="font-label text-label-sm text-error hover:underline"
                  >
                    Sign Out Profile
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
                >
                  {profile ? 'Update Profile' : authMode === 'login' ? 'Continue' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

interface AdminPricingModalProps {
  isOpen: boolean;
  packages: TourPackage[];
  pricesById: Record<string, number>;
  mbobDetails: MbobDetails;
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  onSavePrices: (nextPrices: Record<string, number>, nextMbob: MbobDetails) => void;
  onResetPrices: () => void;
  onClose: () => void;
}

export function AdminPricingModal({
  isOpen,
  packages,
  pricesById,
  mbobDetails,
  currency,
  onCurrencyChange,
  onSavePrices,
  onResetPrices,
  onClose,
}: AdminPricingModalProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      packages.map((pkg) => [pkg.id, String(pricesById[pkg.id] ?? pkg.defaultPriceBtn)]),
    ),
  );
  const [accountName, setAccountName] = useState(mbobDetails.accountName);
  const [accountNumber, setAccountNumber] = useState(mbobDetails.accountNumber);
  const [branch, setBranch] = useState(mbobDetails.branch);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const parsed: Record<string, number> = {};
    for (const pkg of packages) {
      const value = Number(drafts[pkg.id]);
      if (!Number.isFinite(value) || value < 1000 || value > 5000000) {
        setError(`Enter a valid sample price between Nu. 1,000 and Nu. 5,000,000 for ${pkg.title}.`);
        return;
      }
      parsed[pkg.id] = Math.round(value);
    }
    if (!accountName.trim() || !accountNumber.trim() || !branch.trim()) {
      setError('Please fill in the Bank of Bhutan (mBOB) account name, number, and branch.');
      return;
    }
    setError('');
    onSavePrices(parsed, {
      accountName: accountName.trim(),
      accountNumber: accountNumber.trim(),
      branch: branch.trim(),
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Sample Package Pricing Editor"
      subtitle="Update displayed per-person sample prices in Bhutanese Ngultrum (Nu.). Changes persist locally in your browser."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSave} className="p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-md rounded-md bg-surface-container px-gutter-md py-3">
          <div>
            <span className="font-title text-body-md font-semibold text-on-surface block">
              Display Currency
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              Reference conversion: 1 USD ≈ Nu. {BTN_PER_USD}
            </span>
          </div>
          <div className="inline-flex rounded border border-outline-variant bg-surface-lowest p-0.5">
            {(['BTN', 'USD'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => onCurrencyChange(unit)}
                className={`px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors ${
                  currency === unit
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {unit === 'BTN' ? 'BTN (Nu.)' : 'USD ($)'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="px-gutter-md py-2.5 rounded bg-error/10 border border-error/30 text-error font-body text-body-md"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col divide-y divide-outline-variant/40 border border-outline-variant/60 rounded-md overflow-hidden">
          {packages.map((pkg) => {
            const numeric = Number(drafts[pkg.id]);
            const usdApprox =
              Number.isFinite(numeric) && numeric > 0
                ? `≈ $${Math.round(numeric / BTN_PER_USD).toLocaleString('en-US')}`
                : '—';
            return (
              <label
                key={pkg.id}
                className="px-gutter-md py-3 bg-surface-lowest flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="block font-title text-body-md font-semibold text-on-surface truncate">
                    {pkg.title}
                  </span>
                  <span className="block font-label text-label-sm text-on-surface-variant tabular-nums">
                    {pkg.duration} · Default: Nu. {pkg.defaultPriceBtn.toLocaleString('en-US')}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-label text-label-sm text-on-surface-variant">Nu.</span>
                  <input
                    type="number"
                    min={1000}
                    max={5000000}
                    step={100}
                    value={drafts[pkg.id] ?? ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [pkg.id]: e.target.value,
                      }))
                    }
                    className="w-32 rounded border border-outline-variant bg-surface px-3 py-1.5 text-body-md text-on-surface tabular-nums text-right focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <span className="font-mono text-mono-sm text-secondary tabular-nums w-16 text-right">
                    {usdApprox}
                  </span>
                </div>
              </label>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 pt-gutter-sm border-t border-outline-variant/40">
          <div>
            <h3 className="font-title text-title-md text-on-surface">
              Bank of Bhutan (mBOB) Details
            </h3>
            <p className="font-label text-label-sm text-on-surface-variant">
              Shown to travelers who choose mBOB at booking. Cash is also accepted.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Account Name</span>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Account Number</span>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-md font-mono text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Bank &amp; Branch</span>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              onResetPrices();
              setDrafts(
                Object.fromEntries(packages.map((pkg) => [pkg.id, String(pkg.defaultPriceBtn)])),
              );
              setAccountName(DEFAULT_MBOB_DETAILS.accountName);
              setAccountNumber(DEFAULT_MBOB_DETAILS.accountNumber);
              setBranch(DEFAULT_MBOB_DETAILS.branch);
              setError('');
            }}
            className="font-label text-label-sm text-secondary hover:text-primary hover:underline"
          >
            Reset to Defaults
          </button>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
            >
              Save Sample Prices
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}
