import { useState, type FormEvent } from 'react';
import { DESTINATIONS, EXPERIENCES, generateReference } from '../data/travelData';
import type { Inquiry, TravelerProfile } from '../types/travel';
import { ModalShell } from './ModalShell';

interface InquiryModalProps {
  isOpen: boolean;
  initialDestination?: string;
  initialExperience?: string;
  initialDate: string;
  initialTravelers: number;
  profile: TravelerProfile | null;
  contactEmail: string;
  onSubmitInquiry: (inquiry: Inquiry) => Promise<boolean> | boolean | void;
  onClose: () => void;
}

export function InquiryModal({
  isOpen,
  initialDestination,
  initialExperience,
  initialDate,
  initialTravelers,
  profile,
  contactEmail,
  onSubmitInquiry,
  onClose,
}: InquiryModalProps) {
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>(
    initialDestination ? [initialDestination] : ['Samdrup Jongkhar', 'Trashigang'],
  );
  const [selectedExperiences, setSelectedExperiences] = useState<string[]>(
    initialExperience ? [initialExperience] : ['Bhutanese Cultural Tours'],
  );
  const [preferredDate, setPreferredDate] = useState(initialDate || '2027-04-15');
  const [durationDays, setDurationDays] = useState('5–7 Days');
  const [travelersCount, setTravelersCount] = useState(Math.max(1, initialTravelers || 2));
  const [fullName, setFullName] = useState(profile?.name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<Inquiry | null>(null);
  const [syncedToSheet, setSyncedToSheet] = useState(false);

  if (!isOpen) return null;

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (selectedDestinations.length === 0) {
      setError('Please select at least one destination of interest.');
      return;
    }

    setError('');
    const inquiry: Inquiry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      reference: generateReference('INQ'),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      preferredDate,
      durationDays,
      travelersCount,
      destinations: selectedDestinations,
      experiences: selectedExperiences,
      notes: notes.trim(),
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    setSubmitting(true);
    try {
      const synced = await onSubmitInquiry(inquiry);
      setSyncedToSheet(Boolean(synced));
      setSubmitted({ ...inquiry, syncedToSheet: Boolean(synced) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={submitted ? 'Custom Itinerary Request Saved' : 'Plan Your Journey'}
      subtitle={
        submitted
          ? 'You can review this inquiry anytime from your account panel.'
          : 'Share the valleys, pace, and experiences calling to you—our Samdrup Jongkhar team designs every detail around you.'
      }
      maxWidthClass="max-w-2xl"
    >
      {submitted ? (
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="p-gutter-lg rounded-md bg-surface-container flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                mark_email_read
              </span>
              <span className="font-mono text-body-md font-medium tabular-nums">
                Ref: {submitted.reference}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface">
              We logged your custom plan for{' '}
              <span className="font-semibold">{submitted.destinations.join(', ')}</span> (
              {submitted.durationDays}, {submitted.travelersCount}{' '}
              {submitted.travelersCount === 1 ? 'traveler' : 'travelers'}) targeting{' '}
              <span className="tabular-nums">{submitted.preferredDate}</span>.
            </p>
            <p className="font-label text-label-sm text-on-surface-variant">
              {syncedToSheet
                ? `Sent directly to Travel Beyond Peaks (${contactEmail}).`
                : `Saved locally in this browser. Agency email: ${contactEmail}`}
            </p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
            >
              Done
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

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface">Destinations to Include</span>
            <div className="flex flex-wrap gap-2">
              {DESTINATIONS.map((dest) => {
                const active = selectedDestinations.includes(dest.name);
                return (
                  <button
                    key={dest.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleItem(selectedDestinations, dest.name, setSelectedDestinations)}
                    className={`px-3 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {dest.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface">Preferred Experiences</span>
            <div className="flex flex-wrap gap-2">
              {EXPERIENCES.map((exp) => {
                const active = selectedExperiences.includes(exp.title);
                return (
                  <button
                    key={exp.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleItem(selectedExperiences, exp.title, setSelectedExperiences)}
                    className={`px-3 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change ${
                      active
                        ? 'bg-secondary text-on-secondary border-secondary'
                        : 'bg-surface-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {exp.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Approx. Arrival</span>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Ideal Length</span>
              <select
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="bp-select w-full rounded border border-outline-variant bg-surface-lowest pl-3 pr-9 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option>3–4 Days</option>
                <option>5–7 Days</option>
                <option>8–10 Days</option>
                <option>11+ Days (East to West)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Travelers</span>
              <input
                type="number"
                min={1}
                max={30}
                value={travelersCount}
                onChange={(e) => setTravelersCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3 py-2.5 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-md border-t border-outline-variant/40">
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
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
              <span className="font-label text-label-sm text-on-surface">Phone / WhatsApp (Optional)</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+975 ..."
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Tell Us About Your Trip</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Entry via Samdrup Jongkhar or Paro, festival dates, homestay interest, budget goals..."
                className="w-full rounded border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </label>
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
              {submitting ? 'Sending...' : 'Send Custom Inquiry'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
