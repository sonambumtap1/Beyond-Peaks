import type {
  AgencySettings,
  Booking,
  Inquiry,
  TourPackage,
} from '../types/travel';
import {
  buildHeaderIndex,
  buildPackageRows,
  buildSettingsRows,
  isValidAppsScriptUrl,
  parsePackageRows,
  parseSettingsRows,
  rowToBooking,
  rowToInquiry,
} from './sheetSchema';

interface ScriptResponseBase {
  ok: boolean;
  error?: string;
  title?: string;
}

function assertValidScriptUrl(scriptUrl: string): string {
  const trimmed = scriptUrl.trim();
  if (!isValidAppsScriptUrl(trimmed)) {
    throw new Error(
      'Enter a valid Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec).',
    );
  }
  return trimmed;
}

async function postToScript<T extends ScriptResponseBase>(
  scriptUrl: string,
  body: Record<string, unknown>,
): Promise<T> {
  const safeUrl = assertValidScriptUrl(scriptUrl);
  // Use text/plain to stay within CORS simple-request rules supported by Apps Script Web Apps.
  const response = await fetch(safeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => null)) as T | null;
  if (!response.ok || !data) {
    throw new Error('Could not reach the Google Apps Script Web App.');
  }
  if (!data.ok) {
    throw new Error(data.error || 'Apps Script rejected the request.');
  }
  return data;
}

export async function checkAppsScriptHealth(scriptUrl: string): Promise<{ title: string }> {
  const safeUrl = assertValidScriptUrl(scriptUrl);
  const response = await fetch(`${safeUrl}?action=health`);
  const data = (await response.json().catch(() => null)) as ScriptResponseBase | null;
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || 'Apps Script test failed. Verify "Who has access" is set to Anyone.');
  }
  return { title: data.title || 'Connected Google Sheet' };
}

export async function fetchPublicConfigFromScript(
  scriptUrl: string,
  packages: TourPackage[],
  fallbackPrices: Record<string, number>,
  fallbackHidden: string[],
  fallbackSettings: AgencySettings,
): Promise<{
  title: string;
  pricesById: Record<string, number>;
  hiddenPackageIds: string[];
  settings: AgencySettings;
}> {
  const safeUrl = assertValidScriptUrl(scriptUrl);
  const response = await fetch(`${safeUrl}?action=publicConfig`);
  const data = (await response.json().catch(() => null)) as
    | (ScriptResponseBase & { packages?: unknown[][]; settings?: unknown[][] })
    | null;
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || 'Could not load public pricing from Google Sheet.');
  }
  const { pricesById, hiddenPackageIds } = parsePackageRows(
    data.packages,
    packages,
    fallbackPrices,
    fallbackHidden,
  );
  const settings = parseSettingsRows(data.settings, fallbackSettings);
  return {
    title: data.title || 'Connected Google Sheet',
    pricesById,
    hiddenPackageIds,
    settings,
  };
}

export async function submitBookingViaScript(
  scriptUrl: string,
  booking: Booking,
): Promise<void> {
  await postToScript(scriptUrl, {
    action: 'createBooking',
    payload: booking,
  });
}

export async function submitInquiryViaScript(
  scriptUrl: string,
  inquiry: Inquiry,
): Promise<void> {
  await postToScript(scriptUrl, {
    action: 'createInquiry',
    payload: inquiry,
  });
}

export async function fetchAdminDataViaScript(
  scriptUrl: string,
  adminSecret: string,
  packages: TourPackage[],
  fallbackPrices: Record<string, number>,
  fallbackHidden: string[],
  fallbackSettings: AgencySettings,
): Promise<{
  title: string;
  bookings: Booking[];
  inquiries: Inquiry[];
  pricesById: Record<string, number>;
  hiddenPackageIds: string[];
  settings: AgencySettings;
}> {
  const data = await postToScript<
    ScriptResponseBase & {
      bookings?: unknown[][];
      inquiries?: unknown[][];
      packages?: unknown[][];
      settings?: unknown[][];
    }
  >(scriptUrl, {
    action: 'listAdminData',
    adminSecret,
  });

  const bookingValues = data.bookings ?? [];
  const bookings: Booking[] =
    bookingValues.length > 1
      ? bookingValues
          .slice(1)
          .map((row) => rowToBooking(row, buildHeaderIndex(bookingValues[0])))
          .filter((item): item is Booking => item !== null)
          .reverse()
      : [];

  const inquiryValues = data.inquiries ?? [];
  const inquiries: Inquiry[] =
    inquiryValues.length > 1
      ? inquiryValues
          .slice(1)
          .map((row) => rowToInquiry(row, buildHeaderIndex(inquiryValues[0])))
          .filter((item): item is Inquiry => item !== null)
          .reverse()
      : [];

  const { pricesById, hiddenPackageIds } = parsePackageRows(
    data.packages,
    packages,
    fallbackPrices,
    fallbackHidden,
  );
  const settings = parseSettingsRows(data.settings, fallbackSettings);

  return {
    title: data.title || 'Connected Google Sheet',
    bookings,
    inquiries,
    pricesById,
    hiddenPackageIds,
    settings,
  };
}

export async function updateBookingViaScript(
  scriptUrl: string,
  adminSecret: string,
  booking: Booking,
): Promise<void> {
  await postToScript(scriptUrl, {
    action: 'updateBooking',
    adminSecret,
    payload: {
      id: booking.id,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      adminNotes: booking.adminNotes ?? '',
    },
  });
}

export async function deleteBookingViaScript(
  scriptUrl: string,
  adminSecret: string,
  bookingId: string,
): Promise<void> {
  await postToScript(scriptUrl, {
    action: 'deleteBooking',
    adminSecret,
    payload: { id: bookingId },
  });
}

export async function updateInquiryViaScript(
  scriptUrl: string,
  adminSecret: string,
  inquiry: Inquiry,
): Promise<void> {
  await postToScript(scriptUrl, {
    action: 'updateInquiry',
    adminSecret,
    payload: {
      id: inquiry.id,
      status: inquiry.status ?? 'New',
      adminNotes: inquiry.adminNotes ?? '',
    },
  });
}

export async function deleteInquiryViaScript(
  scriptUrl: string,
  adminSecret: string,
  inquiryId: string,
): Promise<void> {
  await postToScript(scriptUrl, {
    action: 'deleteInquiry',
    adminSecret,
    payload: { id: inquiryId },
  });
}

export async function savePricingAndSettingsViaScript(
  scriptUrl: string,
  adminSecret: string,
  packages: TourPackage[],
  pricesById: Record<string, number>,
  hiddenPackageIds: string[],
  settings: AgencySettings,
): Promise<void> {
  await postToScript(scriptUrl, {
    action: 'savePricingAndSettings',
    adminSecret,
    payload: {
      packageRows: buildPackageRows(packages, pricesById, hiddenPackageIds),
      settingsRows: buildSettingsRows(settings),
    },
  });
}
