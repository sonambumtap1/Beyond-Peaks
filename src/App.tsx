import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { BookingModal } from './components/BookingModal';
import { BrandLogo } from './components/BrandLogo';
import { DestinationModal, ExperienceModal, PolicyModal } from './components/ExploreModals';
import { InquiryModal } from './components/InquiryModal';
import { Navbar } from './components/Navbar';
import { PackageDetailModal } from './components/PackageDetailModal';
import { AccountModal } from './components/PortalModals';
import { SafeImage } from './components/SafeImage';
import {
  DEFAULT_MBOB_DETAILS,
  DESTINATION_FILTER_OPTIONS,
  DESTINATIONS,
  EXPERIENCES,
  formatPrice,
  getTravelersCount,
  HERO_IMAGE,
  TESTIMONIALS,
  TOUR_PACKAGES,
  TOUR_TYPE_OPTIONS,
  TRAVELERS_OPTIONS,
  WHY_REASONS,
} from './data/travelData';
import {
  fetchPublicConfigFromScript,
  submitBookingViaScript,
  submitInquiryViaScript,
} from './lib/appsScriptClient';
import { googleSignIn, googleSignOut, initAuth } from './lib/googleAuth';
import {
  DEFAULT_APPS_SCRIPT_URL,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_GOOGLE_SHEET_ID,
  extractSpreadsheetId,
  isValidAppsScriptUrl,
} from './lib/sheetSchema';
import type {
  AgencySettings,
  BadgeTone,
  Booking,
  Currency,
  Destination,
  Experience,
  Inquiry,
  MbobDetails,
  PolicyTab,
  SearchFilters,
  SheetConnectionConfig,
  TourPackage,
  TravelerProfile,
  TravelersOption,
} from './types/travel';

const STORAGE_KEYS = {
  prices: 'beyond-peaks:prices-btn',
  hiddenPackages: 'beyond-peaks:hidden-packages',
  mbob: 'beyond-peaks:mbob-details',
  contact: 'beyond-peaks:contact-details',
  currency: 'beyond-peaks:currency',
  bookings: 'beyond-peaks:bookings',
  inquiries: 'beyond-peaks:inquiries',
  saved: 'beyond-peaks:saved-packages',
  profile: 'beyond-peaks:profile',
  sheetConfig: 'beyond-peaks:sheet-config',
} as const;

const ENV_SHEET_ID =
  extractSpreadsheetId(import.meta.env.VITE_GOOGLE_SHEET_ID ?? '') || DEFAULT_GOOGLE_SHEET_ID;
const ENV_SCRIPT_URL = isValidAppsScriptUrl(import.meta.env.VITE_GOOGLE_SCRIPT_URL ?? '')
  ? (import.meta.env.VITE_GOOGLE_SCRIPT_URL ?? '').trim()
  : DEFAULT_APPS_SCRIPT_URL;

const BADGE_TONE_CLASSES: Record<BadgeTone, string> = {
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  primary: 'bg-primary-container text-on-primary-container',
};

const ICON_TONE_CLASSES: Record<BadgeTone, string> = {
  primary: 'bg-primary-container text-on-primary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getDefaultPrices(): Record<string, number> {
  return Object.fromEntries(TOUR_PACKAGES.map((pkg) => [pkg.id, pkg.defaultPriceBtn]));
}

export default function App() {
  const [formFilters, setFormFilters] = useState<SearchFilters>({
    destination: 'all',
    travelDate: '2027-04-15',
    travelers: '2 Travelers',
    tourType: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState<{ destination: string; tourType: string }>({
    destination: 'all',
    tourType: 'all',
  });

  const [pricesById, setPricesById] = useState<Record<string, number>>(() => ({
    ...getDefaultPrices(),
    ...readStorage<Record<string, number>>(STORAGE_KEYS.prices, {}),
  }));
  const [hiddenPackageIds, setHiddenPackageIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.hiddenPackages, []),
  );
  const [mbobDetails, setMbobDetails] = useState<MbobDetails>(() => ({
    ...DEFAULT_MBOB_DETAILS,
    ...readStorage<Partial<MbobDetails>>(STORAGE_KEYS.mbob, {}),
  }));
  const [contactDetails, setContactDetails] = useState<{ email: string; phone: string }>(() => ({
    email: DEFAULT_CONTACT_EMAIL,
    phone: DEFAULT_CONTACT_PHONE,
    ...readStorage<Partial<{ email: string; phone: string }>>(STORAGE_KEYS.contact, {}),
  }));
  const [currency, setCurrency] = useState<Currency>(() =>
    readStorage<Currency>(STORAGE_KEYS.currency, 'BTN') === 'USD' ? 'USD' : 'BTN',
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStorage<Booking[]>(STORAGE_KEYS.bookings, []),
  );
  const [inquiries, setInquiries] = useState<Inquiry[]>(() =>
    readStorage<Inquiry[]>(STORAGE_KEYS.inquiries, []),
  );
  const [savedPackageIds, setSavedPackageIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.saved, []),
  );
  const [profile, setProfile] = useState<TravelerProfile | null>(() =>
    readStorage<TravelerProfile | null>(STORAGE_KEYS.profile, null),
  );
  const [sheetConfig, setSheetConfig] = useState<SheetConnectionConfig>(() => {
    const saved = readStorage<Partial<SheetConnectionConfig>>(STORAGE_KEYS.sheetConfig, {});
    return {
      spreadsheetId: extractSpreadsheetId(saved.spreadsheetId ?? '') || ENV_SHEET_ID,
      spreadsheetTitle: saved.spreadsheetTitle ?? '',
      scriptUrl: isValidAppsScriptUrl(saved.scriptUrl ?? '')
        ? (saved.scriptUrl ?? '').trim()
        : ENV_SCRIPT_URL,
      lastSyncedAt: saved.lastSyncedAt ?? null,
    };
  });

  // In-memory-only credentials (never written to localStorage or sessionStorage)
  const [googleUserEmail, setGoogleUserEmail] = useState<string | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [scriptAdminSecret, setScriptAdminSecret] = useState<string | null>(null);

  // Active modals
  const [detailTour, setDetailTour] = useState<TourPackage | null>(null);
  const [bookingContext, setBookingContext] = useState<{ open: boolean; packageId: string }>({
    open: false,
    packageId: TOUR_PACKAGES[0].id,
  });
  const [inquiryContext, setInquiryContext] = useState<{
    open: boolean;
    destination?: string;
    experience?: string;
  }>({ open: false });
  const [activeDestination, setActiveDestination] = useState<Destination | null>(null);
  const [activeExperience, setActiveExperience] = useState<Experience | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyTab | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const [activeSection, setActiveSection] = useState('top');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const agencySettings: AgencySettings = useMemo(
    () => ({
      mbob: mbobDetails,
      currency,
      contactEmail: contactDetails.email,
      contactPhone: contactDetails.phone,
    }),
    [mbobDetails, currency, contactDetails],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.prices, JSON.stringify(pricesById));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [pricesById]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.mbob, JSON.stringify(mbobDetails));
    } catch {
      // Ignore storage quota errors
    }
  }, [mbobDetails]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency));
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedPackageIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPackageIds]);

  useEffect(() => {
    try {
      if (profile) {
        window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.profile);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.hiddenPackages, JSON.stringify(hiddenPackageIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [hiddenPackageIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.contact, JSON.stringify(contactDetails));
    } catch {
      // Ignore storage quota errors
    }
  }, [contactDetails]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.sheetConfig, JSON.stringify(sheetConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, [sheetConfig]);

  useEffect(() => {
    return initAuth(
      (user, token) => {
        setGoogleUserEmail(user.email);
        setGoogleAccessToken(token);
      },
      (user) => {
        setGoogleUserEmail(user?.email ?? null);
        setGoogleAccessToken(null);
      },
    );
  }, []);

  useEffect(() => {
    if (!isValidAppsScriptUrl(sheetConfig.scriptUrl)) return;
    let cancelled = false;
    void fetchPublicConfigFromScript(
      sheetConfig.scriptUrl,
      TOUR_PACKAGES,
      getDefaultPrices(),
      [],
      {
        mbob: DEFAULT_MBOB_DETAILS,
        currency: 'BTN',
        contactEmail: DEFAULT_CONTACT_EMAIL,
        contactPhone: DEFAULT_CONTACT_PHONE,
      },
    )
      .then((remote) => {
        if (cancelled) return;
        setPricesById(remote.pricesById);
        setHiddenPackageIds(remote.hiddenPackageIds);
        setMbobDetails(remote.settings.mbob);
        setCurrency(remote.settings.currency);
        setContactDetails({
          email: remote.settings.contactEmail,
          phone: remote.settings.contactPhone,
        });
        if (remote.title) {
          setSheetConfig((prev) =>
            prev.spreadsheetTitle === remote.title ? prev : { ...prev, spreadsheetTitle: remote.title },
          );
        }
      })
      .catch(() => {
        // Keep local defaults silently if the Apps Script endpoint is offline
      });
    return () => {
      cancelled = true;
    };
  }, [sheetConfig.scriptUrl]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const sectionIds = ['top', 'packages', 'destinations', 'why-beyond-peaks', 'experiences', 'contact'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'top';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        current = 'contact';
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const visiblePackages = useMemo(
    () => TOUR_PACKAGES.filter((pkg) => !hiddenPackageIds.includes(pkg.id)),
    [hiddenPackageIds],
  );

  const filteredPackages = useMemo(() => {
    return visiblePackages.filter((pkg) => {
      const matchesDestination =
        appliedFilters.destination === 'all' ||
        pkg.destinations.includes(appliedFilters.destination);
      const matchesType =
        appliedFilters.tourType === 'all' || pkg.category === appliedFilters.tourType;
      return matchesDestination && matchesType;
    });
  }, [visiblePackages, appliedFilters]);

  const hasActiveFilters =
    appliedFilters.destination !== 'all' || appliedFilters.tourType !== 'all';

  const tripActivityCount =
    bookings.filter((b) => b.status !== 'Cancelled').length +
    savedPackageIds.length +
    inquiries.length;

  const scrollToPackages = () => {
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setAppliedFilters({
      destination: formFilters.destination,
      tourType: formFilters.tourType,
    });
    scrollToPackages();
  };

  const handleClearFilters = () => {
    setFormFilters((prev) => ({ ...prev, destination: 'all', tourType: 'all' }));
    setAppliedFilters({ destination: 'all', tourType: 'all' });
  };

  const handleFilterFromDestination = (filterKey: string) => {
    setFormFilters((prev) => ({ ...prev, destination: filterKey, tourType: 'all' }));
    setAppliedFilters({ destination: filterKey, tourType: 'all' });
    setActiveDestination(null);
    scrollToPackages();
  };

  const handleToggleSave = (packageId: string) => {
    setSavedPackageIds((prev) => {
      const exists = prev.includes(packageId);
      setToastMessage(exists ? 'Removed package from saved list.' : 'Package saved to My Trips.');
      return exists ? prev.filter((id) => id !== packageId) : [packageId, ...prev];
    });
  };

  const openBookingFor = (packageId?: string) => {
    setDetailTour(null);
    setBookingContext({
      open: true,
      packageId: packageId ?? TOUR_PACKAGES[0].id,
    });
  };

  const openInquiry = (options?: { destination?: string; experience?: string }) => {
    setDetailTour(null);
    setActiveDestination(null);
    setActiveExperience(null);
    setInquiryContext({
      open: true,
      destination: options?.destination,
      experience: options?.experience,
    });
  };

  const handleGoogleAdminSignIn = async () => {
    const result = await googleSignIn();
    setGoogleUserEmail(result.user.email);
    setGoogleAccessToken(result.accessToken);
  };

  const handleGoogleAdminSignOut = async () => {
    await googleSignOut();
    setGoogleUserEmail(null);
    setGoogleAccessToken(null);
  };

  const handleCreateBooking = async (booking: Booking): Promise<boolean> => {
    let synced = false;
    if (isValidAppsScriptUrl(sheetConfig.scriptUrl)) {
      try {
        await submitBookingViaScript(sheetConfig.scriptUrl, booking);
        synced = true;
        setSheetConfig((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
      } catch {
        synced = false;
      }
    }
    setBookings((prev) => [{ ...booking, syncedToSheet: synced }, ...prev]);
    return synced;
  };

  const handleCreateInquiry = async (inquiry: Inquiry): Promise<boolean> => {
    let synced = false;
    if (isValidAppsScriptUrl(sheetConfig.scriptUrl)) {
      try {
        await submitInquiryViaScript(sheetConfig.scriptUrl, inquiry);
        synced = true;
        setSheetConfig((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
      } catch {
        synced = false;
      }
    }
    setInquiries((prev) => [{ ...inquiry, syncedToSheet: synced }, ...prev]);
    return synced;
  };

  const footerPackages = (visiblePackages.length > 0 ? visiblePackages : TOUR_PACKAGES).slice(0, 5);
  const selectedTravelersCount = getTravelersCount(formFilters.travelers);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      {/* A. Sticky Navigation Bar */}
      <Navbar
        activeSection={activeSection}
        profile={profile}
        tripActivityCount={tripActivityCount}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenBooking={() => openBookingFor()}
      />

      <main id="top" className="flex-1">
        {/* B. Hero Section + Tour Search Widget */}
        <section className="relative bg-primary overflow-hidden">
          <div className="relative min-h-[560px] flex items-center">
            <SafeImage
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fallbackLabel="Kingdom of Bhutan"
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-charcoal/55" />

            <div className="relative z-10 max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-section">
              <div className="max-w-2xl flex flex-col gap-gutter-md">
                <span className="self-start inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    explore
                  </span>
                  <span>Discover Bhutan. Experience Beyond.</span>
                </span>

                <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-white text-balance">
                  Discover Bhutan Beyond the Ordinary
                </h1>

                <p className="font-body text-body-lg text-white/90 text-pretty max-w-prose">
                  Explore the breathtaking landscapes, rich culture, and unforgettable experiences
                  of the Kingdom of Bhutan with Travel Beyond Peaks.
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                  <a
                    href="#packages"
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-forest-green/90 transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-gold"
                  >
                    <span>Explore Tour Packages</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openInquiry()}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded border border-white/70 bg-surface-lowest/95 text-on-surface font-label text-label-lg hover:bg-surface-lowest transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-gold"
                  >
                    <span>Plan Your Journey</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tour Search & Booking Widget */}
          <div className="relative z-20 bg-surface pt-gutter-md pb-gutter-xl border-b border-outline-variant/40">
            <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
              <form
                onSubmit={handleSearchSubmit}
                aria-label="Search Bhutan tour packages"
                className="bg-surface-lowest rounded-lg border border-outline-variant/60 shadow-md p-gutter-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-end"
              >
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface">Destination</span>
                  <div className="relative flex items-center">
                    <span
                      className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-lg pointer-events-none"
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                    <select
                      value={formFilters.destination}
                      onChange={(e) =>
                        setFormFilters((prev) => ({ ...prev, destination: e.target.value }))
                      }
                      className="bp-select w-full rounded border border-outline-variant bg-surface-lowest pl-10 pr-9 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {DESTINATION_FILTER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface">Travel Date</span>
                  <div className="relative flex items-center">
                    <span
                      className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-lg pointer-events-none"
                      aria-hidden="true"
                    >
                      calendar_today
                    </span>
                    <input
                      type="date"
                      value={formFilters.travelDate}
                      onChange={(e) =>
                        setFormFilters((prev) => ({ ...prev, travelDate: e.target.value }))
                      }
                      className="w-full rounded border border-outline-variant bg-surface-lowest pl-10 pr-3 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface">
                    Number of Travelers
                  </span>
                  <div className="relative flex items-center">
                    <span
                      className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-lg pointer-events-none"
                      aria-hidden="true"
                    >
                      group
                    </span>
                    <select
                      value={formFilters.travelers}
                      onChange={(e) =>
                        setFormFilters((prev) => ({
                          ...prev,
                          travelers: e.target.value as TravelersOption,
                        }))
                      }
                      className="bp-select w-full rounded border border-outline-variant bg-surface-lowest pl-10 pr-9 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {TRAVELERS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.value}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface">Tour Type</span>
                  <div className="relative flex items-center">
                    <span
                      className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-lg pointer-events-none"
                      aria-hidden="true"
                    >
                      hiking
                    </span>
                    <select
                      value={formFilters.tourType}
                      onChange={(e) =>
                        setFormFilters((prev) => ({ ...prev, tourType: e.target.value }))
                      }
                      className="bp-select w-full rounded border border-outline-variant bg-surface-lowest pl-10 pr-9 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {TOUR_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <button
                  type="submit"
                  className="w-full h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-forest-green/90 transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    search
                  </span>
                  <span>Search Tours</span>
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* C. Featured Tour Packages */}
        <section id="packages" className="py-section bg-surface">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                  Featured Tour Packages
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                  Curated journeys starting from Samdrup Jongkhar across eastern and western Bhutan.
                  Sample prices are displayed in Bhutanese Ngultrum (Nu.) and can be updated by the
                  administrator.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdminPanelOpen(true)}
                className="self-start md:self-auto font-label text-label-sm text-secondary hover:text-primary inline-flex items-center gap-gutter-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Sample Pricing · Admin Panel</span>
              </button>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-md py-3 rounded-md bg-surface-container border border-outline-variant/50">
                <p className="font-body text-body-md text-on-surface tabular-nums">
                  Showing <span className="font-semibold">{filteredPackages.length}</span>{' '}
                  {filteredPackages.length === 1 ? 'package' : 'packages'}
                  {appliedFilters.destination !== 'all' && ` in ${appliedFilters.destination}`}
                  {appliedFilters.tourType !== 'all' && ` · ${appliedFilters.tourType}`}
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="font-label text-label-sm text-primary hover:underline whitespace-nowrap"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {filteredPackages.length === 0 ? (
              <div className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-headline-lg text-secondary"
                  aria-hidden="true"
                >
                  travel_explore
                </span>
                <div className="max-w-md flex flex-col gap-1">
                  <h3 className="font-headline text-title-lg text-on-surface">
                    No preset packages match this exact filter
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Reset the search filters to explore all six featured routes, or let our Samdrup
                    Jongkhar desk craft a custom itinerary for your dates.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="px-gutter-md py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
                  >
                    Show All Packages
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openInquiry({
                        destination:
                          appliedFilters.destination !== 'all'
                            ? appliedFilters.destination
                            : undefined,
                      })
                    }
                    className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
                  >
                    Request Custom Itinerary
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                {filteredPackages.map((pkg) => {
                  const currentPrice = pricesById[pkg.id] ?? pkg.defaultPriceBtn;
                  return (
                    <article
                      key={pkg.id}
                      className="group h-full flex flex-col justify-between rounded-md bg-surface-lowest border border-outline-variant/60 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-surface-enter"
                    >
                      <div>
                        <div className="relative h-52 overflow-hidden bg-charcoal/10">
                          <SafeImage
                            src={pkg.image}
                            alt={pkg.imageAlt}
                            fallbackLabel={pkg.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-surface-enter ease-surface-enter"
                          />
                          <span
                            className={`absolute top-3 left-3 px-3 py-1 rounded-full font-label text-label-sm ${BADGE_TONE_CLASSES[pkg.badgeTone]}`}
                          >
                            {pkg.badgeLabel}
                          </span>
                        </div>
                        <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                          <div className="flex items-center justify-between gap-gutter-sm text-on-surface-variant">
                            <span className="font-label text-label-sm text-secondary">
                              {pkg.locationLabel}
                            </span>
                            <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
                              {pkg.duration}
                            </span>
                          </div>
                          <h3 className="font-headline text-title-lg text-on-surface">
                            {pkg.title}
                          </h3>
                          <p className="font-body text-body-md text-on-surface-variant text-pretty">
                            {pkg.summary}
                          </p>
                        </div>
                      </div>
                      <footer className="px-gutter-lg pb-gutter-lg pt-gutter-md border-t border-outline-variant/40 flex items-center justify-between gap-gutter-sm">
                        <div className="min-w-0">
                          <span className="font-title text-title-md text-primary tabular-nums whitespace-nowrap block">
                            {formatPrice(currentPrice, currency)}
                          </span>
                          <span className="block font-label text-label-sm text-on-surface-variant tabular-nums">
                            Sample Price · Per Person
                          </span>
                        </div>
                        <div className="flex items-center gap-gutter-sm shrink-0">
                          <button
                            type="button"
                            onClick={() => setDetailTour(pkg)}
                            className="px-3 py-2 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => openBookingFor(pkg.id)}
                            className="px-3 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          >
                            Book Now
                          </button>
                        </div>
                      </footer>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* D. Popular Destinations (8 Destinations) */}
        <section
          id="destinations"
          className="py-section bg-surface-lowest border-y border-outline-variant/40"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                Popular Destinations
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                From our home base in Samdrup Jongkhar to the sacred valleys of central and western
                Bhutan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {DESTINATIONS.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setActiveDestination(dest)}
                  className="text-left group h-full flex flex-col rounded-md bg-surface border border-outline-variant/60 overflow-hidden hover:shadow-md transition-shadow duration-surface-enter focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="w-full h-40 overflow-hidden bg-charcoal/10 shrink-0">
                    <SafeImage
                      src={dest.image}
                      alt={dest.imageAlt}
                      fallbackLabel={dest.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-surface-enter ease-surface-enter"
                    />
                  </div>
                  <div className="p-gutter-md flex-1 flex flex-col justify-between gap-gutter-xs w-full">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface group-hover:text-primary transition-colors">
                        {dest.name}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant mt-1">
                        {dest.tagline}
                      </p>
                    </div>
                    <span className="font-label text-label-sm text-secondary inline-flex items-center gap-1 pt-2">
                      Explore Destination{' '}
                      <span
                        className="material-symbols-outlined text-body-md transition-transform duration-state-change group-hover:translate-x-0.5"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* E. Why Travel With Travel Beyond Peaks? */}
        <section id="why-beyond-peaks" className="py-section bg-surface">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                Why Choose Travel Beyond Peaks?
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                Rooted in Samdrup Jongkhar, we craft journeys built on local knowledge, personal
                care, and genuine Bhutanese hospitality.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {WHY_REASONS.map((reason) => (
                <article
                  key={reason.id}
                  className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-surface-lowest border border-outline-variant/60 shadow-sm"
                >
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${ICON_TONE_CLASSES[reason.tone]}`}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      {reason.icon}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">{reason.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {reason.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* F. Travel Experiences */}
        <section
          id="experiences"
          className="py-section bg-surface-container border-y border-outline-variant/40"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                Travel Experiences
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                Choose the rhythm that speaks to you—from quiet monastery mornings to high-altitude
                Himalayan trails.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter-md">
              {EXPERIENCES.map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => setActiveExperience(exp)}
                  className="text-left group p-gutter-lg rounded-md bg-surface-lowest border border-outline-variant/60 hover:border-primary/40 hover:shadow-sm transition-all duration-state-change flex flex-col items-start gap-gutter-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span
                    className={`material-symbols-outlined text-headline-md ${
                      exp.accent === 'primary' ? 'text-primary' : 'text-secondary'
                    }`}
                    aria-hidden="true"
                  >
                    {exp.icon}
                  </span>
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-primary transition-colors">
                    {exp.title}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {exp.shortDescription}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* G. Customer Testimonials (Sample Demo Reviews) */}
        <section className="py-section bg-surface">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                  Traveler Stories
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                  Reflections from guests who explored Bhutan with Travel Beyond Peaks.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm self-start md:self-auto whitespace-nowrap">
                Sample Demo Reviews
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {TESTIMONIALS.map((story) => (
                <article
                  key={story.id}
                  className="h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-md bg-surface-lowest border border-outline-variant/60 shadow-sm"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div
                      className="flex items-center gap-1 text-tertiary"
                      aria-label={`${story.rating} out of 5 stars`}
                    >
                      {Array.from({ length: story.rating }).map((_, index) => (
                        <span
                          key={index}
                          className="material-symbols-outlined material-symbol-filled text-title-md"
                          aria-hidden="true"
                        >
                          star
                        </span>
                      ))}
                    </div>
                    <p className="font-body text-body-md text-on-surface text-pretty">
                      {story.quote}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40">
                    <SafeImage
                      src={story.avatar}
                      alt={story.name}
                      fallbackLabel={story.name}
                      variant="avatar"
                      className="w-11 h-11 rounded-full object-cover"
                    />
                    <div>
                      <span className="block font-title text-title-md text-on-surface">
                        {story.name}
                      </span>
                      <span className="block font-label text-label-sm text-on-surface-variant">
                        {story.origin}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* H. Call-to-Action Section */}
        <section id="book" className="py-section bg-primary text-on-primary">
          <div className="max-w-4xl mx-auto px-gutter-md md:px-page-margin text-center flex flex-col items-center gap-gutter-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-white text-balance">
              Your Bhutan Adventure Starts Here
            </h2>
            <p className="font-body text-body-lg text-white/90 max-w-prose text-pretty">
              Let us help you discover the beauty and culture of Bhutan.
            </p>
            <button
              type="button"
              onClick={() => openBookingFor()}
              className="mt-2 inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded bg-tertiary text-on-tertiary font-label text-label-lg shadow-sm hover:bg-warm-gold/90 transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Book Your Journey</span>
            </button>
          </div>
        </section>
      </main>

      {/* I. Footer */}
      <footer id="contact" className="bg-charcoal text-white pt-section pb-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl pb-gutter-xl border-b border-white/15">
            {/* Brand & Description */}
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <BrandLogo variant="footer" />
                <div>
                  <span className="font-headline text-title-lg text-white block leading-none">
                    Travel Beyond Peaks
                  </span>
                  <span className="font-label text-label-sm text-warm-gold">
                    Discover Bhutan. Experience Beyond.
                  </span>
                </div>
              </div>
              <p className="font-body text-body-md text-white/80">
                Trusted Bhutan-based tour and travel agency in Samdrup Jongkhar, crafting authentic
                Himalayan journeys for international and domestic travelers.
              </p>
            </div>

            {/* Quick Navigation */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-white">Quick Links</h3>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-white/80">
                <li>
                  <a href="#top" className="hover:text-warm-gold transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#why-beyond-peaks" className="hover:text-warm-gold transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#destinations" className="hover:text-warm-gold transition-colors">
                    Destinations
                  </a>
                </li>
                <li>
                  <a href="#experiences" className="hover:text-warm-gold transition-colors">
                    Experiences
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('faq')}
                    className="hover:text-warm-gold transition-colors text-left"
                  >
                    Travel FAQ &amp; Policies
                  </button>
                </li>
              </ul>
            </div>

            {/* Tour Package Links */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-white">Tour Packages</h3>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-white/80">
                {footerPackages.map((pkg) => (
                  <li key={pkg.id}>
                    <button
                      type="button"
                      onClick={() => setDetailTour(pkg)}
                      className="hover:text-warm-gold transition-colors text-left"
                    >
                      {pkg.shortTitle}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Information */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-white">Contact Us</h3>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-white/80">
                <li className="flex items-start gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-warm-gold text-body-lg mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <span>Samdrup Jongkhar, Kingdom of Bhutan</span>
                </li>
                <li className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-warm-gold text-body-lg shrink-0"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <span>{contactDetails.email}</span>
                </li>
                <li className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-warm-gold text-body-lg shrink-0"
                    aria-hidden="true"
                  >
                    call
                  </span>
                  <span className="tabular-nums">{contactDetails.phone}</span>
                </li>
                <li className="flex items-start gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-warm-gold text-body-lg mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    account_balance
                  </span>
                  <span>Payments: Bank of Bhutan (mBOB) &amp; Cash</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openInquiry()}
                className="self-start mt-1 font-label text-label-sm text-warm-gold hover:underline inline-flex items-center gap-1"
              >
                <span>Send a Travel Inquiry</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          <div className="pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md font-label text-label-sm text-white/70">
            <span>© 2026 Travel Beyond Peaks, Samdrup Jongkhar, Bhutan. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => setActivePolicy('privacy')}
                className="hover:text-warm-gold transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy('terms')}
                className="hover:text-warm-gold transition-colors"
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy('cancellation')}
                className="hover:text-warm-gold transition-colors"
              >
                Cancellation Policy
              </button>
              <button
                type="button"
                onClick={() => setAdminPanelOpen(true)}
                className="hover:text-warm-gold transition-colors"
              >
                Admin Panel
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <PackageDetailModal
        key={detailTour?.id ?? 'closed'}
        tour={detailTour}
        priceBtn={detailTour ? (pricesById[detailTour.id] ?? detailTour.defaultPriceBtn) : 0}
        currency={currency}
        isSaved={detailTour ? savedPackageIds.includes(detailTour.id) : false}
        onCurrencyChange={setCurrency}
        onToggleSave={handleToggleSave}
        onBook={(tour) => openBookingFor(tour.id)}
        onPlanCustom={(destination) => openInquiry({ destination })}
        onClose={() => setDetailTour(null)}
      />

      {bookingContext.open && (
        <BookingModal
          key={`${bookingContext.packageId}-${formFilters.travelDate}-${selectedTravelersCount}`}
          isOpen={bookingContext.open}
          packages={visiblePackages.length > 0 ? visiblePackages : TOUR_PACKAGES}
          pricesById={pricesById}
          mbobDetails={mbobDetails}
          initialPackageId={bookingContext.packageId}
          initialDate={formFilters.travelDate}
          initialTravelers={selectedTravelersCount}
          currency={currency}
          profile={profile}
          onSubmitBooking={handleCreateBooking}
          onViewMyTrips={() => {
            setBookingContext((prev) => ({ ...prev, open: false }));
            setAccountOpen(true);
          }}
          onClose={() => setBookingContext((prev) => ({ ...prev, open: false }))}
        />
      )}

      {inquiryContext.open && (
        <InquiryModal
          key={`${inquiryContext.destination ?? ''}-${inquiryContext.experience ?? ''}-${formFilters.travelDate}`}
          isOpen={inquiryContext.open}
          initialDestination={inquiryContext.destination}
          initialExperience={inquiryContext.experience}
          initialDate={formFilters.travelDate}
          initialTravelers={selectedTravelersCount}
          profile={profile}
          contactEmail={contactDetails.email}
          onSubmitInquiry={handleCreateInquiry}
          onClose={() => setInquiryContext({ open: false })}
        />
      )}

      <DestinationModal
        destination={activeDestination}
        packages={TOUR_PACKAGES}
        pricesById={pricesById}
        currency={currency}
        onFilterByDestination={handleFilterFromDestination}
        onSelectPackage={(tour) => {
          setActiveDestination(null);
          setDetailTour(tour);
        }}
        onPlanCustom={(destination) => openInquiry({ destination })}
        onClose={() => setActiveDestination(null)}
      />

      <ExperienceModal
        experience={activeExperience}
        packages={TOUR_PACKAGES}
        pricesById={pricesById}
        currency={currency}
        onSelectPackage={(tour) => {
          setActiveExperience(null);
          setDetailTour(tour);
        }}
        onPlanCustom={(experience) => openInquiry({ experience })}
        onClose={() => setActiveExperience(null)}
      />

      <PolicyModal
        activeTab={activePolicy}
        onChangeTab={setActivePolicy}
        onClose={() => setActivePolicy(null)}
      />

      {accountOpen && (
        <AccountModal
          isOpen={accountOpen}
          profile={profile}
          bookings={bookings}
          inquiries={inquiries}
          savedPackageIds={savedPackageIds}
          packages={TOUR_PACKAGES}
          pricesById={pricesById}
          currency={currency}
          onSaveProfile={(nextProfile) => {
            setProfile(nextProfile);
            setToastMessage('Traveler profile saved.');
          }}
          onSignOut={() => {
            setProfile(null);
            setToastMessage('Signed out of local profile.');
          }}
          onCancelBooking={(bookingId) => {
            setBookings((prev) =>
              prev.map((item) =>
                item.id === bookingId ? { ...item, status: 'Cancelled' } : item,
              ),
            );
            setToastMessage('Booking request cancelled.');
          }}
          onRemoveSaved={handleToggleSave}
          onViewPackage={(tour) => {
            setAccountOpen(false);
            setDetailTour(tour);
          }}
          onOpenAdminPricing={() => {
            setAccountOpen(false);
            setAdminPanelOpen(true);
          }}
          onClose={() => setAccountOpen(false)}
        />
      )}

      {adminPanelOpen && (
        <AdminPanel
          isOpen={adminPanelOpen}
          googleUserEmail={googleUserEmail}
          googleAccessToken={googleAccessToken}
          scriptAdminSecret={scriptAdminSecret}
          onGoogleSignIn={handleGoogleAdminSignIn}
          onGoogleSignOut={handleGoogleAdminSignOut}
          onSetScriptAdminSecret={setScriptAdminSecret}
          sheetConfig={sheetConfig}
          onUpdateSheetConfig={(patch) =>
            setSheetConfig((prev) => ({ ...prev, ...patch }))
          }
          packages={TOUR_PACKAGES}
          pricesById={pricesById}
          hiddenPackageIds={hiddenPackageIds}
          agencySettings={agencySettings}
          bookings={bookings}
          inquiries={inquiries}
          onApplySyncedData={(payload) => {
            if (payload.title || payload.syncedAt) {
              setSheetConfig((prev) => ({
                ...prev,
                spreadsheetTitle: payload.title ?? prev.spreadsheetTitle,
                lastSyncedAt: payload.syncedAt ?? prev.lastSyncedAt,
              }));
            }
            if (payload.bookings) setBookings(payload.bookings);
            if (payload.inquiries) setInquiries(payload.inquiries);
            if (payload.pricesById) setPricesById(payload.pricesById);
            if (payload.hiddenPackageIds) setHiddenPackageIds(payload.hiddenPackageIds);
            if (payload.settings) {
              setMbobDetails(payload.settings.mbob);
              setCurrency(payload.settings.currency);
              setContactDetails({
                email: payload.settings.contactEmail,
                phone: payload.settings.contactPhone,
              });
            }
          }}
          onUpdateBookingLocal={(updated) => {
            setBookings((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item)),
            );
          }}
          onDeleteBookingLocal={(bookingId) => {
            setBookings((prev) => prev.filter((item) => item.id !== bookingId));
          }}
          onUpdateInquiryLocal={(updated) => {
            setInquiries((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item)),
            );
          }}
          onDeleteInquiryLocal={(inquiryId) => {
            setInquiries((prev) => prev.filter((item) => item.id !== inquiryId));
          }}
          onMarkAllSynced={(bookingIds, inquiryIds) => {
            const bSet = new Set(bookingIds);
            const iSet = new Set(inquiryIds);
            setBookings((prev) =>
              prev.map((item) => (bSet.has(item.id) ? { ...item, syncedToSheet: true } : item)),
            );
            setInquiries((prev) =>
              prev.map((item) => (iSet.has(item.id) ? { ...item, syncedToSheet: true } : item)),
            );
          }}
          onSaveCatalogLocal={(nextPrices, nextHidden, nextSettings) => {
            setPricesById(nextPrices);
            setHiddenPackageIds(nextHidden);
            setMbobDetails(nextSettings.mbob);
            setCurrency(nextSettings.currency);
            setContactDetails({
              email: nextSettings.contactEmail,
              phone: nextSettings.contactPhone,
            });
          }}
          onResetCatalogDefaults={() => {
            const defaults = {
              pricesById: getDefaultPrices(),
              hiddenPackageIds: [] as string[],
              settings: {
                mbob: { ...DEFAULT_MBOB_DETAILS },
                currency: 'BTN' as Currency,
                contactEmail: DEFAULT_CONTACT_EMAIL,
                contactPhone: DEFAULT_CONTACT_PHONE,
              },
            };
            setPricesById(defaults.pricesById);
            setHiddenPackageIds(defaults.hiddenPackageIds);
            setMbobDetails(defaults.settings.mbob);
            setCurrency(defaults.settings.currency);
            setContactDetails({
              email: defaults.settings.contactEmail,
              phone: defaults.settings.contactPhone,
            });
            return defaults;
          }}
          onNotify={(message) => setToastMessage(message)}
          onClose={() => setAdminPanelOpen(false)}
        />
      )}

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-gutter-md py-3 rounded-md bg-charcoal text-white border border-white/15 shadow-lg font-body text-body-md flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-warm-gold text-title-md" aria-hidden="true">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
