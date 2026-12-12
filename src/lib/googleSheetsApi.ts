import type {
  AgencySettings,
  Booking,
  Inquiry,
  TourPackage,
} from '../types/travel';
import {
  bookingToRow,
  buildHeaderIndex,
  buildPackageRows,
  buildSettingsRows,
  columnNumberToLetter,
  extractSpreadsheetId,
  inquiryToRow,
  parsePackageRows,
  parseSettingsRows,
  rowToBooking,
  rowToInquiry,
  SHEET_SCHEMA,
  type SheetTabName,
} from './sheetSchema';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

interface RawSheetMetadata {
  spreadsheetId: string;
  properties?: { title?: string };
  sheets?: Array<{
    properties?: {
      sheetId?: number;
      title?: string;
      gridProperties?: { rowCount?: number; columnCount?: number };
    };
  }>;
}

export interface SpreadsheetSummary {
  spreadsheetId: string;
  title: string;
  existingTabs: string[];
  sheetIdsByName: Record<string, number>;
  missingTabs: SheetTabName[];
}

export interface PulledSheetData {
  title: string;
  bookings: Booking[];
  inquiries: Inquiry[];
  pricesById: Record<string, number>;
  hiddenPackageIds: string[];
  settings: AgencySettings;
}

async function sheetsFetch<T>(
  url: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  if (!accessToken) {
    throw new Error('Please sign in with Google to connect to Google Sheets.');
  }
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  if (response.status === 401) {
    throw new Error('Your Google session expired. Please sign in with Google again.');
  }
  if (response.status === 403) {
    throw new Error(
      'Permission denied for this spreadsheet. Make sure your signed-in Google account has Editor access.',
    );
  }
  if (response.status === 404) {
    throw new Error('Spreadsheet not found. Double-check the pasted Google Sheet link.');
  }

  const data = (await response.json().catch(() => ({}))) as {
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(data.error?.message || `Google Sheets request failed (${response.status}).`);
  }

  return data as T;
}

function requireValidId(input: string): string {
  const id = extractSpreadsheetId(input);
  if (!id) {
    throw new Error('Please enter a valid Google Sheets link or spreadsheet ID.');
  }
  return id;
}

function summarizeMetadata(meta: RawSheetMetadata): SpreadsheetSummary {
  const existingTabs: string[] = [];
  const sheetIdsByName: Record<string, number> = {};
  for (const sheet of meta.sheets ?? []) {
    const title = sheet.properties?.title;
    const sheetId = sheet.properties?.sheetId;
    if (title) {
      existingTabs.push(title);
      if (typeof sheetId === 'number') {
        sheetIdsByName[title] = sheetId;
      }
    }
  }
  const existingSet = new Set(existingTabs);
  const missingTabs = SHEET_SCHEMA.map((tab) => tab.name).filter((name) => !existingSet.has(name));

  return {
    spreadsheetId: meta.spreadsheetId,
    title: meta.properties?.title || 'Untitled Spreadsheet',
    existingTabs,
    sheetIdsByName,
    missingTabs,
  };
}

function buildHeaderFormatRequests(sheetIdsByName: Record<string, number>): object[] {
  const requests: object[] = [];
  for (const tab of SHEET_SCHEMA) {
    const sheetId = sheetIdsByName[tab.name];
    if (typeof sheetId !== 'number') continue;
    requests.push(
      {
        repeatCell: {
          range: {
            sheetId,
            startRowIndex: 0,
            endRowIndex: 1,
            startColumnIndex: 0,
            endColumnIndex: tab.headers.length,
          },
          cell: {
            userEnteredFormat: {
              backgroundColor: { red: 0.09, green: 0.294, blue: 0.227 }, // Forest Green #174B3A
              verticalAlignment: 'MIDDLE',
              textFormat: {
                foregroundColor: { red: 1, green: 1, blue: 1 },
                bold: true,
                fontSize: 10,
              },
            },
          },
          fields:
            'userEnteredFormat(backgroundColor,textFormat,verticalAlignment)',
        },
      },
      {
        updateSheetProperties: {
          properties: {
            sheetId,
            gridProperties: { frozenRowCount: 1 },
          },
          fields: 'gridProperties.frozenRowCount',
        },
      },
    );
  }
  return requests;
}

export async function inspectSpreadsheet(
  accessToken: string,
  spreadsheetIdOrUrl: string,
): Promise<SpreadsheetSummary> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  const fields = encodeURIComponent(
    'spreadsheetId,properties.title,sheets.properties(sheetId,title,gridProperties)',
  );
  const meta = await sheetsFetch<RawSheetMetadata>(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=${fields}`,
    accessToken,
  );
  return summarizeMetadata(meta);
}

export async function createNewSpreadsheet(
  accessToken: string,
  title: string,
  packages: TourPackage[],
  pricesById: Record<string, number>,
  hiddenPackageIds: string[],
  settings: AgencySettings,
): Promise<SpreadsheetSummary> {
  const cleanTitle = title.trim() || 'Travel Beyond Peaks — Backend Database';
  const created = await sheetsFetch<RawSheetMetadata>(SHEETS_API_BASE, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title: cleanTitle },
      sheets: SHEET_SCHEMA.map((tab, index) => ({
        properties: {
          title: tab.name,
          index,
          gridProperties: {
            frozenRowCount: 1,
            columnCount: Math.max(tab.headers.length, 6),
          },
        },
      })),
    }),
  });

  return initializeSpreadsheetHeaders(
    accessToken,
    created.spreadsheetId,
    packages,
    pricesById,
    hiddenPackageIds,
    settings,
  );
}

export async function initializeSpreadsheetHeaders(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  packages: TourPackage[],
  pricesById: Record<string, number>,
  hiddenPackageIds: string[],
  settings: AgencySettings,
): Promise<SpreadsheetSummary> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  let summary = await inspectSpreadsheet(accessToken, spreadsheetId);

  if (summary.missingTabs.length > 0) {
    await sheetsFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          requests: summary.missingTabs.map((tabName) => {
            const headers = SHEET_SCHEMA.find((t) => t.name === tabName)?.headers ?? [];
            return {
              addSheet: {
                properties: {
                  title: tabName,
                  gridProperties: {
                    frozenRowCount: 1,
                    columnCount: Math.max(headers.length, 6),
                  },
                },
              },
            };
          }),
        }),
      },
    );
    summary = await inspectSpreadsheet(accessToken, spreadsheetId);
  }

  // Inspect first 2 rows of each required tab so existing data is never overwritten.
  const rangesQuery = SHEET_SCHEMA.map(
    (tab) =>
      `ranges=${encodeURIComponent(`'${tab.name}'!A1:${columnNumberToLetter(tab.headers.length)}2`)}`,
  ).join('&');

  const existingPreview = await sheetsFetch<{
    valueRanges?: Array<{ range?: string; values?: unknown[][] }>;
  }>(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchGet?${rangesQuery}`, accessToken);

  const updates: Array<{ range: string; values: string[][] }> = [];
  SHEET_SCHEMA.forEach((tab, index) => {
    const existingValues = existingPreview.valueRanges?.[index]?.values ?? [];
    const headerRow = existingValues[0] ?? [];
    const hasHeader = headerRow.some((cell) => String(cell ?? '').trim().length > 0);
    const hasDataRow = (existingValues[1] ?? []).some((cell) => String(cell ?? '').trim().length > 0);
    const endCol = columnNumberToLetter(tab.headers.length);

    if (!hasHeader) {
      updates.push({
        range: `'${tab.name}'!A1:${endCol}1`,
        values: [[...tab.headers]],
      });
    }
    if (tab.name === 'Packages' && !hasDataRow) {
      const rows = buildPackageRows(packages, pricesById, hiddenPackageIds);
      updates.push({
        range: `'Packages'!A2:${endCol}${rows.length + 1}`,
        values: rows,
      });
    }
    if (tab.name === 'Settings' && !hasDataRow) {
      const rows = buildSettingsRows(settings);
      updates.push({
        range: `'Settings'!A2:${endCol}${rows.length + 1}`,
        values: rows,
      });
    }
  });

  if (updates.length > 0) {
    await sheetsFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'USER_ENTERED',
          data: updates,
        }),
      },
    );
  }

  const formatRequests = buildHeaderFormatRequests(summary.sheetIdsByName);
  if (formatRequests.length > 0) {
    await sheetsFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ requests: formatRequests }),
      },
    );
  }

  return summary;
}

export async function fetchAllSheetData(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  packages: TourPackage[],
  fallbackPrices: Record<string, number>,
  fallbackHidden: string[],
  fallbackSettings: AgencySettings,
): Promise<PulledSheetData> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  const summary = await inspectSpreadsheet(accessToken, spreadsheetId);
  const presentTabs = SHEET_SCHEMA.map((t) => t.name).filter((name) =>
    summary.existingTabs.includes(name),
  );

  if (presentTabs.length === 0) {
    throw new Error(
      'None of the required tabs (Bookings, Inquiries, Packages, Settings) exist yet. Click "Create Tabs & Headers" first.',
    );
  }

  const rangesQuery = presentTabs
    .map((name) => {
      const tab = SHEET_SCHEMA.find((t) => t.name === name)!;
      return `ranges=${encodeURIComponent(`'${name}'!A:${columnNumberToLetter(tab.headers.length)}`)}`;
    })
    .join('&');

  const result = await sheetsFetch<{
    valueRanges?: Array<{ values?: unknown[][] }>;
  }>(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchGet?${rangesQuery}`,
    accessToken,
  );

  const valuesByTab = new Map<SheetTabName, unknown[][]>();
  presentTabs.forEach((name, idx) => {
    valuesByTab.set(name, result.valueRanges?.[idx]?.values ?? []);
  });

  const bookingValues = valuesByTab.get('Bookings') ?? [];
  const bookings: Booking[] =
    bookingValues.length > 1
      ? bookingValues
          .slice(1)
          .map((row) => rowToBooking(row, buildHeaderIndex(bookingValues[0])))
          .filter((item): item is Booking => item !== null)
          .reverse()
      : [];

  const inquiryValues = valuesByTab.get('Inquiries') ?? [];
  const inquiries: Inquiry[] =
    inquiryValues.length > 1
      ? inquiryValues
          .slice(1)
          .map((row) => rowToInquiry(row, buildHeaderIndex(inquiryValues[0])))
          .filter((item): item is Inquiry => item !== null)
          .reverse()
      : [];

  const { pricesById, hiddenPackageIds } = parsePackageRows(
    valuesByTab.get('Packages'),
    packages,
    fallbackPrices,
    fallbackHidden,
  );

  const settings = parseSettingsRows(valuesByTab.get('Settings'), fallbackSettings);

  return {
    title: summary.title,
    bookings,
    inquiries,
    pricesById,
    hiddenPackageIds,
    settings,
  };
}

async function findRowNumberById(
  accessToken: string,
  spreadsheetId: string,
  tabName: SheetTabName,
  id: string,
): Promise<number> {
  const res = await sheetsFetch<{ values?: unknown[][] }>(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`'${tabName}'!A:A`)}`,
    accessToken,
  );
  const rows = res.values ?? [];
  for (let i = 1; i < rows.length; i += 1) {
    if (String(rows[i]?.[0] ?? '').trim() === id.trim()) {
      return i + 1;
    }
  }
  return -1;
}

export async function appendBookingsToSheet(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  bookings: Booking[],
): Promise<void> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  if (bookings.length === 0) return;
  const endCol = columnNumberToLetter(SHEET_SCHEMA[0].headers.length);
  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`'Bookings'!A:${endCol}`)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: bookings.map(bookingToRow),
      }),
    },
  );
}

export async function upsertBookingInSheet(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  booking: Booking,
): Promise<void> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  const endCol = columnNumberToLetter(SHEET_SCHEMA[0].headers.length);
  const rowNumber = await findRowNumberById(accessToken, spreadsheetId, 'Bookings', booking.id);
  const rowValues = bookingToRow(booking);

  if (rowNumber === -1) {
    await appendBookingsToSheet(accessToken, spreadsheetId, [booking]);
    return;
  }

  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`'Bookings'!A${rowNumber}:${endCol}${rowNumber}`)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({ values: [rowValues] }),
    },
  );
}

export async function appendInquiriesToSheet(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  inquiries: Inquiry[],
): Promise<void> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  if (inquiries.length === 0) return;
  const endCol = columnNumberToLetter(SHEET_SCHEMA[1].headers.length);
  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`'Inquiries'!A:${endCol}`)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: inquiries.map(inquiryToRow),
      }),
    },
  );
}

export async function upsertInquiryInSheet(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  inquiry: Inquiry,
): Promise<void> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  const endCol = columnNumberToLetter(SHEET_SCHEMA[1].headers.length);
  const rowNumber = await findRowNumberById(accessToken, spreadsheetId, 'Inquiries', inquiry.id);
  const rowValues = inquiryToRow(inquiry);

  if (rowNumber === -1) {
    await appendInquiriesToSheet(accessToken, spreadsheetId, [inquiry]);
    return;
  }

  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`'Inquiries'!A${rowNumber}:${endCol}${rowNumber}`)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({ values: [rowValues] }),
    },
  );
}

export async function deleteRecordFromSheet(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  tabName: 'Bookings' | 'Inquiries',
  recordId: string,
): Promise<void> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  const summary = await inspectSpreadsheet(accessToken, spreadsheetId);
  const sheetId = summary.sheetIdsByName[tabName];
  if (typeof sheetId !== 'number') return;

  const rowNumber = await findRowNumberById(accessToken, spreadsheetId, tabName, recordId);
  if (rowNumber === -1) return;

  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId,
                dimension: 'ROWS',
                startIndex: rowNumber - 1,
                endIndex: rowNumber,
              },
            },
          },
        ],
      }),
    },
  );
}

export async function savePackagesAndSettingsToSheet(
  accessToken: string,
  spreadsheetIdOrUrl: string,
  packages: TourPackage[],
  pricesById: Record<string, number>,
  hiddenPackageIds: string[],
  settings: AgencySettings,
): Promise<void> {
  const spreadsheetId = requireValidId(spreadsheetIdOrUrl);
  const pkgEndCol = columnNumberToLetter(SHEET_SCHEMA[2].headers.length);
  const setEndCol = columnNumberToLetter(SHEET_SCHEMA[3].headers.length);
  const pkgRows = [[...SHEET_SCHEMA[2].headers], ...buildPackageRows(packages, pricesById, hiddenPackageIds)];
  const setRows = [[...SHEET_SCHEMA[3].headers], ...buildSettingsRows(settings)];

  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchClear`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        ranges: [`'Packages'!A:${pkgEndCol}`, `'Settings'!A:${setEndCol}`],
      }),
    },
  );

  await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          { range: `'Packages'!A1:${pkgEndCol}${pkgRows.length}`, values: pkgRows },
          { range: `'Settings'!A1:${setEndCol}${setRows.length}`, values: setRows },
        ],
      }),
    },
  );
}
