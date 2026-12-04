import type { CategorySlug, Destination, Experience, ItineraryStop } from "../types/domner";

export function filterDestinations(
  destinations: Destination[],
  query: string,
  category: CategorySlug
): Destination[] {
  const normalized = query.trim().toLowerCase();
  return destinations.filter((dest) => {
    const matchesCategory = category === "all" || dest.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    const haystack = [
      dest.name,
      dest.khmerName,
      dest.regionLabel,
      dest.tagline,
      dest.categoryLabel,
      ...dest.highlights,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function filterExperiences(
  experiences: Experience[],
  query: string,
  category: CategorySlug
): Experience[] {
  const normalized = query.trim().toLowerCase();
  return experiences.filter((exp) => {
    const matchesCategory = category === "all" || exp.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    const haystack = [
      exp.title,
      exp.destinationName,
      exp.subtitle,
      ...exp.highlights,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function toggleFavoriteId(favorites: string[], id: string): string[] {
  if (favorites.includes(id)) {
    return favorites.filter((item) => item !== id);
  }
  return [...favorites, id];
}

export function sortStopsByDay(stops: ItineraryStop[]): ItineraryStop[] {
  const timeOrder: Record<ItineraryStop["timeOfDay"], number> = {
    Morning: 0,
    Afternoon: 1,
    Evening: 2,
  };
  return [...stops].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return timeOrder[a.timeOfDay] - timeOrder[b.timeOfDay];
  });
}

export function calculateTripTotals(stops: ItineraryStop[], travelers: number): {
  totalUsd: number;
  totalHours: number;
  daysCount: number;
  destinationsCovered: number;
} {
  const safeTravelers = Math.max(1, Math.floor(travelers || 1));
  const totalUsd = stops.reduce((sum, s) => sum + s.estimatedCostUsd * safeTravelers, 0);
  const totalHours = stops.reduce((sum, s) => sum + s.durationHours, 0);
  const daysSet = new Set(stops.map((s) => s.day));
  const destSet = new Set(stops.map((s) => s.destinationId));
  return {
    totalUsd,
    totalHours: Math.round(totalHours * 10) / 10,
    daysCount: daysSet.size,
    destinationsCovered: destSet.size,
  };
}

export interface BookingValidationInput {
  date: string;
  guests: number;
  travelerName: string;
  travelerEmail: string;
  todayIso?: string;
}

export function validateBookingInput(input: BookingValidationInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const today = input.todayIso ?? new Date().toISOString().slice(0, 10);

  if (!input.date.trim()) {
    errors.date = "Please choose a preferred date.";
  } else if (input.date < today) {
    errors.date = "Please choose today or a future date.";
  }

  if (!Number.isFinite(input.guests) || input.guests < 1 || input.guests > 12) {
    errors.guests = "Guests must be between 1 and 12.";
  }

  if (input.travelerName.trim().length < 2) {
    errors.travelerName = "Please enter the lead traveler's full name.";
  }

  const email = input.travelerEmail.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.travelerEmail = "Please enter a valid email address.";
  }

  return errors;
}

export function createBookingReference(dateStr: string, sequence: number): string {
  const compact = dateStr.replace(/-/g, "").slice(2, 6) || "2612";
  const suffix = String(100 + ((sequence * 37) % 900));
  return `DOM-${compact}-${suffix}`;
}
