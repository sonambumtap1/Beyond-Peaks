import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BTN_PER_USD, formatPrice } from '../data/travelData';
import {
  deleteBookingViaScript,
  deleteInquiryViaScript,
  fetchAdminDataViaScript,
  savePricingAndSettingsViaScript,
  submitBookingViaScript,
  submitInquiryViaScript,
  updateBookingViaScript,
  updateInquiryViaScript,
} from '../lib/appsScriptClient';
import { DEFAULT_ADMIN_EMAIL, isAuthorizedAdminEmail } from '../lib/googleAuth';
import {
  appendBookingsToSheet,
  appendInquiriesToSheet,
  createNewSpreadsheet,
  deleteRecordFromSheet,
  fetchAllSheetData,
  initializeSpreadsheetHeaders,
  inspectSpreadsheet,
  savePackagesAndSettingsToSheet,
  upsertBookingInSheet,
  upsertInquiryInSheet,
  type SpreadsheetSummary,
} from '../lib/googleSheetsApi';
import {
  BOOKING_STATUSES,
  bookingToRow,
  buildSpreadsheetUrl,
  DEFAULT_AGENCY_SETTINGS,
  downloadCsvTemplate,
  getDefaultPaymentStatus,
  INQUIRY_STATUSES,
  isValidAppsScriptUrl,
  PAYMENT_STATUSES,
} from '../lib/sheetSchema';
import type {
  AgencySettings,
  Booking,
  BookingStatus,
  Inquiry,
  InquiryStatus,
  PaymentStatus,
  SheetConnectionConfig,
  TourPackage,
} from '../types/travel';
import { AdminSheetSetupTab } from './AdminSheetSetupTab';
import { BrandLogo } from './BrandLogo';
import { ConfirmDialog, type ConfirmDialogState } from './ConfirmDialog';
import { GoogleSignInButton } from './GoogleSignInButton';

type AdminTab = 'overview' | 'bookings' | 'inquiries' | 'pricing' | 'sheets';

interface AdminPanelProps {
  isOpen: boolean;
  googleUserEmail: string | null;
  googleAccessToken: string | null;
  scriptAdminSecret: string | null;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onSetScriptAdminSecret: (secret: string | null) => void;
  sheetConfig: SheetConnectionConfig;
  onUpdateSheetConfig: (patch: Partial<SheetConnectionConfig>) => void;
  packages: TourPackage[];
  pricesById: Record<string, number>;
  hiddenPackageIds: string[];
  agencySettings: AgencySettings;
  bookings: Booking[];
  inquiries: Inquiry[];
  onApplySyncedData: (payload: {
    title?: string;
    bookings?: Booking[];
    inquiries?: Inquiry[];
    pricesById?: Record<string, number>;
    hiddenPackageIds?: string[];
    settings?: AgencySettings;
    syncedAt?: string;
  }) => void;
  onUpdateBookingLocal: (booking: Booking) => void;
  onDeleteBookingLocal: (bookingId: string) => void;
  onUpdateInquiryLocal: (inquiry: Inquiry) => void;
  onDeleteInquiryLocal: (inquiryId: string) => void;
  onMarkAllSynced: (bookingIds: string[], inquiryIds: string[]) => void;
  onSaveCatalogLocal: (
    nextPrices: Record<string, number>,
    nextHidden: string[],
    nextSettings: AgencySettings,
  ) => void;
  onResetCatalogDefaults: () => {
    pricesById: Record<string, number>;
    hiddenPackageIds: string[];
    settings: AgencySettings;
  };
  onNotify: (message: string) => void;
  onClose: () => void;
}

const BOOKING_STATUS_BADGES: Record<BookingStatus, string> = {
  'Pending Confirmation': 'bg-tertiary-container text-on-tertiary-container',
  Confirmed: 'bg-primary-container text-on-primary-container',
  Completed: 'bg-secondary-container text-on-secondary-container',
  Cancelled: 'bg-surface-container-high text-on-surface-variant',
};

const INQUIRY_STATUS_BADGES: Record<InquiryStatus, string> = {
  New: 'bg-tertiary-container text-on-tertiary-container',
  Contacted: 'bg-secondary-container text-on-secondary-container',
  Quoted: 'bg-primary-container/70 text-on-primary-container',
  Booked: 'bg-primary-container text-on-primary-container',
  Archived: 'bg-surface-container-high text-on-surface-variant',
};

export function AdminPanel({
  isOpen,
  googleUserEmail,
  googleAccessToken,
  scriptAdminSecret,
  onGoogleSignIn,
  onGoogleSignOut,
  onSetScriptAdminSecret,
  sheetConfig,
  onUpdateSheetConfig,
  packages,
  pricesById,
  hiddenPackageIds,
  agencySettings,
  bookings,
  inquiries,
  onApplySyncedData,
  onUpdateBookingLocal,
  onDeleteBookingLocal,
  onUpdateInquiryLocal,
  onDeleteInquiryLocal,
  onMarkAllSynced,
  onSaveCatalogLocal,
  onResetCatalogDefaults,
  onNotify,
  onClose,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [showPublicSetupGuide, setShowPublicSetupGuide] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [passphraseInput, setPassphraseInput] = useState('');
  const [passphraseBusy, setPassphraseBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [panelError, setPanelError] = useState('');
  const [sheetSummary, setSheetSummary] = useState<SpreadsheetSummary | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  // Filters & active editors
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [bookingDraftStatus, setBookingDraftStatus] = useState<BookingStatus>('Pending Confirmation');
  const [bookingDraftPayment, setBookingDraftPayment] = useState<PaymentStatus>('Unpaid');
  const [bookingDraftNotes, setBookingDraftNotes] = useState('');

  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<string>('all');
  const [editingInquiryId, setEditingInquiryId] = useState<string | null>(null);
  const [inquiryDraftStatus, setInquiryDraftStatus] = useState<InquiryStatus>('New');
  const [inquiryDraftNotes, setInquiryDraftNotes] = useState('');

  // Pricing & settings draft state
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(packages.map((p) => [p.id, String(pricesById[p.id] ?? p.defaultPriceBtn)])),
  );
  const [hiddenDraft, setHiddenDraft] = useState<string[]>(hiddenPackageIds);
  const [currencyDraft, setCurrencyDraft] = useState(agencySettings.currency);
  const [accountNameDraft, setAccountNameDraft] = useState(agencySettings.mbob.accountName);
  const [accountNumberDraft, setAccountNumberDraft] = useState(agencySettings.mbob.accountNumber);
  const [branchDraft, setBranchDraft] = useState(agencySettings.mbob.branch);
  const [contactEmailDraft, setContactEmailDraft] = useState(agencySettings.contactEmail);
  const [contactPhoneDraft, setContactPhoneDraft] = useState(agencySettings.contactPhone);
  const [pricingError, setPricingError] = useState('');

  const isGoogleAuthorized = Boolean(
    googleAccessToken && isAuthorizedAdminEmail(googleUserEmail),
  );
  const isWrongGoogleAccount = Boolean(
    googleUserEmail && !isAuthorizedAdminEmail(googleUserEmail),
  );
  const isScriptAuthorized = Boolean(
    scriptAdminSecret && isValidAppsScriptUrl(sheetConfig.scriptUrl),
  );
  const isAuthenticated = isGoogleAuthorized || isScriptAuthorized;
  const hasRemoteSheetTarget =
    (isGoogleAuthorized && Boolean(sheetConfig.spreadsheetId)) || isScriptAuthorized;

  useEffect(() => {
    setPriceDrafts(
      Object.fromEntries(packages.map((p) => [p.id, String(pricesById[p.id] ?? p.defaultPriceBtn)])),
    );
    setHiddenDraft(hiddenPackageIds);
    setCurrencyDraft(agencySettings.currency);
    setAccountNameDraft(agencySettings.mbob.accountName);
    setAccountNumberDraft(agencySettings.mbob.accountNumber);
    setBranchDraft(agencySettings.mbob.branch);
    setContactEmailDraft(agencySettings.contactEmail);
    setContactPhoneDraft(agencySettings.contactPhone);
  }, [packages, pricesById, hiddenPackageIds, agencySettings]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !confirmDialog && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, confirmDialog, busy, onClose]);

  const lastAutoInspectKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen || !isGoogleAuthorized || !googleAccessToken || !sheetConfig.spreadsheetId) return;
    const inspectKey = `${sheetConfig.spreadsheetId}:${googleAccessToken}`;
    if (lastAutoInspectKeyRef.current === inspectKey) return;
    lastAutoInspectKeyRef.current = inspectKey;
    let cancelled = false;
    void inspectSpreadsheet(googleAccessToken, sheetConfig.spreadsheetId)
      .then((summary) => {
        if (cancelled) return;
        setSheetSummary(summary);
        if (summary.title && summary.title !== sheetConfig.spreadsheetTitle) {
          onUpdateSheetConfig({ spreadsheetTitle: summary.title });
        }
      })
      .catch(() => {
        // Leave manual inspect/error feedback inside the setup tab
      });
    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    isGoogleAuthorized,
    googleAccessToken,
    sheetConfig.spreadsheetId,
    sheetConfig.spreadsheetTitle,
    onUpdateSheetConfig,
  ]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        b.reference.toLowerCase().includes(q) ||
        b.fullName.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.packageTitle.toLowerCase().includes(q) ||
        (b.mbobJournalNo ?? '').toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const status = inq.status ?? 'New';
      if (inquiryStatusFilter !== 'all' && status !== inquiryStatusFilter) return false;
      if (!q) return true;
      return (
        inq.reference.toLowerCase().includes(q) ||
        inq.fullName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.destinations.join(' ').toLowerCase().includes(q) ||
        inq.notes.toLowerCase().includes(q)
      );
    });
  }, [inquiries, inquirySearch, inquiryStatusFilter]);

  const unsyncedBookings = useMemo(() => bookings.filter((b) => !b.syncedToSheet), [bookings]);
  const unsyncedInquiries = useMemo(() => inquiries.filter((i) => !i.syncedToSheet), [inquiries]);

  const kpis = useMemo(() => {
    const pendingCount = bookings.filter((b) => b.status === 'Pending Confirmation').length;
    const confirmedRevenueBtn = bookings
      .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
      .reduce((sum, b) => sum + (b.totalPriceBtn || 0), 0);
    const openInquiries = inquiries.filter(
      (i) => (i.status ?? 'New') === 'New' || i.status === 'Contacted',
    ).length;
    return {
      totalBookings: bookings.length,
      pendingCount,
      confirmedRevenueBtn,
      openInquiries,
    };
  }, [bookings, inquiries]);

  if (!isOpen) return null;

  const currency = agencySettings.currency;

  const handleStartGoogleSignIn = async () => {
    setAuthError('');
    setPanelError('');
    setSigningIn(true);
    try {
      await onGoogleSignIn();
      setShowPublicSetupGuide(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleUnlockWithPassphrase = async (event: FormEvent) => {
    event.preventDefault();
    const candidate = passphraseInput.trim();
    if (candidate.length < 8) {
      setAuthError('Enter the admin passphrase (at least 8 characters) configured in Apps Script.');
      return;
    }
    setAuthError('');
    setPassphraseBusy(true);
    try {
      const pulled = await fetchAdminDataViaScript(
        sheetConfig.scriptUrl,
        candidate,
        packages,
        pricesById,
        hiddenPackageIds,
        agencySettings,
      );
      onSetScriptAdminSecret(candidate);
      onApplySyncedData({ ...pulled, syncedAt: new Date().toISOString() });
      setPassphraseInput('');
      setShowPublicSetupGuide(false);
      onNotify(`Signed in and loaded data from "${pulled.title}".`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid admin passphrase.');
    } finally {
      setPassphraseBusy(false);
    }
  };

  const runAction = async (task: () => Promise<void>) => {
    setBusy(true);
    setPanelError('');
    try {
      await task();
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : 'The Google Sheets request failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleProceedConfirm = async () => {
    if (!confirmDialog) return;
    const action = confirmDialog.onConfirm;
    setBusy(true);
    setPanelError('');
    try {
      await action();
      setConfirmDialog(null);
    } catch (err) {
      setConfirmDialog(null);
      setPanelError(err instanceof Error ? err.message : 'Could not complete the sheet update.');
    } finally {
      setBusy(false);
    }
  };

  const handleInspectSheet = (spreadsheetId: string) => {
    if (!googleAccessToken) return;
    void runAction(async () => {
      const summary = await inspectSpreadsheet(googleAccessToken, spreadsheetId);
      setSheetSummary(summary);
      onUpdateSheetConfig({
        spreadsheetId: summary.spreadsheetId,
        spreadsheetTitle: summary.title,
      });
      onNotify(`Connected to "${summary.title}".`);
    });
  };

  const handleRequestCreateSpreadsheet = (title: string) => {
    if (!googleAccessToken) return;
    const cleanTitle = title.trim() || 'Travel Beyond Peaks — Backend Database';
    setConfirmDialog({
      title: 'Create a new Google Sheet?',
      message: `This will create "${cleanTitle}" inside your Google account with all four Travel Beyond Peaks tabs.`,
      details: [
        'Tabs created: Bookings, Inquiries, Packages, Settings',
        'Row 1 headers formatted and frozen',
        'Default Bhutan tour packages and mBOB settings pre-filled',
      ],
      confirmLabel: 'Create Sheet',
      onConfirm: async () => {
        const summary = await createNewSpreadsheet(
          googleAccessToken,
          cleanTitle,
          packages,
          pricesById,
          hiddenPackageIds,
          agencySettings,
        );
        setSheetSummary(summary);
        onUpdateSheetConfig({
          spreadsheetId: summary.spreadsheetId,
          spreadsheetTitle: summary.title,
          lastSyncedAt: new Date().toISOString(),
        });
        onNotify(`Created "${summary.title}" with all required tabs.`);
      },
    });
  };

  const handleRequestInitializeHeaders = (spreadsheetId: string) => {
    if (!googleAccessToken) return;
    setConfirmDialog({
      title: 'Initialize tabs and headers?',
      message: 'This will add any missing tabs and write Row 1 headers in your linked Google Sheet.',
      details: [
        'Required tabs: Bookings, Inquiries, Packages, Settings',
        'Existing rows in populated tabs are kept intact',
        'Empty Packages or Settings tabs will be seeded with current values',
      ],
      confirmLabel: 'Initialize Sheet',
      onConfirm: async () => {
        const summary = await initializeSpreadsheetHeaders(
          googleAccessToken,
          spreadsheetId,
          packages,
          pricesById,
          hiddenPackageIds,
          agencySettings,
        );
        setSheetSummary(summary);
        onUpdateSheetConfig({
          spreadsheetId: summary.spreadsheetId,
          spreadsheetTitle: summary.title,
        });
        onNotify(`Initialized required headers in "${summary.title}".`);
      },
    });
  };

  const handlePullFromSheet = () => {
    void runAction(async () => {
      if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
        const pulled = await fetchAllSheetData(
          googleAccessToken,
          sheetConfig.spreadsheetId,
          packages,
          pricesById,
          hiddenPackageIds,
          agencySettings,
        );
        const summary = await inspectSpreadsheet(googleAccessToken, sheetConfig.spreadsheetId);
        setSheetSummary(summary);
        onApplySyncedData({ ...pulled, syncedAt: new Date().toISOString() });
        onNotify(
          `Synced ${pulled.bookings.length} bookings and ${pulled.inquiries.length} inquiries from "${pulled.title}".`,
        );
        return;
      }
      if (isScriptAuthorized && scriptAdminSecret) {
        const pulled = await fetchAdminDataViaScript(
          sheetConfig.scriptUrl,
          scriptAdminSecret,
          packages,
          pricesById,
          hiddenPackageIds,
          agencySettings,
        );
        onApplySyncedData({ ...pulled, syncedAt: new Date().toISOString() });
        onNotify(`Synced data from "${pulled.title}".`);
        return;
      }
      setActiveTab('sheets');
      setPanelError('Link your Google Sheet link or connect an Apps Script URL first.');
    });
  };

  const handleRequestPushUnsynced = () => {
    if (!hasRemoteSheetTarget) {
      setActiveTab('sheets');
      setPanelError('Connect a Google Sheet first before pushing local records.');
      return;
    }
    const bCount = unsyncedBookings.length;
    const iCount = unsyncedInquiries.length;
    if (bCount === 0 && iCount === 0) return;

    setConfirmDialog({
      title: 'Push local records to Google Sheet?',
      message: 'This appends unsynced items saved in this browser to your connected Google Sheet.',
      details: [
        ...(bCount > 0 ? [`${bCount} booking ${bCount === 1 ? 'request' : 'requests'} → Bookings tab`] : []),
        ...(iCount > 0 ? [`${iCount} custom ${iCount === 1 ? 'inquiry' : 'inquiries'} → Inquiries tab`] : []),
      ],
      confirmLabel: 'Push to Sheet',
      onConfirm: async () => {
        if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
          if (bCount > 0) {
            await appendBookingsToSheet(googleAccessToken, sheetConfig.spreadsheetId, unsyncedBookings);
          }
          if (iCount > 0) {
            await appendInquiriesToSheet(googleAccessToken, sheetConfig.spreadsheetId, unsyncedInquiries);
          }
        } else if (isScriptAuthorized) {
          for (const booking of unsyncedBookings) {
            await submitBookingViaScript(sheetConfig.scriptUrl, booking);
          }
          for (const inquiry of unsyncedInquiries) {
            await submitInquiryViaScript(sheetConfig.scriptUrl, inquiry);
          }
        }
        onMarkAllSynced(
          unsyncedBookings.map((b) => b.id),
          unsyncedInquiries.map((i) => i.id),
        );
        onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        onNotify('Unsynced local records pushed to Google Sheet.');
      },
    });
  };

  const openBookingEditor = (booking: Booking) => {
    if (editingBookingId === booking.id) {
      setEditingBookingId(null);
      return;
    }
    setEditingBookingId(booking.id);
    setBookingDraftStatus(booking.status);
    setBookingDraftPayment(booking.paymentStatus ?? getDefaultPaymentStatus(booking));
    setBookingDraftNotes(booking.adminNotes ?? '');
  };

  const handleRequestSaveBooking = (booking: Booking) => {
    const updated: Booking = {
      ...booking,
      status: bookingDraftStatus,
      paymentStatus: bookingDraftPayment,
      adminNotes: bookingDraftNotes.trim() || undefined,
      syncedToSheet: hasRemoteSheetTarget ? true : booking.syncedToSheet,
    };

    const details = [
      `Booking: ${booking.reference} (${booking.fullName})`,
      `Status: ${booking.status} → ${updated.status}`,
      `Payment: ${booking.paymentStatus ?? getDefaultPaymentStatus(booking)} → ${updated.paymentStatus}`,
    ];

    setConfirmDialog({
      title: hasRemoteSheetTarget ? 'Update booking in Google Sheet?' : 'Save booking update?',
      message: hasRemoteSheetTarget
        ? 'Confirm updating this row in the Bookings tab of your connected Google Sheet.'
        : 'No Google Sheet is linked yet. Save these status changes locally in this browser?',
      details,
      confirmLabel: 'Save Update',
      onConfirm: async () => {
        if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
          await upsertBookingInSheet(googleAccessToken, sheetConfig.spreadsheetId, updated);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        } else if (isScriptAuthorized && scriptAdminSecret) {
          await updateBookingViaScript(sheetConfig.scriptUrl, scriptAdminSecret, updated);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        }
        onUpdateBookingLocal(updated);
        setEditingBookingId(null);
        onNotify(`Updated booking ${booking.reference}.`);
      },
    });
  };

  const handleRequestDeleteBooking = (booking: Booking) => {
    setConfirmDialog({
      title: 'Delete booking record?',
      message: hasRemoteSheetTarget
        ? 'This permanently removes the row from the Bookings tab in your Google Sheet and cannot be undone.'
        : 'This removes the booking record from local browser storage.',
      details: [`${booking.reference} · ${booking.fullName} · ${booking.packageTitle}`],
      confirmLabel: 'Delete Booking',
      tone: 'danger',
      onConfirm: async () => {
        if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
          await deleteRecordFromSheet(googleAccessToken, sheetConfig.spreadsheetId, 'Bookings', booking.id);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        } else if (isScriptAuthorized && scriptAdminSecret) {
          await deleteBookingViaScript(sheetConfig.scriptUrl, scriptAdminSecret, booking.id);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        }
        onDeleteBookingLocal(booking.id);
        setEditingBookingId(null);
        onNotify(`Deleted booking ${booking.reference}.`);
      },
    });
  };

  const openInquiryEditor = (inquiry: Inquiry) => {
    if (editingInquiryId === inquiry.id) {
      setEditingInquiryId(null);
      return;
    }
    setEditingInquiryId(inquiry.id);
    setInquiryDraftStatus(inquiry.status ?? 'New');
    setInquiryDraftNotes(inquiry.adminNotes ?? '');
  };

  const handleRequestSaveInquiry = (inquiry: Inquiry) => {
    const updated: Inquiry = {
      ...inquiry,
      status: inquiryDraftStatus,
      adminNotes: inquiryDraftNotes.trim() || undefined,
      syncedToSheet: hasRemoteSheetTarget ? true : inquiry.syncedToSheet,
    };

    setConfirmDialog({
      title: hasRemoteSheetTarget ? 'Update inquiry in Google Sheet?' : 'Save inquiry update?',
      message: hasRemoteSheetTarget
        ? 'Confirm updating this row in the Inquiries tab of your connected Google Sheet.'
        : 'No Google Sheet is linked yet. Save these changes locally in this browser?',
      details: [
        `Inquiry: ${inquiry.reference} (${inquiry.fullName})`,
        `Status: ${inquiry.status ?? 'New'} → ${updated.status}`,
      ],
      confirmLabel: 'Save Update',
      onConfirm: async () => {
        if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
          await upsertInquiryInSheet(googleAccessToken, sheetConfig.spreadsheetId, updated);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        } else if (isScriptAuthorized && scriptAdminSecret) {
          await updateInquiryViaScript(sheetConfig.scriptUrl, scriptAdminSecret, updated);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        }
        onUpdateInquiryLocal(updated);
        setEditingInquiryId(null);
        onNotify(`Updated inquiry ${inquiry.reference}.`);
      },
    });
  };

  const handleRequestDeleteInquiry = (inquiry: Inquiry) => {
    setConfirmDialog({
      title: 'Delete inquiry record?',
      message: hasRemoteSheetTarget
        ? 'This permanently removes the row from the Inquiries tab in your Google Sheet and cannot be undone.'
        : 'This removes the inquiry from local browser storage.',
      details: [`${inquiry.reference} · ${inquiry.fullName}`],
      confirmLabel: 'Delete Inquiry',
      tone: 'danger',
      onConfirm: async () => {
        if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
          await deleteRecordFromSheet(googleAccessToken, sheetConfig.spreadsheetId, 'Inquiries', inquiry.id);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        } else if (isScriptAuthorized && scriptAdminSecret) {
          await deleteInquiryViaScript(sheetConfig.scriptUrl, scriptAdminSecret, inquiry.id);
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        }
        onDeleteInquiryLocal(inquiry.id);
        setEditingInquiryId(null);
        onNotify(`Deleted inquiry ${inquiry.reference}.`);
      },
    });
  };

  const handleSubmitPricing = (event: FormEvent) => {
    event.preventDefault();
    const parsedPrices: Record<string, number> = {};
    for (const pkg of packages) {
      const value = Number(priceDrafts[pkg.id]);
      if (!Number.isFinite(value) || value < 1000 || value > 5000000) {
        setPricingError(
          `Enter a valid price between Nu. 1,000 and Nu. 5,000,000 for ${pkg.title}.`,
        );
        return;
      }
      parsedPrices[pkg.id] = Math.round(value);
    }
    if (!accountNameDraft.trim() || !accountNumberDraft.trim() || !branchDraft.trim()) {
      setPricingError('Fill in the Bank of Bhutan (mBOB) account name, number, and branch.');
      return;
    }
    const trimmedEmail = contactEmailDraft.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setPricingError('Enter a valid contact email address.');
      return;
    }
    setPricingError('');

    const nextSettings: AgencySettings = {
      mbob: {
        accountName: accountNameDraft.trim(),
        accountNumber: accountNumberDraft.trim(),
        branch: branchDraft.trim(),
      },
      currency: currencyDraft,
      contactEmail: trimmedEmail,
      contactPhone: contactPhoneDraft.trim() || DEFAULT_AGENCY_SETTINGS.contactPhone,
    };

    const visibleCount = packages.length - hiddenDraft.length;
    setConfirmDialog({
      title: hasRemoteSheetTarget
        ? 'Overwrite Packages & Settings in Google Sheet?'
        : 'Save package prices and mBOB details?',
      message: hasRemoteSheetTarget
        ? 'This updates all package prices, visibility flags, display currency, mBOB bank info, and agency contact rows in your Google Sheet.'
        : 'Changes will apply immediately in this browser.',
      details: [
        `${visibleCount} of ${packages.length} packages visible on the homepage`,
        `Display currency: ${nextSettings.currency}`,
        `mBOB account: ${nextSettings.mbob.accountName} (${nextSettings.mbob.accountNumber})`,
      ],
      confirmLabel: hasRemoteSheetTarget ? 'Save & Sync' : 'Save Changes',
      onConfirm: async () => {
        if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
          await savePackagesAndSettingsToSheet(
            googleAccessToken,
            sheetConfig.spreadsheetId,
            packages,
            parsedPrices,
            hiddenDraft,
            nextSettings,
          );
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        } else if (isScriptAuthorized && scriptAdminSecret) {
          await savePricingAndSettingsViaScript(
            sheetConfig.scriptUrl,
            scriptAdminSecret,
            packages,
            parsedPrices,
            hiddenDraft,
            nextSettings,
          );
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        }
        onSaveCatalogLocal(parsedPrices, hiddenDraft, nextSettings);
        onNotify(
          hasRemoteSheetTarget
            ? 'Packages and mBOB details saved to Google Sheet.'
            : 'Packages and mBOB details updated locally.',
        );
      },
    });
  };

  const handleRequestResetCatalog = () => {
    setConfirmDialog({
      title: 'Restore default prices and settings?',
      message: hasRemoteSheetTarget
        ? 'This restores default Bhutan sample prices, shows all 6 packages, and resets mBOB/contact fields in both the app and your Google Sheet.'
        : 'This resets sample prices, visibility, and mBOB fields back to defaults.',
      confirmLabel: 'Restore Defaults',
      tone: 'danger',
      onConfirm: async () => {
        const defaults = onResetCatalogDefaults();
        if (isGoogleAuthorized && googleAccessToken && sheetConfig.spreadsheetId) {
          await savePackagesAndSettingsToSheet(
            googleAccessToken,
            sheetConfig.spreadsheetId,
            packages,
            defaults.pricesById,
            defaults.hiddenPackageIds,
            defaults.settings,
          );
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        } else if (isScriptAuthorized && scriptAdminSecret) {
          await savePricingAndSettingsViaScript(
            sheetConfig.scriptUrl,
            scriptAdminSecret,
            packages,
            defaults.pricesById,
            defaults.hiddenPackageIds,
            defaults.settings,
          );
          onUpdateSheetConfig({ lastSyncedAt: new Date().toISOString() });
        }
        onNotify('Restored default prices and agency settings.');
      },
    });
  };

  const handleSignOutAll = async () => {
    onSetScriptAdminSecret(null);
    setSheetSummary(null);
    if (googleUserEmail) {
      await onGoogleSignOut();
    }
    onNotify('Signed out of Admin Panel.');
  };

  const navItems: { id: AdminTab; label: string; icon: string; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'bookings', label: 'Bookings', icon: 'luggage', badge: bookings.length },
    { id: 'inquiries', label: 'Inquiries', icon: 'mail', badge: inquiries.length },
    { id: 'pricing', label: 'Packages & mBOB', icon: 'payments' },
    { id: 'sheets', label: 'Sheet & Apps Script', icon: 'table_view' },
  ];

  const openSheetHref = buildSpreadsheetUrl(sheetConfig.spreadsheetId);

  return (
    <div
      className="fixed inset-0 z-50 bg-surface flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Travel Beyond Peaks Admin Panel"
    >
      {/* Top Bar */}
      <header className="bg-primary text-on-primary border-b border-white/15 shrink-0">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <BrandLogo variant="footer" />
            <div className="min-w-0">
              <span className="font-headline text-title-lg text-white leading-none block truncate">
                Travel Beyond Peaks
              </span>
              <span className="font-label text-label-sm text-warm-gold block truncate">
                Admin Panel &amp; Google Sheets
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && (
              <>
                <span className="hidden md:inline-block font-label text-label-sm text-white/85 truncate max-w-[220px]">
                  {isGoogleAuthorized ? googleUserEmail : 'Apps Script Session'}
                </span>
                <button
                  type="button"
                  onClick={() => void handleSignOutAll()}
                  className="px-3 py-1.5 rounded border border-white/30 text-white font-label text-label-sm hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Sign Out
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-lowest text-on-surface font-label text-label-sm hover:bg-soft-cream transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Site</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {!isAuthenticated ? (
        <div className="flex-1 overflow-y-auto">
          {showPublicSetupGuide ? (
            <div className="max-w-5xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowPublicSetupGuide(false)}
                  className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Back to Admin Sign In</span>
                </button>
                <span className="font-label text-label-sm text-on-surface-variant">
                  Sign in as admin to view customer bookings or save sheet settings.
                </span>
              </div>
              <AdminSheetSetupTab
                isAuthenticated={false}
                hasGoogleToken={false}
                signingIn={signingIn}
                busy={busy}
                config={sheetConfig}
                sheetSummary={null}
                packages={packages}
                pricesById={pricesById}
                hiddenPackageIds={hiddenPackageIds}
                settings={agencySettings}
                onGoogleSignIn={() => void handleStartGoogleSignIn()}
                onSaveSpreadsheetId={() => {}}
                onInspectSpreadsheet={() => {}}
                onRequestCreateSpreadsheet={() => {}}
                onRequestInitializeHeaders={() => {}}
                onPullFromSheet={() => {}}
                onSaveScriptUrl={() => {}}
              />
            </div>
          ) : (
            <div className="min-h-full flex items-center justify-center p-gutter-md">
              <div className="w-full max-w-md rounded-lg bg-surface-lowest border border-outline-variant/70 shadow-md p-gutter-xl flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-2 text-center items-center">
                  <span className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                      admin_panel_settings
                    </span>
                  </span>
                  <h1 className="font-headline text-headline-md text-on-surface">
                    Agency Admin Sign In
                  </h1>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Sign in with Google ({DEFAULT_ADMIN_EMAIL}) to manage bookings, custom
                    inquiries, package prices, mBOB details, and your Google Sheet.
                  </p>
                </div>

                {(authError || isWrongGoogleAccount) && (
                  <div
                    role="alert"
                    className="px-gutter-md py-3 rounded bg-error/10 border border-error/30 text-error font-body text-body-md"
                  >
                    {isWrongGoogleAccount
                      ? `Signed in as ${googleUserEmail}, which is not authorized for this admin panel. Please sign in with ${DEFAULT_ADMIN_EMAIL}.`
                      : authError}
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <GoogleSignInButton
                    onClick={() => void handleStartGoogleSignIn()}
                    disabled={signingIn}
                    label={signingIn ? 'Signing in...' : 'Sign in with Google'}
                  />
                  {isWrongGoogleAccount && (
                    <button
                      type="button"
                      onClick={() => void handleSignOutAll()}
                      className="font-label text-label-sm text-secondary hover:text-primary hover:underline"
                    >
                      Sign out of {googleUserEmail}
                    </button>
                  )}
                </div>

                {isValidAppsScriptUrl(sheetConfig.scriptUrl) && (
                  <form
                    onSubmit={handleUnlockWithPassphrase}
                    className="flex flex-col gap-2 pt-gutter-md border-t border-outline-variant/50"
                  >
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface">
                        Or unlock with Apps Script Admin Passphrase
                      </span>
                      <input
                        type="password"
                        value={passphraseInput}
                        onChange={(e) => setPassphraseInput(e.target.value)}
                        placeholder="Enter passphrase from Script Properties"
                        autoComplete="current-password"
                        className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={passphraseBusy}
                      className="w-full py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 disabled:opacity-60 transition-colors"
                    >
                      {passphraseBusy ? 'Verifying...' : 'Unlock via Apps Script'}
                    </button>
                  </form>
                )}

                <div className="pt-gutter-md border-t border-outline-variant/50 text-center">
                  <button
                    type="button"
                    onClick={() => setShowPublicSetupGuide(true)}
                    className="font-label text-label-sm text-secondary hover:text-primary inline-flex items-center gap-1 hover:underline"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      code
                    </span>
                    <span>Preview Sheet Headers &amp; Apps Script Template</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 max-w-7xl w-full mx-auto">
          {/* Navigation Sidebar / Mobile Bar */}
          <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-outline-variant/60 bg-surface-lowest p-3 lg:p-gutter-md flex lg:flex-col gap-1.5 overflow-x-auto">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center justify-between gap-2 px-3 py-2.5 rounded font-label text-label-sm whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`font-mono text-mono-sm px-1.5 py-0.5 rounded tabular-nums ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-surface-container-high text-on-surface'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="hidden lg:flex flex-col gap-2 mt-auto pt-gutter-md border-t border-outline-variant/40">
              <div className="rounded-md bg-surface-container p-3 flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Google Sheet
                </span>
                <span className="font-title text-label-lg text-on-surface truncate">
                  {sheetConfig.spreadsheetTitle ||
                    (sheetConfig.spreadsheetId ? 'Sheet Linked' : 'Not linked yet')}
                </span>
                {sheetConfig.lastSyncedAt && (
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    Synced {new Date(sheetConfig.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
              {hasRemoteSheetTarget && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePullFromSheet}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container disabled:opacity-50 transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    sync
                  </span>
                  <span>{busy ? 'Syncing...' : 'Refresh from Sheet'}</span>
                </button>
              )}
              {openSheetHref && (
                <a
                  href={openSheetHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded text-primary font-label text-label-sm hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    open_in_new
                  </span>
                  <span>Open Sheet</span>
                </a>
              )}
            </div>
          </aside>

          {/* Active Workspace Pane */}
          <main className="flex-1 overflow-y-auto p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
            {panelError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-2 px-gutter-md py-3 rounded-md bg-error/10 border border-error/30 text-error font-body text-body-md"
              >
                <span>{panelError}</span>
                <button
                  type="button"
                  onClick={() => setPanelError('')}
                  aria-label="Dismiss error"
                  className="shrink-0 hover:opacity-75"
                >
                  <span className="material-symbols-outlined text-title-md">close</span>
                </button>
              </div>
            )}

            {activeTab === 'overview' && (
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex flex-wrap items-end justify-between gap-gutter-md">
                  <div>
                    <h1 className="font-headline text-headline-md text-on-surface">
                      Operations Overview
                    </h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Track tour requests, mBOB or cash payment checks, inquiries, and sheet sync.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(unsyncedBookings.length > 0 || unsyncedInquiries.length > 0) &&
                      hasRemoteSheetTarget && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleRequestPushUnsynced}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-tertiary text-on-tertiary font-label text-label-sm hover:bg-warm-gold/90 disabled:opacity-50 transition-colors"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            cloud_upload
                          </span>
                          <span>
                            Push {unsyncedBookings.length + unsyncedInquiries.length} Local Record
                            {unsyncedBookings.length + unsyncedInquiries.length === 1 ? '' : 's'}
                          </span>
                        </button>
                      )}
                    {hasRemoteSheetTarget ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handlePullFromSheet}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90 disabled:opacity-50 transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          sync
                        </span>
                        <span>Sync from Google Sheet</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('sheets')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90 transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          table_view
                        </span>
                        <span>Connect Google Sheet</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
                  {[
                    {
                      label: 'Total Bookings',
                      value: String(kpis.totalBookings),
                      sub: 'All saved & synced requests',
                      icon: 'luggage',
                    },
                    {
                      label: 'Pending Confirmation',
                      value: String(kpis.pendingCount),
                      sub: 'Awaiting coordinator review',
                      icon: 'schedule',
                    },
                    {
                      label: 'Open Inquiries',
                      value: String(kpis.openInquiries),
                      sub: `${inquiries.length} total custom inquiries`,
                      icon: 'mail',
                    },
                    {
                      label: 'Confirmed Value',
                      value: formatPrice(kpis.confirmedRevenueBtn, currency),
                      sub: 'Confirmed & completed tours',
                      icon: 'account_balance',
                    },
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-md flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between text-on-surface-variant">
                        <span className="font-label text-label-sm">{card.label}</span>
                        <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                          {card.icon}
                        </span>
                      </div>
                      <span className="font-headline text-headline-md text-on-surface tabular-nums">
                        {card.value}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant">
                        {card.sub}
                      </span>
                    </div>
                  ))}
                </div>

                {!isValidAppsScriptUrl(sheetConfig.scriptUrl) && (
                  <div className="rounded-md bg-tertiary-container/60 border border-warm-gold/50 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                    <div className="max-w-2xl">
                      <p className="font-title text-body-md font-semibold text-on-tertiary-container">
                        Finish connecting Google Sheets for live visitors
                      </p>
                      <p className="font-body text-body-md text-on-tertiary-container/90">
                        Open the Sheet &amp; Apps Script tab to link your spreadsheet link, create
                        the required headers, and paste your deployed Apps Script Web App URL.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('sheets')}
                      className="px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90 whitespace-nowrap"
                    >
                      Open Setup
                    </button>
                  </div>
                )}

                {/* Recent Bookings & Inquiries */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg">
                  <div className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-md flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-headline text-title-lg text-on-surface">Recent Bookings</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('bookings')}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    {bookings.length === 0 ? (
                      <p className="font-body text-body-md text-on-surface-variant py-6 text-center">
                        No bookings loaded yet. Pull from Google Sheet or wait for new requests.
                      </p>
                    ) : (
                      <div className="divide-y divide-outline-variant/40">
                        {bookings.slice(0, 5).map((booking) => (
                          <div key={booking.id} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-title text-body-md font-semibold text-on-surface truncate">
                                {booking.fullName}{' '}
                                <span className="font-mono text-mono-sm font-normal text-secondary">
                                  {booking.reference}
                                </span>
                              </p>
                              <p className="font-label text-label-sm text-on-surface-variant truncate tabular-nums">
                                {booking.packageTitle} · {booking.travelDate} · {booking.paymentMethod}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 px-2 py-0.5 rounded font-label text-label-sm ${BOOKING_STATUS_BADGES[booking.status]}`}
                            >
                              {booking.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-md flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-headline text-title-lg text-on-surface">
                        Recent Custom Inquiries
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('inquiries')}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    {inquiries.length === 0 ? (
                      <p className="font-body text-body-md text-on-surface-variant py-6 text-center">
                        No custom inquiries loaded yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-outline-variant/40">
                        {inquiries.slice(0, 5).map((inq) => {
                          const status = inq.status ?? 'New';
                          return (
                            <div key={inq.id} className="py-2.5 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="font-title text-body-md font-semibold text-on-surface truncate">
                                  {inq.fullName}{' '}
                                  <span className="font-mono text-mono-sm font-normal text-secondary">
                                    {inq.reference}
                                  </span>
                                </p>
                                <p className="font-label text-label-sm text-on-surface-variant truncate tabular-nums">
                                  {inq.destinations.join(', ')} · {inq.durationDays}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 px-2 py-0.5 rounded font-label text-label-sm ${INQUIRY_STATUS_BADGES[status]}`}
                              >
                                {status}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
                  <div>
                    <h1 className="font-headline text-headline-md text-on-surface">Bookings</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Confirm itineraries, verify Bank of Bhutan (mBOB) journal numbers or cash
                      payments, and add staff notes.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsvTemplate('Bookings', filteredBookings.map(bookingToRow))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline-variant bg-surface-lowest text-on-surface font-label text-label-sm hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        download
                      </span>
                      <span>Export CSV</span>
                    </button>
                    {unsyncedBookings.length > 0 && hasRemoteSheetTarget && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleRequestPushUnsynced}
                        className="px-3 py-2 rounded bg-tertiary text-on-tertiary font-label text-label-sm hover:bg-warm-gold/90 disabled:opacity-50"
                      >
                        Push Local ({unsyncedBookings.length})
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="search"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search reference, traveler, phone, package, or mBOB journal..."
                    className="flex-1 rounded border border-outline-variant bg-surface-lowest px-3.5 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <select
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                    aria-label="Filter bookings by status"
                    className="bp-select rounded border border-outline-variant bg-surface-lowest pl-3.5 pr-10 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="all">All Statuses</option>
                    {BOOKING_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredBookings.length === 0 ? (
                  <div className="rounded-md bg-surface-lowest border border-outline-variant/60 py-12 text-center text-on-surface-variant font-body text-body-md">
                    No bookings match the current filter.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {filteredBookings.map((booking) => {
                      const isEditing = editingBookingId === booking.id;
                      const paymentStatus =
                        booking.paymentStatus ?? getDefaultPaymentStatus(booking);
                      return (
                        <article
                          key={booking.id}
                          className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-md flex flex-col gap-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex flex-col gap-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                                  {booking.reference}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded font-label text-label-sm ${BOOKING_STATUS_BADGES[booking.status]}`}
                                >
                                  {booking.status}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label text-label-sm">
                                  {paymentStatus}
                                </span>
                                {!booking.syncedToSheet && (
                                  <span className="font-label text-label-sm text-secondary">
                                    (Local only)
                                  </span>
                                )}
                              </div>
                              <h3 className="font-headline text-title-lg text-on-surface">
                                {booking.packageTitle}
                              </h3>
                              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                                <span className="font-semibold text-on-surface">
                                  {booking.fullName}
                                </span>{' '}
                                · {booking.email} · {booking.phone}
                              </p>
                              <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                                Date: {booking.travelDate} · {booking.travelersCount}{' '}
                                {booking.travelersCount === 1 ? 'traveler' : 'travelers'} ·{' '}
                                {booking.visitorTier} · {booking.accommodation}
                              </p>
                              <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                                Payment: {booking.paymentMethod}
                                {booking.mbobJournalNo ? ` · Journal: ${booking.mbobJournalNo}` : ''}
                              </p>
                              {booking.specialRequests && (
                                <p className="font-body text-body-md text-on-surface pt-1">
                                  Guest note: {booking.specialRequests}
                                </p>
                              )}
                              {booking.adminNotes && !isEditing && (
                                <p className="font-label text-label-sm text-primary pt-0.5">
                                  Staff note: {booking.adminNotes}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <span className="font-title text-title-md text-primary tabular-nums">
                                {formatPrice(booking.totalPriceBtn, currency)}
                              </span>
                              <button
                                type="button"
                                onClick={() => openBookingEditor(booking)}
                                className="px-3 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container"
                              >
                                {isEditing ? 'Close' : 'Manage'}
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <div className="pt-3 border-t border-outline-variant/50 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface p-3 rounded">
                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-on-surface">
                                  Booking Status
                                </span>
                                <select
                                  value={bookingDraftStatus}
                                  onChange={(e) =>
                                    setBookingDraftStatus(e.target.value as BookingStatus)
                                  }
                                  className="bp-select rounded border border-outline-variant bg-surface-lowest pl-3 pr-9 py-2 text-body-md text-on-surface"
                                >
                                  {BOOKING_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                      {status}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-on-surface">
                                  Payment Status
                                </span>
                                <select
                                  value={bookingDraftPayment}
                                  onChange={(e) =>
                                    setBookingDraftPayment(e.target.value as PaymentStatus)
                                  }
                                  className="bp-select rounded border border-outline-variant bg-surface-lowest pl-3 pr-9 py-2 text-body-md text-on-surface"
                                >
                                  {PAYMENT_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                      {status}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="sm:col-span-2 flex flex-col gap-1">
                                <span className="font-label text-label-sm text-on-surface">
                                  Internal Staff Notes
                                </span>
                                <textarea
                                  rows={2}
                                  value={bookingDraftNotes}
                                  onChange={(e) => setBookingDraftNotes(e.target.value)}
                                  placeholder="Guide assigned, mBOB screenshot verified, permit status..."
                                  className="rounded border border-outline-variant bg-surface-lowest px-3 py-2 text-body-md text-on-surface resize-none"
                                />
                              </label>
                              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleRequestDeleteBooking(booking)}
                                  className="font-label text-label-sm text-error hover:underline disabled:opacity-50"
                                >
                                  Delete Booking
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleRequestSaveBooking(booking)}
                                  className="px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90 disabled:opacity-50"
                                >
                                  {hasRemoteSheetTarget ? 'Save to Sheet' : 'Save Changes'}
                                </button>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'inquiries' && (
              <div className="flex flex-col gap-gutter-md">
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface">
                    Custom Inquiries
                  </h1>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Review bespoke itinerary requests submitted via Plan Your Journey.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="search"
                    value={inquirySearch}
                    onChange={(e) => setInquirySearch(e.target.value)}
                    placeholder="Search reference, name, destination, or notes..."
                    className="flex-1 rounded border border-outline-variant bg-surface-lowest px-3.5 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <select
                    value={inquiryStatusFilter}
                    onChange={(e) => setInquiryStatusFilter(e.target.value)}
                    aria-label="Filter inquiries by status"
                    className="bp-select rounded border border-outline-variant bg-surface-lowest pl-3.5 pr-10 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="all">All Statuses</option>
                    {INQUIRY_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="rounded-md bg-surface-lowest border border-outline-variant/60 py-12 text-center text-on-surface-variant font-body text-body-md">
                    No custom inquiries match the current filter.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {filteredInquiries.map((inq) => {
                      const status = inq.status ?? 'New';
                      const isEditing = editingInquiryId === inq.id;
                      return (
                        <article
                          key={inq.id}
                          className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-md flex flex-col gap-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex flex-col gap-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                                  {inq.reference}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded font-label text-label-sm ${INQUIRY_STATUS_BADGES[status]}`}
                                >
                                  {status}
                                </span>
                                {!inq.syncedToSheet && (
                                  <span className="font-label text-label-sm text-secondary">
                                    (Local only)
                                  </span>
                                )}
                              </div>
                              <h3 className="font-headline text-title-lg text-on-surface">
                                {inq.destinations.join(', ') || 'Custom Bhutan Route'}
                              </h3>
                              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                                <span className="font-semibold text-on-surface">{inq.fullName}</span>{' '}
                                · {inq.email}
                                {inq.phone ? ` · ${inq.phone}` : ''}
                              </p>
                              <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                                Target: {inq.preferredDate} · {inq.durationDays} ·{' '}
                                {inq.travelersCount}{' '}
                                {inq.travelersCount === 1 ? 'traveler' : 'travelers'}
                              </p>
                              {inq.experiences.length > 0 && (
                                <p className="font-label text-label-sm text-on-surface-variant">
                                  Interests: {inq.experiences.join(', ')}
                                </p>
                              )}
                              {inq.notes && (
                                <p className="font-body text-body-md text-on-surface pt-1">
                                  {inq.notes}
                                </p>
                              )}
                              {inq.adminNotes && !isEditing && (
                                <p className="font-label text-label-sm text-primary pt-0.5">
                                  Staff note: {inq.adminNotes}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => openInquiryEditor(inq)}
                              className="px-3 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container shrink-0"
                            >
                              {isEditing ? 'Close' : 'Manage'}
                            </button>
                          </div>

                          {isEditing && (
                            <div className="pt-3 border-t border-outline-variant/50 flex flex-col gap-3 bg-surface p-3 rounded">
                              <label className="flex flex-col gap-1 max-w-xs">
                                <span className="font-label text-label-sm text-on-surface">
                                  Inquiry Status
                                </span>
                                <select
                                  value={inquiryDraftStatus}
                                  onChange={(e) =>
                                    setInquiryDraftStatus(e.target.value as InquiryStatus)
                                  }
                                  className="bp-select rounded border border-outline-variant bg-surface-lowest pl-3 pr-9 py-2 text-body-md text-on-surface"
                                >
                                  {INQUIRY_STATUSES.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-on-surface">
                                  Internal Staff Notes
                                </span>
                                <textarea
                                  rows={2}
                                  value={inquiryDraftNotes}
                                  onChange={(e) => setInquiryDraftNotes(e.target.value)}
                                  placeholder="Quote sent on WhatsApp, waiting for arrival flight details..."
                                  className="rounded border border-outline-variant bg-surface-lowest px-3 py-2 text-body-md text-on-surface resize-none"
                                />
                              </label>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleRequestDeleteInquiry(inq)}
                                  className="font-label text-label-sm text-error hover:underline disabled:opacity-50"
                                >
                                  Delete Inquiry
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleRequestSaveInquiry(inq)}
                                  className="px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90 disabled:opacity-50"
                                >
                                  {hasRemoteSheetTarget ? 'Save to Sheet' : 'Save Changes'}
                                </button>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'pricing' && (
              <form onSubmit={handleSubmitPricing} className="flex flex-col gap-gutter-lg max-w-3xl">
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface">
                    Packages, mBOB &amp; Contact Settings
                  </h1>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Update per-person tour pricing (in Nu.), control package visibility, and edit
                    your Bank of Bhutan (mBOB) and agency contact details.
                  </p>
                </div>

                {pricingError && (
                  <div
                    role="alert"
                    className="px-gutter-md py-2.5 rounded bg-error/10 border border-error/30 text-error font-body text-body-md"
                  >
                    {pricingError}
                  </div>
                )}

                <div className="flex items-center justify-between gap-gutter-md rounded-md bg-surface-container px-gutter-md py-3">
                  <div>
                    <span className="font-title text-body-md font-semibold text-on-surface block">
                      Display Currency
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Reference rate: 1 USD ≈ Nu. {BTN_PER_USD}
                    </span>
                  </div>
                  <div className="inline-flex rounded border border-outline-variant bg-surface-lowest p-0.5">
                    {(['BTN', 'USD'] as const).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setCurrencyDraft(unit)}
                        className={`px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors ${
                          currencyDraft === unit
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {unit === 'BTN' ? 'BTN (Nu.)' : 'USD ($)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-md border border-outline-variant/60 bg-surface-lowest overflow-hidden divide-y divide-outline-variant/40">
                  {packages.map((pkg) => {
                    const numeric = Number(priceDrafts[pkg.id]);
                    const usdApprox =
                      Number.isFinite(numeric) && numeric > 0
                        ? `≈ $${Math.round(numeric / BTN_PER_USD).toLocaleString('en-US')}`
                        : '—';
                    const isVisible = !hiddenDraft.includes(pkg.id);
                    return (
                      <div
                        key={pkg.id}
                        className="px-gutter-md py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="block font-title text-body-md font-semibold text-on-surface truncate">
                            {pkg.title}
                          </span>
                          <span className="block font-label text-label-sm text-on-surface-variant tabular-nums">
                            {pkg.duration} · Default: Nu.{' '}
                            {pkg.defaultPriceBtn.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <label className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isVisible}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setHiddenDraft((prev) => prev.filter((id) => id !== pkg.id));
                                } else {
                                  setHiddenDraft((prev) =>
                                    prev.includes(pkg.id) ? prev : [...prev, pkg.id],
                                  );
                                }
                              }}
                              className="accent-primary w-4 h-4"
                            />
                            <span>Visible</span>
                          </label>
                          <div className="flex items-center gap-1.5">
                            <span className="font-label text-label-sm text-on-surface-variant">
                              Nu.
                            </span>
                            <input
                              type="number"
                              min={1000}
                              max={5000000}
                              step={100}
                              aria-label={`Price in Ngultrum for ${pkg.title}`}
                              value={priceDrafts[pkg.id] ?? ''}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({ ...prev, [pkg.id]: e.target.value }))
                              }
                              className="w-28 rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-md text-on-surface tabular-nums text-right focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                            <span className="font-mono text-mono-sm text-secondary tabular-nums w-16 text-right">
                              {usdApprox}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-md border border-outline-variant/60 bg-surface-lowest p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <h2 className="font-title text-title-md text-on-surface">
                      Bank of Bhutan (mBOB) &amp; Agency Contact
                    </h2>
                    <p className="font-label text-label-sm text-on-surface-variant">
                      Cash payment and Bank of Bhutan (mBOB) transfers only.
                    </p>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface">
                      mBOB Account Name
                    </span>
                    <input
                      type="text"
                      value={accountNameDraft}
                      onChange={(e) => setAccountNameDraft(e.target.value)}
                      className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface">
                      mBOB Account Number
                    </span>
                    <input
                      type="text"
                      value={accountNumberDraft}
                      onChange={(e) => setAccountNumberDraft(e.target.value)}
                      className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md font-mono text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="sm:col-span-2 flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface">
                      Bank &amp; Branch
                    </span>
                    <input
                      type="text"
                      value={branchDraft}
                      onChange={(e) => setBranchDraft(e.target.value)}
                      className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface">Agency Email</span>
                    <input
                      type="email"
                      value={contactEmailDraft}
                      onChange={(e) => setContactEmailDraft(e.target.value)}
                      className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface">
                      Agency Phone / WhatsApp
                    </span>
                    <input
                      type="tel"
                      value={contactPhoneDraft}
                      onChange={(e) => setContactPhoneDraft(e.target.value)}
                      className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRequestResetCatalog}
                    className="font-label text-label-sm text-secondary hover:text-primary hover:underline disabled:opacity-50"
                  >
                    Reset to Defaults
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 disabled:opacity-50 transition-colors"
                  >
                    {hasRemoteSheetTarget ? 'Save & Sync to Sheet' : 'Save Settings'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'sheets' && (
              <AdminSheetSetupTab
                isAuthenticated={isAuthenticated}
                hasGoogleToken={isGoogleAuthorized}
                signingIn={signingIn}
                busy={busy}
                config={sheetConfig}
                sheetSummary={sheetSummary}
                packages={packages}
                pricesById={pricesById}
                hiddenPackageIds={hiddenPackageIds}
                settings={agencySettings}
                onGoogleSignIn={() => void handleStartGoogleSignIn()}
                onSaveSpreadsheetId={(spreadsheetId) =>
                  onUpdateSheetConfig({ spreadsheetId })
                }
                onInspectSpreadsheet={handleInspectSheet}
                onRequestCreateSpreadsheet={handleRequestCreateSpreadsheet}
                onRequestInitializeHeaders={handleRequestInitializeHeaders}
                onPullFromSheet={handlePullFromSheet}
                onSaveScriptUrl={(scriptUrl) => {
                  onUpdateSheetConfig({ scriptUrl });
                  onNotify(
                    scriptUrl
                      ? 'Apps Script Web App URL saved.'
                      : 'Apps Script Web App URL cleared.',
                  );
                }}
              />
            )}
          </main>
        </div>
      )}

      <ConfirmDialog
        dialog={confirmDialog}
        busy={busy}
        onCancel={() => setConfirmDialog(null)}
        onProceed={() => void handleProceedConfirm()}
      />
    </div>
  );
}
