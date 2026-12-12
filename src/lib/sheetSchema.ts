import { DEFAULT_MBOB_DETAILS } from '../data/travelData';
import type {
  AccommodationTier,
  AgencySettings,
  Booking,
  BookingStatus,
  Currency,
  Inquiry,
  InquiryStatus,
  PaymentMethod,
  PaymentStatus,
  TourPackage,
  VisitorTier,
} from '../types/travel';

export const DEFAULT_GOOGLE_SHEET_ID = '1Q1R_ispZQgTVTdRAIlRUVPpXfXasCQNrF79QB7jjBts';
export const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzgHvZfd73H_Gw6oBcRw64ZcnLSzJ6n3XPrJCIYn20bv8zB_gprgizYnsdv2dCwRSk_WQ/exec';
export const DEFAULT_CONTACT_EMAIL = 'hello@travelbeyondpeaks.bt';
export const DEFAULT_CONTACT_PHONE = '+975 7 251 000';

export const DEFAULT_AGENCY_SETTINGS: AgencySettings = {
  mbob: { ...DEFAULT_MBOB_DETAILS },
  currency: 'BTN',
  contactEmail: DEFAULT_CONTACT_EMAIL,
  contactPhone: DEFAULT_CONTACT_PHONE,
};

export type SheetTabName = 'Bookings' | 'Inquiries' | 'Packages' | 'Settings';

export interface SheetTabDefinition {
  name: SheetTabName;
  description: string;
  headers: readonly string[];
}

export const BOOKING_STATUSES: readonly BookingStatus[] = [
  'Pending Confirmation',
  'Confirmed',
  'Completed',
  'Cancelled',
];

export const PAYMENT_STATUSES: readonly PaymentStatus[] = [
  'Unpaid',
  'mBOB Submitted',
  'Verified Paid',
  'Cash Pending',
  'Refunded',
];

export const INQUIRY_STATUSES: readonly InquiryStatus[] = [
  'New',
  'Contacted',
  'Quoted',
  'Booked',
  'Archived',
];

export const SHEET_SCHEMA: readonly SheetTabDefinition[] = [
  {
    name: 'Bookings',
    description: 'Stores every tour booking request, payment method (mBOB or Cash), verification state, and staff notes.',
    headers: [
      'id',
      'reference',
      'createdAt',
      'status',
      'paymentStatus',
      'packageId',
      'packageTitle',
      'duration',
      'travelDate',
      'travelersCount',
      'fullName',
      'email',
      'phone',
      'visitorTier',
      'accommodation',
      'paymentMethod',
      'mbobJournalNo',
      'unitPriceBtn',
      'totalPriceBtn',
      'specialRequests',
      'adminNotes',
    ],
  },
  {
    name: 'Inquiries',
    description: 'Captures custom itinerary inquiries sent from the Plan Your Journey form.',
    headers: [
      'id',
      'reference',
      'createdAt',
      'status',
      'fullName',
      'email',
      'phone',
      'preferredDate',
      'durationDays',
      'travelersCount',
      'destinations',
      'experiences',
      'notes',
      'adminNotes',
    ],
  },
  {
    name: 'Packages',
    description: 'Controls live per-person prices (in BTN / Nu.) and visibility of each tour package on the website.',
    headers: [
      'id',
      'title',
      'locationLabel',
      'category',
      'duration',
      'days',
      'priceBtn',
      'active',
      'updatedAt',
    ],
  },
  {
    name: 'Settings',
    description: 'Key-value agency settings for Bank of Bhutan (mBOB) transfer details, default currency, and contact info.',
    headers: ['key', 'value', 'updatedAt'],
  },
] as const;

export function getTabHeaders(tabName: SheetTabName): readonly string[] {
  return SHEET_SCHEMA.find((tab) => tab.name === tabName)?.headers ?? [];
}

/**
 * Extracts and validates a Google Spreadsheet ID from either a full Google Sheets URL
 * or a raw spreadsheet ID. Returns empty string if invalid.
 */
export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  if (/^[a-zA-Z0-9_-]{20,120}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    if (parsed.hostname !== 'docs.google.com') return '';
    const match = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{20,120})/);
    return match ? match[1] : '';
  } catch {
    return '';
  }
}

export function buildSpreadsheetUrl(spreadsheetId: string): string {
  const safeId = extractSpreadsheetId(spreadsheetId);
  if (!safeId) return '';
  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(safeId)}/edit`;
}

/**
 * Strictly validates that a webhook URL points to a deployed Google Apps Script Web App (/exec).
 */
export function isValidAppsScriptUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname !== 'script.google.com') return false;
    return /^\/macros\/s\/[A-Za-z0-9_-]{10,200}\/exec$/.test(parsed.pathname);
  } catch {
    return false;
  }
}

/**
 * Prevents spreadsheet formula injection when exporting CSV or writing text cells.
 */
export function sanitizeSheetCell(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null) return '';
  const text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    return `'${text}`;
  }
  return text;
}

/**
 * Strips the single formula-guard apostrophe added on write if returned raw.
 */
function stripGuardQuote(value: unknown): string {
  const text = value === undefined || value === null ? '' : String(value).trim();
  if (text.length > 1 && text.startsWith("'") && /^[=+\-@\t\r]/.test(text.slice(1))) {
    return text.slice(1);
  }
  return text;
}

export function columnNumberToLetter(colCount: number): string {
  let num = colCount;
  let letters = '';
  while (num > 0) {
    const remainder = (num - 1) % 26;
    letters = String.fromCharCode(65 + remainder) + letters;
    num = Math.floor((num - 1) / 26);
  }
  return letters || 'A';
}

export function getDefaultPaymentStatus(booking: Pick<Booking, 'paymentMethod' | 'mbobJournalNo'>): PaymentStatus {
  if (booking.paymentMethod === 'mBOB (Bank of Bhutan)') {
    return booking.mbobJournalNo ? 'mBOB Submitted' : 'Unpaid';
  }
  return 'Cash Pending';
}

export function bookingToRow(booking: Booking): string[] {
  const paymentStatus = booking.paymentStatus ?? getDefaultPaymentStatus(booking);
  return [
    sanitizeSheetCell(booking.id),
    sanitizeSheetCell(booking.reference),
    sanitizeSheetCell(booking.createdAt),
    sanitizeSheetCell(booking.status),
    sanitizeSheetCell(paymentStatus),
    sanitizeSheetCell(booking.packageId),
    sanitizeSheetCell(booking.packageTitle),
    sanitizeSheetCell(booking.duration),
    sanitizeSheetCell(booking.travelDate),
    String(Math.max(1, Math.round(booking.travelersCount || 1))),
    sanitizeSheetCell(booking.fullName),
    sanitizeSheetCell(booking.email),
    sanitizeSheetCell(booking.phone),
    sanitizeSheetCell(booking.visitorTier),
    sanitizeSheetCell(booking.accommodation),
    sanitizeSheetCell(booking.paymentMethod),
    sanitizeSheetCell(booking.mbobJournalNo ?? ''),
    String(Math.max(0, Math.round(booking.unitPriceBtn || 0))),
    String(Math.max(0, Math.round(booking.totalPriceBtn || 0))),
    sanitizeSheetCell(booking.specialRequests),
    sanitizeSheetCell(booking.adminNotes ?? ''),
  ];
}

function asEnum<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

const VISITOR_TIERS: readonly VisitorTier[] = [
  'International',
  'Regional (India/BD/MV)',
  'Domestic (Bhutanese)',
];

const ACCOMMODATION_TIERS: readonly AccommodationTier[] = [
  'Standard Boutique',
  'Heritage 4-Star',
  'Luxury Lodge',
];

const PAYMENT_METHODS: readonly PaymentMethod[] = ['mBOB (Bank of Bhutan)', 'Cash'];

export function rowToBooking(row: unknown[], headerIndex: Map<string, number>): Booking | null {
  const read = (key: string): string => {
    const idx = headerIndex.get(key);
    return idx !== undefined ? stripGuardQuote(row[idx]) : '';
  };

  const id = read('id');
  const reference = read('reference');
  const fullName = read('fullName');
  if (!id && !reference && !fullName) return null;

  const paymentMethod = asEnum(read('paymentMethod'), PAYMENT_METHODS, 'Cash');
  const mbobJournalNo = read('mbobJournalNo') || undefined;
  const parsedTravelers = Number(read('travelersCount'));
  const parsedUnit = Number(read('unitPriceBtn'));
  const parsedTotal = Number(read('totalPriceBtn'));

  return {
    id: id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    reference: reference || 'BP-SHEET',
    createdAt: read('createdAt') || new Date().toISOString(),
    status: asEnum(read('status'), BOOKING_STATUSES, 'Pending Confirmation'),
    paymentStatus: asEnum(
      read('paymentStatus'),
      PAYMENT_STATUSES,
      getDefaultPaymentStatus({ paymentMethod, mbobJournalNo }),
    ),
    packageId: read('packageId'),
    packageTitle: read('packageTitle') || 'Custom Tour Package',
    duration: read('duration'),
    travelDate: read('travelDate'),
    travelersCount: Number.isFinite(parsedTravelers) && parsedTravelers > 0 ? Math.round(parsedTravelers) : 1,
    fullName: fullName || 'Guest Traveler',
    email: read('email'),
    phone: read('phone'),
    visitorTier: asEnum(read('visitorTier'), VISITOR_TIERS, 'International'),
    accommodation: asEnum(read('accommodation'), ACCOMMODATION_TIERS, 'Standard Boutique'),
    paymentMethod,
    mbobJournalNo,
    unitPriceBtn: Number.isFinite(parsedUnit) && parsedUnit >= 0 ? Math.round(parsedUnit) : 0,
    totalPriceBtn: Number.isFinite(parsedTotal) && parsedTotal >= 0 ? Math.round(parsedTotal) : 0,
    specialRequests: read('specialRequests'),
    adminNotes: read('adminNotes') || undefined,
    syncedToSheet: true,
  };
}

export function inquiryToRow(inquiry: Inquiry): string[] {
  return [
    sanitizeSheetCell(inquiry.id),
    sanitizeSheetCell(inquiry.reference),
    sanitizeSheetCell(inquiry.createdAt),
    sanitizeSheetCell(inquiry.status ?? 'New'),
    sanitizeSheetCell(inquiry.fullName),
    sanitizeSheetCell(inquiry.email),
    sanitizeSheetCell(inquiry.phone),
    sanitizeSheetCell(inquiry.preferredDate),
    sanitizeSheetCell(inquiry.durationDays),
    String(Math.max(1, Math.round(inquiry.travelersCount || 1))),
    sanitizeSheetCell(inquiry.destinations.join(', ')),
    sanitizeSheetCell(inquiry.experiences.join(', ')),
    sanitizeSheetCell(inquiry.notes),
    sanitizeSheetCell(inquiry.adminNotes ?? ''),
  ];
}

export function rowToInquiry(row: unknown[], headerIndex: Map<string, number>): Inquiry | null {
  const read = (key: string): string => {
    const idx = headerIndex.get(key);
    return idx !== undefined ? stripGuardQuote(row[idx]) : '';
  };

  const id = read('id');
  const reference = read('reference');
  const fullName = read('fullName');
  if (!id && !reference && !fullName) return null;

  const parsedTravelers = Number(read('travelersCount'));
  const splitList = (raw: string): string[] =>
    raw
      ? raw
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  return {
    id: id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    reference: reference || 'INQ-SHEET',
    createdAt: read('createdAt') || new Date().toISOString(),
    status: asEnum(read('status'), INQUIRY_STATUSES, 'New'),
    fullName: fullName || 'Guest Traveler',
    email: read('email'),
    phone: read('phone'),
    preferredDate: read('preferredDate'),
    durationDays: read('durationDays') || '5–7 Days',
    travelersCount: Number.isFinite(parsedTravelers) && parsedTravelers > 0 ? Math.round(parsedTravelers) : 1,
    destinations: splitList(read('destinations')),
    experiences: splitList(read('experiences')),
    notes: read('notes'),
    adminNotes: read('adminNotes') || undefined,
    syncedToSheet: true,
  };
}

export function buildPackageRows(
  packages: TourPackage[],
  pricesById: Record<string, number>,
  hiddenPackageIds: string[],
): string[][] {
  const now = new Date().toISOString();
  return packages.map((pkg) => [
    sanitizeSheetCell(pkg.id),
    sanitizeSheetCell(pkg.title),
    sanitizeSheetCell(pkg.locationLabel),
    sanitizeSheetCell(pkg.category),
    sanitizeSheetCell(pkg.duration),
    String(pkg.days),
    String(Math.round(pricesById[pkg.id] ?? pkg.defaultPriceBtn)),
    hiddenPackageIds.includes(pkg.id) ? 'FALSE' : 'TRUE',
    now,
  ]);
}

export function parsePackageRows(
  values: unknown[][] | undefined,
  packages: TourPackage[],
  fallbackPrices: Record<string, number>,
  fallbackHidden: string[],
): { pricesById: Record<string, number>; hiddenPackageIds: string[] } {
  if (!values || values.length < 2) {
    return { pricesById: { ...fallbackPrices }, hiddenPackageIds: [...fallbackHidden] };
  }
  const headerIndex = buildHeaderIndex(values[0]);
  const validIds = new Set(packages.map((p) => p.id));
  const nextPrices: Record<string, number> = { ...fallbackPrices };
  const hiddenSet = new Set<string>(fallbackHidden);

  for (const row of values.slice(1)) {
    const idIdx = headerIndex.get('id');
    const priceIdx = headerIndex.get('priceBtn');
    const activeIdx = headerIndex.get('active');
    const id = idIdx !== undefined ? stripGuardQuote(row[idIdx]) : '';
    if (!id || !validIds.has(id)) continue;

    if (priceIdx !== undefined) {
      const price = Number(stripGuardQuote(row[priceIdx]));
      if (Number.isFinite(price) && price >= 1000 && price <= 5000000) {
        nextPrices[id] = Math.round(price);
      }
    }
    if (activeIdx !== undefined) {
      const rawActive = stripGuardQuote(row[activeIdx]).toLowerCase();
      if (rawActive === 'false' || rawActive === '0' || rawActive === 'no') {
        hiddenSet.add(id);
      } else if (rawActive === 'true' || rawActive === '1' || rawActive === 'yes') {
        hiddenSet.delete(id);
      }
    }
  }

  return { pricesById: nextPrices, hiddenPackageIds: Array.from(hiddenSet) };
}

export function buildSettingsRows(settings: AgencySettings): string[][] {
  const now = new Date().toISOString();
  const entries: [string, string][] = [
    ['brand_name', 'Travel Beyond Peaks'],
    ['mbob_account_name', settings.mbob.accountName],
    ['mbob_account_number', settings.mbob.accountNumber],
    ['mbob_branch', settings.mbob.branch],
    ['default_currency', settings.currency],
    ['agency_email', settings.contactEmail],
    ['agency_phone', settings.contactPhone],
  ];
  return entries.map(([key, value]) => [key, sanitizeSheetCell(value), now]);
}

export function parseSettingsRows(
  values: unknown[][] | undefined,
  fallback: AgencySettings,
): AgencySettings {
  if (!values || values.length < 2) return fallback;
  const headerIndex = buildHeaderIndex(values[0]);
  const keyIdx = headerIndex.get('key');
  const valIdx = headerIndex.get('value');
  if (keyIdx === undefined || valIdx === undefined) return fallback;

  const map = new Map<string, string>();
  for (const row of values.slice(1)) {
    const k = stripGuardQuote(row[keyIdx]);
    const v = stripGuardQuote(row[valIdx]);
    if (k) map.set(k, v);
  }

  const currencyRaw = map.get('default_currency');
  const currency: Currency =
    currencyRaw === 'USD' ? 'USD' : currencyRaw === 'BTN' ? 'BTN' : fallback.currency;

  return {
    mbob: {
      accountName: map.get('mbob_account_name') || fallback.mbob.accountName,
      accountNumber: map.get('mbob_account_number') || fallback.mbob.accountNumber,
      branch: map.get('mbob_branch') || fallback.mbob.branch,
    },
    currency,
    contactEmail: map.get('agency_email') || fallback.contactEmail,
    contactPhone: map.get('agency_phone') || fallback.contactPhone,
  };
}

export function buildHeaderIndex(headerRow: unknown[]): Map<string, number> {
  const map = new Map<string, number>();
  headerRow.forEach((cell, index) => {
    const key = stripGuardQuote(cell);
    if (key) map.set(key, index);
  });
  return map;
}

export function downloadCsvTemplate(tabName: SheetTabName, seedRows: string[][] = []): void {
  const headers = getTabHeaders(tabName);
  const escapeCsv = (value: string): string => {
    const safe = sanitizeSheetCell(value);
    if (/[",\r\n]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  };
  const lines = [headers.map(escapeCsv).join(','), ...seedRows.map((row) => row.map(escapeCsv).join(','))];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `TravelBeyondPeaks_${tabName}_Template.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
