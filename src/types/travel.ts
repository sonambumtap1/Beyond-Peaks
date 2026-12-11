export type TourCategory = 'Cultural' | 'Adventure' | 'Trekking' | 'Heritage';

export type BadgeTone = 'tertiary' | 'secondary' | 'primary';

export type Currency = 'BTN' | 'USD';

export type TravelersOption =
  | '2 Travelers'
  | '1 Solo Traveler'
  | '3–4 Travelers'
  | '5+ Group';

export type PolicyTab = 'faq' | 'privacy' | 'terms' | 'cancellation';

export interface ItineraryDay {
  day: number;
  title: string;
  location: string;
  elevation: string;
  description: string;
  meals: string;
}

export interface TourPackage {
  id: string;
  title: string;
  shortTitle: string;
  locationLabel: string;
  destinations: string[];
  category: TourCategory;
  badgeLabel: string;
  badgeTone: BadgeTone;
  duration: string;
  days: number;
  defaultPriceBtn: number;
  summary: string;
  overview: string;
  image: string;
  imageAlt: string;
  bestSeason: string;
  maxAltitude: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  startPoint: string;
  groupSize: string;
  highlights: string[];
  included: string[];
  excluded: string[];
  itinerary: ItineraryDay[];
}

export interface Destination {
  id: string;
  name: string;
  filterKey: string;
  tagline: string;
  description: string;
  region: string;
  elevation: string;
  bestTime: string;
  travelFromGateway: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  localNote: string;
}

export interface WhyReason {
  id: string;
  icon: string;
  tone: BadgeTone;
  title: string;
  description: string;
}

export interface Experience {
  id: string;
  icon: string;
  accent: 'primary' | 'secondary';
  title: string;
  shortDescription: string;
  fullDescription: string;
  bestSeason: string;
  idealRegions: string[];
  relatedCategories: TourCategory[];
  relatedPackageIds: string[];
  whatToExpect: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  origin: string;
  rating: number;
  quote: string;
  avatar: string;
  packageTitle: string;
}

export interface SearchFilters {
  destination: string;
  travelDate: string;
  travelers: TravelersOption;
  tourType: string;
}

export type VisitorTier = 'International' | 'Regional (India/BD/MV)' | 'Domestic (Bhutanese)';

export type AccommodationTier = 'Standard Boutique' | 'Heritage 4-Star' | 'Luxury Lodge';

export type PaymentMethod = 'mBOB (Bank of Bhutan)' | 'Cash';

export interface MbobDetails {
  accountName: string;
  accountNumber: string;
  branch: string;
}

export interface Booking {
  id: string;
  reference: string;
  packageId: string;
  packageTitle: string;
  duration: string;
  travelDate: string;
  travelersCount: number;
  fullName: string;
  email: string;
  phone: string;
  visitorTier: VisitorTier;
  accommodation: AccommodationTier;
  paymentMethod: PaymentMethod;
  mbobJournalNo?: string;
  specialRequests: string;
  unitPriceBtn: number;
  totalPriceBtn: number;
  status: 'Pending Confirmation' | 'Cancelled';
  createdAt: string;
}

export interface Inquiry {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  durationDays: string;
  travelersCount: number;
  destinations: string[];
  experiences: string[];
  notes: string;
  createdAt: string;
}

export interface TravelerProfile {
  name: string;
  email: string;
  country: string;
  phone: string;
  joinedAt: string;
}
