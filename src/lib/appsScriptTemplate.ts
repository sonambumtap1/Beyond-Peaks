import { TOUR_PACKAGES } from '../data/travelData';
import {
  DEFAULT_AGENCY_SETTINGS,
  extractSpreadsheetId,
  getTabHeaders,
} from './sheetSchema';
import type { AgencySettings } from '../types/travel';

export function generateAppsScriptCode(
  rawSpreadsheetId: string,
  pricesById: Record<string, number>,
  settings: AgencySettings = DEFAULT_AGENCY_SETTINGS,
): string {
  const safeId = extractSpreadsheetId(rawSpreadsheetId);
  const bookingsHeaders = JSON.stringify(getTabHeaders('Bookings'));
  const inquiriesHeaders = JSON.stringify(getTabHeaders('Inquiries'));
  const packagesHeaders = JSON.stringify(getTabHeaders('Packages'));
  const settingsHeaders = JSON.stringify(getTabHeaders('Settings'));

  const seedPackages = TOUR_PACKAGES.map((pkg) => [
    pkg.id,
    pkg.title,
    pkg.locationLabel,
    pkg.category,
    pkg.duration,
    pkg.days,
    Math.round(pricesById[pkg.id] ?? pkg.defaultPriceBtn),
    'TRUE',
  ]);

  const seedSettings = [
    ['brand_name', 'Travel Beyond Peaks'],
    ['mbob_account_name', settings.mbob.accountName],
    ['mbob_account_number', settings.mbob.accountNumber],
    ['mbob_branch', settings.mbob.branch],
    ['default_currency', settings.currency],
    ['agency_email', settings.contactEmail],
    ['agency_phone', settings.contactPhone],
  ];

  return `/**
 * Travel Beyond Peaks — Google Sheets Backend (Google Apps Script)
 *
 * Setup steps:
 * 1. Open your Google Sheet and go to Extensions -> Apps Script.
 * 2. Delete any placeholder code in Code.gs and paste this entire script.
 * 3. Save, select "setupSheets" in the toolbar, and click Run (approve Google permissions).
 * 4. Optional (for Apps Script Admin unlock): run setAdminPassphrase() once via
 *    Project Settings -> Script Properties -> add key "ADMIN_SECRET" with a strong passphrase.
 * 5. Click Deploy -> New deployment -> Type: Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Copy the generated Web App URL (ends with /exec) into the Travel Beyond Peaks Admin Panel
 *    (and set VITE_GOOGLE_SCRIPT_URL in Vercel Environment Variables for all visitors).
 */

var SPREADSHEET_ID = ${JSON.stringify(safeId)}; // Leave blank if bound directly to your sheet

var SCHEMAS = {
  Bookings: ${bookingsHeaders},
  Inquiries: ${inquiriesHeaders},
  Packages: ${packagesHeaders},
  Settings: ${settingsHeaders}
};

var DEFAULT_PACKAGES = ${JSON.stringify(seedPackages, null, 2)};

var DEFAULT_SETTINGS = ${JSON.stringify(seedSettings, null, 2)};

var ALLOWED_BOOKING_STATUSES = ['Pending Confirmation', 'Confirmed', 'Completed', 'Cancelled'];
var ALLOWED_PAYMENT_STATUSES = ['Unpaid', 'mBOB Submitted', 'Verified Paid', 'Cash Pending', 'Refunded'];
var ALLOWED_PAYMENT_METHODS = ['mBOB (Bank of Bhutan)', 'Cash'];
var ALLOWED_INQUIRY_STATUSES = ['New', 'Contacted', 'Quoted', 'Booked', 'Archived'];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Travel Beyond Peaks')
    .addItem('Initialize / Verify Tabs & Headers', 'setupSheets')
    .addItem('Set Admin Passphrase', 'promptAdminPassphrase')
    .addToUi();
}

function getSpreadsheet_() {
  if (SPREADSHEET_ID && /^[a-zA-Z0-9_-]{20,120}$/.test(SPREADSHEET_ID)) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('Set SPREADSHEET_ID at the top of Code.gs or attach this script to a Google Sheet.');
  }
  return active;
}

/**
 * Creates Bookings, Inquiries, Packages, and Settings tabs with styled headers
 * and seeds default packages/settings only when empty.
 */
function setupSheets() {
  var ss = getSpreadsheet_();
  var now = new Date().toISOString();

  Object.keys(SCHEMAS).forEach(function (tabName) {
    var headers = SCHEMAS[tabName];
    var sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      sheet = ss.insertSheet(tabName);
    }

    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    var existing = headerRange.getValues()[0];
    var isHeaderEmpty = existing.every(function (cell) {
      return String(cell || '').trim() === '';
    });

    if (isHeaderEmpty) {
      headerRange.setValues([headers]);
    }

    headerRange
      .setBackground('#174B3A')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 32);
    sheet.setFrozenRows(1);

    if (tabName === 'Packages' && sheet.getLastRow() < 2) {
      var pkgRows = DEFAULT_PACKAGES.map(function (row) {
        return row.concat([now]);
      });
      sheet.getRange(2, 1, pkgRows.length, headers.length).setValues(pkgRows);
    }

    if (tabName === 'Settings' && sheet.getLastRow() < 2) {
      var settingRows = DEFAULT_SETTINGS.map(function (row) {
        return row.concat([now]);
      });
      sheet.getRange(2, 1, settingRows.length, headers.length).setValues(settingRows);
    }

    sheet.autoResizeColumns(1, headers.length);
  });

  return { ok: true, message: 'All Travel Beyond Peaks tabs and headers are ready.' };
}

function promptAdminPassphrase() {
  var ui = SpreadsheetApp.getUi();
  var result = ui.prompt(
    'Set Admin Passphrase',
    'Enter a strong passphrase (at least 8 characters) to protect Apps Script admin calls:',
    ui.ButtonSet.OK_CANCEL
  );
  if (result.getSelectedButton() !== ui.Button.OK) return;
  var value = String(result.getResponseText() || '').trim();
  if (value.length < 8) {
    ui.alert('Passphrase must be at least 8 characters.');
    return;
  }
  PropertiesService.getScriptProperties().setProperty('ADMIN_SECRET', value);
  ui.alert('Admin passphrase saved securely in Script Properties.');
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'publicConfig';
    if (action === 'health') {
      var ss = getSpreadsheet_();
      return jsonResponse_({ ok: true, title: ss.getName(), service: 'Travel Beyond Peaks Sheets API' });
    }
    if (action === 'publicConfig') {
      return jsonResponse_(getPublicConfig_());
    }
    return jsonResponse_({ ok: false, error: 'Unsupported GET action.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || 'Server error.' });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var body = JSON.parse(rawBody);
    var action = String(body.action || '');
    var payload = body.payload || {};

    if (action === 'createBooking') {
      return jsonResponse_(createBooking_(payload));
    }
    if (action === 'createInquiry') {
      return jsonResponse_(createInquiry_(payload));
    }

    // All actions below require the ADMIN_SECRET configured in Script Properties.
    if (!verifyAdminSecret_(body.adminSecret)) {
      return jsonResponse_({ ok: false, error: 'Unauthorized: invalid or unset ADMIN_SECRET.' });
    }

    if (action === 'listAdminData') {
      return jsonResponse_(listAdminData_());
    }
    if (action === 'updateBooking') {
      return jsonResponse_(updateBooking_(payload));
    }
    if (action === 'deleteBooking') {
      return jsonResponse_(deleteById_('Bookings', payload.id));
    }
    if (action === 'updateInquiry') {
      return jsonResponse_(updateInquiry_(payload));
    }
    if (action === 'deleteInquiry') {
      return jsonResponse_(deleteById_('Inquiries', payload.id));
    }
    if (action === 'savePricingAndSettings') {
      return jsonResponse_(savePricingAndSettings_(payload));
    }
    if (action === 'setupSheets') {
      return jsonResponse_(setupSheets());
    }

    return jsonResponse_({ ok: false, error: 'Unsupported POST action.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || 'Request failed.' });
  } finally {
    lock.releaseLock();
  }
}

function verifyAdminSecret_(candidate) {
  var expected = PropertiesService.getScriptProperties().getProperty('ADMIN_SECRET');
  if (!expected || expected.length < 8) return false;
  var provided = String(candidate || '');
  if (provided.length !== expected.length) return false;
  var diff = 0;
  for (var i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
  }
  return diff === 0;
}

function sanitizeCell_(value, maxLength) {
  var text = value === undefined || value === null ? '' : String(value).trim();
  if (maxLength && text.length > maxLength) {
    text = text.slice(0, maxLength);
  }
  if (/^[=+\\-@\\t\\r]/.test(text)) {
    return "'" + text;
  }
  return text;
}

function ensureSheet_(tabName) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    setupSheets();
    sheet = ss.getSheetByName(tabName);
  }
  return sheet;
}

function readSheetValues_(tabName) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(tabName);
  if (!sheet || sheet.getLastRow() === 0) return [];
  return sheet.getDataRange().getDisplayValues();
}

function getPublicConfig_() {
  var ss = getSpreadsheet_();
  return {
    ok: true,
    title: ss.getName(),
    packages: readSheetValues_('Packages'),
    settings: readSheetValues_('Settings')
  };
}

function listAdminData_() {
  var ss = getSpreadsheet_();
  return {
    ok: true,
    title: ss.getName(),
    bookings: readSheetValues_('Bookings'),
    inquiries: readSheetValues_('Inquiries'),
    packages: readSheetValues_('Packages'),
    settings: readSheetValues_('Settings')
  };
}

function createBooking_(p) {
  var fullName = String(p.fullName || '').trim();
  var email = String(p.email || '').trim();
  if (fullName.length < 2 || email.indexOf('@') === -1) {
    return { ok: false, error: 'Full name and a valid email address are required.' };
  }
  var sheet = ensureSheet_('Bookings');
  var paymentMethod = ALLOWED_PAYMENT_METHODS.indexOf(p.paymentMethod) >= 0 ? p.paymentMethod : 'Cash';
  var journal = paymentMethod === 'mBOB (Bank of Bhutan)' ? sanitizeCell_(p.mbobJournalNo, 40) : '';
  var paymentStatus = paymentMethod === 'mBOB (Bank of Bhutan)'
    ? (journal ? 'mBOB Submitted' : 'Unpaid')
    : 'Cash Pending';

  var row = [
    sanitizeCell_(p.id || Utilities.getUuid(), 64),
    sanitizeCell_(p.reference || ('BP-' + Math.floor(100000 + Math.random() * 900000)), 32),
    sanitizeCell_(p.createdAt || new Date().toISOString(), 40),
    'Pending Confirmation',
    paymentStatus,
    sanitizeCell_(p.packageId, 80),
    sanitizeCell_(p.packageTitle, 160),
    sanitizeCell_(p.duration, 40),
    sanitizeCell_(p.travelDate, 20),
    Math.max(1, Math.min(50, Math.round(Number(p.travelersCount) || 1))),
    sanitizeCell_(fullName, 120),
    sanitizeCell_(email, 160),
    sanitizeCell_(p.phone, 40),
    sanitizeCell_(p.visitorTier, 40),
    sanitizeCell_(p.accommodation, 40),
    paymentMethod,
    journal,
    Math.max(0, Math.round(Number(p.unitPriceBtn) || 0)),
    Math.max(0, Math.round(Number(p.totalPriceBtn) || 0)),
    sanitizeCell_(p.specialRequests, 1000),
    ''
  ];

  sheet.appendRow(row);
  return { ok: true, id: row[0], reference: row[1] };
}

function createInquiry_(p) {
  var fullName = String(p.fullName || '').trim();
  var email = String(p.email || '').trim();
  if (fullName.length < 2 || email.indexOf('@') === -1) {
    return { ok: false, error: 'Full name and a valid email address are required.' };
  }
  var sheet = ensureSheet_('Inquiries');
  var destinations = Array.isArray(p.destinations) ? p.destinations.join(', ') : String(p.destinations || '');
  var experiences = Array.isArray(p.experiences) ? p.experiences.join(', ') : String(p.experiences || '');

  var row = [
    sanitizeCell_(p.id || Utilities.getUuid(), 64),
    sanitizeCell_(p.reference || ('INQ-' + Math.floor(100000 + Math.random() * 900000)), 32),
    sanitizeCell_(p.createdAt || new Date().toISOString(), 40),
    'New',
    sanitizeCell_(fullName, 120),
    sanitizeCell_(email, 160),
    sanitizeCell_(p.phone, 40),
    sanitizeCell_(p.preferredDate, 20),
    sanitizeCell_(p.durationDays, 40),
    Math.max(1, Math.min(50, Math.round(Number(p.travelersCount) || 1))),
    sanitizeCell_(destinations, 400),
    sanitizeCell_(experiences, 400),
    sanitizeCell_(p.notes, 1500),
    ''
  ];

  sheet.appendRow(row);
  return { ok: true, id: row[0], reference: row[1] };
}

function findRowIndexById_(sheet, id) {
  var target = String(id || '').trim();
  if (!target || sheet.getLastRow() < 2) return -1;
  var ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getDisplayValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === target) {
      return i + 2;
    }
  }
  return -1;
}

function updateBooking_(p) {
  var sheet = ensureSheet_('Bookings');
  var rowIndex = findRowIndexById_(sheet, p.id);
  if (rowIndex === -1) return { ok: false, error: 'Booking not found in sheet.' };

  if (ALLOWED_BOOKING_STATUSES.indexOf(p.status) >= 0) {
    sheet.getRange(rowIndex, 4).setValue(p.status);
  }
  if (ALLOWED_PAYMENT_STATUSES.indexOf(p.paymentStatus) >= 0) {
    sheet.getRange(rowIndex, 5).setValue(p.paymentStatus);
  }
  if (p.adminNotes !== undefined) {
    sheet.getRange(rowIndex, 21).setValue(sanitizeCell_(p.adminNotes, 1000));
  }
  return { ok: true };
}

function updateInquiry_(p) {
  var sheet = ensureSheet_('Inquiries');
  var rowIndex = findRowIndexById_(sheet, p.id);
  if (rowIndex === -1) return { ok: false, error: 'Inquiry not found in sheet.' };

  if (ALLOWED_INQUIRY_STATUSES.indexOf(p.status) >= 0) {
    sheet.getRange(rowIndex, 4).setValue(p.status);
  }
  if (p.adminNotes !== undefined) {
    sheet.getRange(rowIndex, 14).setValue(sanitizeCell_(p.adminNotes, 1000));
  }
  return { ok: true };
}

function deleteById_(tabName, id) {
  var sheet = ensureSheet_(tabName);
  var rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) return { ok: false, error: 'Record not found in sheet.' };
  sheet.deleteRow(rowIndex);
  return { ok: true };
}

function savePricingAndSettings_(p) {
  if (Array.isArray(p.packageRows) && p.packageRows.length > 0) {
    var pkgSheet = ensureSheet_('Packages');
    var pkgCols = SCHEMAS.Packages.length;
    if (pkgSheet.getLastRow() > 1) {
      pkgSheet.getRange(2, 1, pkgSheet.getLastRow() - 1, pkgCols).clearContent();
    }
    var safePkgRows = p.packageRows.map(function (r) {
      return r.slice(0, pkgCols).map(function (cell) {
        return sanitizeCell_(cell, 200);
      });
    });
    pkgSheet.getRange(2, 1, safePkgRows.length, pkgCols).setValues(safePkgRows);
  }

  if (Array.isArray(p.settingsRows) && p.settingsRows.length > 0) {
    var setSheet = ensureSheet_('Settings');
    var setCols = SCHEMAS.Settings.length;
    if (setSheet.getLastRow() > 1) {
      setSheet.getRange(2, 1, setSheet.getLastRow() - 1, setCols).clearContent();
    }
    var safeSetRows = p.settingsRows.map(function (r) {
      return r.slice(0, setCols).map(function (cell) {
        return sanitizeCell_(cell, 240);
      });
    });
    setSheet.getRange(2, 1, safeSetRows.length, setCols).setValues(safeSetRows);
  }

  return { ok: true };
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
}

export function downloadAppsScriptFile(code: string): void {
  const blob = new Blob([code], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Code.gs';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
