import { useState } from 'react';
import type { TravelerProfile } from '../types/travel';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activeSection: string;
  profile: TravelerProfile | null;
  tripActivityCount: number;
  onOpenAccount: () => void;
  onOpenBooking: () => void;
}

const NAV_ITEMS = [
  { href: '#top', id: 'top', label: 'Home' },
  { href: '#why-beyond-peaks', id: 'why-beyond-peaks', label: 'About Us' },
  { href: '#packages', id: 'packages', label: 'Tour Packages' },
  { href: '#destinations', id: 'destinations', label: 'Destinations' },
  { href: '#experiences', id: 'experiences', label: 'Experiences' },
  { href: '#contact', id: 'contact', label: 'Contact Us' },
];

export function Navbar({
  activeSection,
  profile,
  tripActivityCount,
  onOpenAccount,
  onOpenBooking,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const accountLabel = profile
    ? `${profile.name.split(' ')[0]}${tripActivityCount > 0 ? ` (${tripActivityCount})` : ''}`
    : tripActivityCount > 0
      ? `My Trips (${tripActivityCount})`
      : 'Login / Register';

  return (
    <header className="sticky top-0 z-40 bg-surface-lowest border-b border-outline-variant/60">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-20 flex items-center justify-between gap-gutter-md">
        {/* Brand Logo */}
        <a
          href="#top"
          className="flex items-center gap-gutter-sm shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
          aria-label="Travel Beyond Peaks Home"
        >
          <BrandLogo variant="header" />
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-primary leading-none whitespace-nowrap">
              Travel Beyond Peaks
            </span>
            <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
              Samdrup Jongkhar, Bhutan
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-gutter-lg" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm ${
                  isActive
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-gutter-md shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
          >
            {accountLabel}
          </button>
          <button
            type="button"
            onClick={onOpenBooking}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-forest-green/90 transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Book Your Trip</span>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-container transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {mobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-outline-variant/60 bg-surface-lowest px-gutter-md py-gutter-md shadow-md">
          <nav className="flex flex-col gap-gutter-xs" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`py-2.5 px-2 rounded font-label text-label-lg transition-colors ${
                    isActive
                      ? 'text-primary bg-surface-container'
                      : 'text-on-surface-variant hover:text-primary hover:bg-surface'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAccount();
              }}
              className="text-left py-2.5 px-2 rounded font-label text-label-lg text-on-surface-variant hover:text-primary hover:bg-surface transition-colors"
            >
              {accountLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="mt-2 inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-forest-green/90 transition-colors"
            >
              <span>Book Your Trip</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
