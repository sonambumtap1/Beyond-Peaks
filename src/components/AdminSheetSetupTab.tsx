import { useEffect, useMemo, useState } from 'react';
import { checkAppsScriptHealth } from '../lib/appsScriptClient';
import { downloadAppsScriptFile, generateAppsScriptCode } from '../lib/appsScriptTemplate';
import type { SpreadsheetSummary } from '../lib/googleSheetsApi';
import {
  buildPackageRows,
  buildSettingsRows,
  buildSpreadsheetUrl,
  columnNumberToLetter,
  downloadCsvTemplate,
  extractSpreadsheetId,
  isValidAppsScriptUrl,
  SHEET_SCHEMA,
  type SheetTabName,
} from '../lib/sheetSchema';
import type { AgencySettings, SheetConnectionConfig, TourPackage } from '../types/travel';
import { GoogleSignInButton } from './GoogleSignInButton';

interface AdminSheetSetupTabProps {
  isAuthenticated: boolean;
  hasGoogleToken: boolean;
  signingIn: boolean;
  busy: boolean;
  config: SheetConnectionConfig;
  sheetSummary: SpreadsheetSummary | null;
  packages: TourPackage[];
  pricesById: Record<string, number>;
  hiddenPackageIds: string[];
  settings: AgencySettings;
  onGoogleSignIn: () => void;
  onSaveSpreadsheetId: (spreadsheetId: string) => void;
  onInspectSpreadsheet: (spreadsheetId: string) => void;
  onRequestCreateSpreadsheet: (title: string) => void;
  onRequestInitializeHeaders: (spreadsheetId: string) => void;
  onPullFromSheet: () => void;
  onSaveScriptUrl: (scriptUrl: string) => void;
}

export function AdminSheetSetupTab({
  isAuthenticated,
  hasGoogleToken,
  signingIn,
  busy,
  config,
  sheetSummary,
  packages,
  pricesById,
  hiddenPackageIds,
  settings,
  onGoogleSignIn,
  onSaveSpreadsheetId,
  onInspectSpreadsheet,
  onRequestCreateSpreadsheet,
  onRequestInitializeHeaders,
  onPullFromSheet,
  onSaveScriptUrl,
}: AdminSheetSetupTabProps) {
  const [sheetInput, setSheetInput] = useState(
    config.spreadsheetId ? buildSpreadsheetUrl(config.spreadsheetId) : '',
  );
  const [newSheetTitle, setNewSheetTitle] = useState('Travel Beyond Peaks — Backend Database');
  const [scriptInput, setScriptInput] = useState(config.scriptUrl);
  const [activeSchemaTab, setActiveSchemaTab] = useState<SheetTabName>('Bookings');
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [testingScript, setTestingScript] = useState(false);
  const [scriptTestResult, setScriptTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [sheetInputError, setSheetInputError] = useState('');
  const [scriptInputError, setScriptInputError] = useState('');

  useEffect(() => {
    if (config.spreadsheetId) {
      setSheetInput(buildSpreadsheetUrl(config.spreadsheetId));
    }
  }, [config.spreadsheetId]);

  useEffect(() => {
    setScriptInput(config.scriptUrl);
  }, [config.scriptUrl]);

  const parsedSheetId = extractSpreadsheetId(sheetInput) || config.spreadsheetId;
  const openSheetHref = buildSpreadsheetUrl(parsedSheetId);
  const currentSchema = SHEET_SCHEMA.find((tab) => tab.name === activeSchemaTab) ?? SHEET_SCHEMA[0];

  const appsScriptCode = useMemo(
    () => generateAppsScriptCode(parsedSheetId, pricesById, settings),
    [parsedSheetId, pricesById, settings],
  );

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedItem(key);
      window.setTimeout(() => setCopiedItem((prev) => (prev === key ? null : prev)), 2200);
    } catch {
      setCopiedItem(null);
    }
  };

  const handleLinkSheet = () => {
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setSheetInputError(
        'Paste a full Google Sheets URL (https://docs.google.com/spreadsheets/d/...) or a valid Sheet ID.',
      );
      return;
    }
    setSheetInputError('');
    onSaveSpreadsheetId(id);
    if (hasGoogleToken) {
      onInspectSpreadsheet(id);
    }
  };

  const handleInitHeaders = () => {
    const id = extractSpreadsheetId(sheetInput) || config.spreadsheetId;
    if (!id) {
      setSheetInputError('Paste your Google Sheet link first, or create a brand-new sheet below.');
      return;
    }
    setSheetInputError('');
    onSaveSpreadsheetId(id);
    onRequestInitializeHeaders(id);
  };

  const handleSaveScript = () => {
    const trimmed = scriptInput.trim();
    if (!trimmed) {
      setScriptInputError('');
      setScriptTestResult(null);
      onSaveScriptUrl('');
      return;
    }
    if (!isValidAppsScriptUrl(trimmed)) {
      setScriptInputError(
        'URL must start with https://script.google.com/macros/s/ and end with /exec.',
      );
      return;
    }
    setScriptInputError('');
    onSaveScriptUrl(trimmed);
  };

  const handleTestScript = async () => {
    const trimmed = scriptInput.trim();
    if (!isValidAppsScriptUrl(trimmed)) {
      setScriptInputError(
        'Enter a valid Google Apps Script Web App URL ending with /exec before testing.',
      );
      return;
    }
    setScriptInputError('');
    setTestingScript(true);
    setScriptTestResult(null);
    try {
      const result = await checkAppsScriptHealth(trimmed);
      setScriptTestResult({
        ok: true,
        message: `Connected to "${result.title}". Public bookings and pricing sync are ready.`,
      });
      if (isAuthenticated && trimmed !== config.scriptUrl) {
        onSaveScriptUrl(trimmed);
      }
    } catch (err) {
      setScriptTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to reach Apps Script Web App.',
      });
    } finally {
      setTestingScript(false);
    }
  };

  const handleDownloadTabCsv = (tabName: SheetTabName) => {
    if (tabName === 'Packages') {
      downloadCsvTemplate(tabName, buildPackageRows(packages, pricesById, hiddenPackageIds));
      return;
    }
    if (tabName === 'Settings') {
      downloadCsvTemplate(tabName, buildSettingsRows(settings));
      return;
    }
    downloadCsvTemplate(tabName);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Step 1: Direct Google Sheet Link & One-Click Initialization */}
      <section className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="max-w-2xl">
            <span className="font-mono text-mono-sm text-secondary">STEP 1</span>
            <h2 className="font-headline text-title-lg text-on-surface mt-0.5">
              Connect Your Google Sheet &amp; Create Tabs
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Paste your existing Google Sheet link to create the four required tabs and styled
              headers automatically, or generate a brand-new sheet in your Google account.
            </p>
          </div>
          {openSheetHref && (
            <a
              href={openSheetHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline-variant text-primary font-label text-label-sm hover:bg-surface-container transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                open_in_new
              </span>
              <span>Open in Google Sheets</span>
            </a>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={sheetInput}
            onChange={(e) => {
              setSheetInput(e.target.value);
              if (sheetInputError) setSheetInputError('');
            }}
            placeholder="https://docs.google.com/spreadsheets/d/your-sheet-id/edit"
            aria-label="Google Sheet link or spreadsheet ID"
            className="flex-1 rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {isAuthenticated && (
            <button
              type="button"
              disabled={busy}
              onClick={handleLinkSheet}
              className="px-gutter-md py-2.5 rounded border border-primary text-primary font-label text-label-lg hover:bg-primary-container/40 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {hasGoogleToken ? 'Link & Inspect' : 'Save Sheet Link'}
            </button>
          )}
        </div>

        {sheetInputError && (
          <p role="alert" className="font-body text-body-md text-error">
            {sheetInputError}
          </p>
        )}

        {parsedSheetId && (
          <div className="rounded-md bg-surface-container px-gutter-md py-3 flex flex-wrap items-center justify-between gap-2 text-label-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
              <span className="font-title font-semibold text-on-surface">
                {sheetSummary?.title || config.spreadsheetTitle || 'Linked Spreadsheet'}
              </span>
              <span className="font-mono text-mono-sm text-secondary truncate max-w-[260px] sm:max-w-md">
                ID: {parsedSheetId}
              </span>
            </div>
            {sheetSummary && (
              <span
                className={`font-label text-label-sm px-2.5 py-0.5 rounded ${
                  sheetSummary.missingTabs.length === 0
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-tertiary-container text-on-tertiary-container'
                }`}
              >
                {sheetSummary.missingTabs.length === 0
                  ? 'All 4 required tabs found'
                  : `Missing: ${sheetSummary.missingTabs.join(', ')}`}
              </span>
            )}
          </div>
        )}

        {hasGoogleToken ? (
          <div className="flex flex-col gap-gutter-md pt-2 border-t border-outline-variant/40">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy || !parsedSheetId}
                onClick={handleInitHeaders}
                className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 disabled:opacity-50 transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  table_chart
                </span>
                <span>Create Tabs &amp; Headers in This Sheet</span>
              </button>
              <button
                type="button"
                disabled={busy || !parsedSheetId}
                onClick={onPullFromSheet}
                className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded border border-outline-variant bg-surface-lowest text-on-surface font-label text-label-lg hover:bg-surface-container disabled:opacity-50 transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  sync
                </span>
                <span>Pull Data from Sheet</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end gap-2 pt-3 border-t border-outline-variant/40">
              <label className="flex-1 flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Or create a brand-new Google Sheet pre-loaded with all tabs &amp; headers
                </span>
                <input
                  type="text"
                  value={newSheetTitle}
                  onChange={(e) => setNewSheetTitle(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => onRequestCreateSpreadsheet(newSheetTitle)}
                className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add_box
                </span>
                <span>Create New Sheet</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-2 border-t border-outline-variant/40">
            <p className="font-body text-body-md text-on-surface-variant">
              Sign in with Google to create tabs and sync directly with your spreadsheet, or paste a
              link above to embed its ID inside the Apps Script below.
            </p>
            <GoogleSignInButton
              onClick={onGoogleSignIn}
              disabled={signingIn}
              label={signingIn ? 'Signing in...' : 'Sign in with Google'}
            />
          </div>
        )}
      </section>

      {/* Step 2: Required Tabs & Headers Reference */}
      <section className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div>
            <span className="font-mono text-mono-sm text-secondary">STEP 2</span>
            <h2 className="font-headline text-title-lg text-on-surface mt-0.5">
              Required Sheet Tabs &amp; Headers
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Use these exact tab names and Row 1 headers (created automatically by either the
              button above or <span className="font-mono text-mono-sm">setupSheets()</span> in Apps
              Script).
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap gap-1.5 border-b border-outline-variant/40 pb-2"
          role="tablist"
          aria-label="Google Sheet tab schemas"
        >
          {SHEET_SCHEMA.map((tab) => {
            const active = tab.name === activeSchemaTab;
            return (
              <button
                key={tab.name}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSchemaTab(tab.name)}
                className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                {tab.name} ({tab.headers.length})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-body text-body-md text-on-surface-variant">
            {currentSchema.description}
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyText(`headers-${currentSchema.name}`, currentSchema.headers.join('\t'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                {copiedItem === `headers-${currentSchema.name}` ? 'check' : 'content_copy'}
              </span>
              <span>
                {copiedItem === `headers-${currentSchema.name}` ? 'Copied Row 1' : 'Copy Headers'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadTabCsv(currentSchema.name)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                download
              </span>
              <span>Download CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {currentSchema.headers.map((header, idx) => (
            <div
              key={header}
              className="rounded border border-outline-variant/60 bg-surface px-2.5 py-2 flex items-center gap-2 min-w-0"
            >
              <span className="font-mono text-mono-sm text-secondary shrink-0">
                {columnNumberToLetter(idx + 1)}1
              </span>
              <span className="font-mono text-mono-sm text-on-surface truncate" title={header}>
                {header}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Step 3: Generated Apps Script + Public Web App URL */}
      <section className="rounded-md bg-surface-lowest border border-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="max-w-2xl">
            <span className="font-mono text-mono-sm text-secondary">STEP 3</span>
            <h2 className="font-headline text-title-lg text-on-surface mt-0.5">
              Google Apps Script Code (For Public Website Visitors)
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Deploy this script inside your Google Sheet so any visitor on your live website can
              submit bookings and inquiries without signing in to Google, and load your updated
              prices and Bank of Bhutan (mBOB) details automatically.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyText('apps-script', appsScriptCode)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-forest-green/90 transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                {copiedItem === 'apps-script' ? 'check' : 'content_copy'}
              </span>
              <span>{copiedItem === 'apps-script' ? 'Code Copied' : 'Copy Code.gs'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadAppsScriptFile(appsScriptCode)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                download
              </span>
              <span>Download Code.gs</span>
            </button>
          </div>
        </div>

        <ol className="rounded-md bg-surface-container p-gutter-md grid grid-cols-1 md:grid-cols-2 gap-x-gutter-lg gap-y-2 font-body text-body-md text-on-surface list-decimal list-inside">
          <li>
            In Google Sheets, open <span className="font-semibold">Extensions → Apps Script</span>.
          </li>
          <li>
            Replace the contents of <span className="font-mono text-mono-sm">Code.gs</span> with
            the generated code below and save.
          </li>
          <li>
            Select <span className="font-mono text-mono-sm">setupSheets</span> and click{' '}
            <span className="font-semibold">Run</span> once to create styled headers.
          </li>
          <li>
            Click <span className="font-semibold">Deploy → New deployment → Web app</span>, set{' '}
            <em>Execute as: Me</em> and <em>Who has access: Anyone</em>.
          </li>
          <li className="md:col-span-2">
            Optional: reload your sheet and open{' '}
            <span className="font-semibold">Travel Beyond Peaks → Set Admin Passphrase</span> if
            you also want passphrase sign-in on external deployments.
          </li>
        </ol>

        <div className="rounded-md border border-outline-variant bg-charcoal text-soft-cream overflow-hidden">
          <div className="px-gutter-md py-2 border-b border-white/10 flex items-center justify-between text-mono-sm font-mono text-white/75">
            <span>
              Code.gs{parsedSheetId ? ` · Bound to ${parsedSheetId.slice(0, 12)}…` : ' · Active spreadsheet mode'}
            </span>
            <span>{appsScriptCode.split('\n').length} lines</span>
          </div>
          <pre className="p-gutter-md max-h-80 overflow-auto text-mono-sm font-mono leading-relaxed">
            <code>{appsScriptCode}</code>
          </pre>
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant/40">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">
              Deployed Apps Script Web App URL
            </span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={scriptInput}
                onChange={(e) => {
                  setScriptInput(e.target.value);
                  if (scriptInputError) setScriptInputError('');
                  if (scriptTestResult) setScriptTestResult(null);
                }}
                disabled={!isAuthenticated}
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                className="flex-1 rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-body-md font-mono text-on-surface placeholder:font-body placeholder:text-outline disabled:opacity-60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                disabled={testingScript || !scriptInput.trim()}
                onClick={handleTestScript}
                className="px-gutter-md py-2.5 rounded border border-outline-variant bg-surface-lowest text-on-surface font-label text-label-lg hover:bg-surface-container disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {testingScript ? 'Testing...' : 'Test URL'}
              </button>
              {isAuthenticated && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSaveScript}
                  className="px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  Save URL
                </button>
              )}
            </div>
          </label>

          {scriptInputError && (
            <p role="alert" className="font-body text-body-md text-error">
              {scriptInputError}
            </p>
          )}
          {scriptTestResult && (
            <p
              role="status"
              className={`font-body text-body-md ${
                scriptTestResult.ok ? 'text-primary font-medium' : 'text-error'
              }`}
            >
              {scriptTestResult.message}
            </p>
          )}
          <p className="font-label text-label-sm text-on-surface-variant">
            For Vercel deployments, add{' '}
            <span className="font-mono text-on-surface">VITE_GOOGLE_SCRIPT_URL</span> (and
            optionally <span className="font-mono text-on-surface">VITE_GOOGLE_SHEET_ID</span>) in
            your Vercel Project Environment Variables and redeploy so all visitors sync
            automatically.
          </p>
        </div>
      </section>
    </div>
  );
}
