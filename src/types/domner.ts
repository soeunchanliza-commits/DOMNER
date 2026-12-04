export type NavTab = "home" | "explore" | "planner" | "bookings" | "favorites" | "profile";

export type LanguageCode = "EN" | "KM";

export type CategorySlug =
  | "all"
  | "culture"
  | "nature"
  | "beaches"
  | "food"
  | "adventure"
  | "city";

export interface HeroSlide {
  id: string;
  indexLabel: string;
  eyebrow: string;
  locationBadgeLabel: string;
  locationName: string;
  destinationId: string;
  image: string;
  alt: string;
}

export interface Destination {
  id: string;
  name: string;
  khmerName: string;
  regionLabel: string;
  tagline: string;
  description: string;
  category: Exclude<CategorySlug, "all">;
  categoryLabel: string;
  image: string;
  alt: string;
  bestSeason: string;
  suggestedDays: number;
  highlights: string[];
  featuredOnHome: boolean;
}

export interface Experience {
  id: string;
  title: string;
  destinationId: string;
  destinationName: string;
  subtitle: string;
  category: Exclude<CategorySlug, "all">;
  pricePerPerson: number;
  durationLabel: string;
  durationHours: number;
  groupSize: string;
  image: string;
  imageFocusClass: string;
  alt: string;
  highlights: string[];
  featuredOnHome: boolean;
}

export interface CuriosityCategory {
  id: Exclude<CategorySlug, "all">;
  title: string;
  khmerTitle: string;
  subtitle: string;
}

export interface ItineraryStop {
  id: string;
  day: number;
  destinationId: string;
  title: string;
  timeOfDay: "Morning" | "Afternoon" | "Evening";
  durationHours: number;
  estimatedCostUsd: number;
  notes: string;
}

export type PaymentMethod = "visa" | "qr";

export interface Booking {
  id: string;
  reference: string;
  experienceId: string;
  experienceTitle: string;
  destinationName: string;
  date: string;
  guests: number;
  totalUsd: number;
  travelerName: string;
  travelerEmail: string;
  status: "Confirmed" | "Cancelled";
  paymentMethod?: PaymentMethod;
  paymentSummary?: string;
  createdAt: string;
}

export interface TravelerProfile {
  signedIn: boolean;
  name: string;
  email: string;
  homeCity: string;
  travelPace: "Unrushed" | "Balanced" | "Explorer";
}

export interface AssistantSuggestion {
  title: string;
  destinationId: string;
  dayNote: string;
  estimatedUsd: number;
  reason: string;
}

export interface AssistantResponse {
  summary: string;
  suggestions: AssistantSuggestion[];
}
