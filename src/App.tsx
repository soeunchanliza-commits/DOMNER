import React, { useEffect, useState } from "react";
import { AssistantDrawer } from "./components/AssistantDrawer";
import { BookingsView } from "./components/BookingsView";
import {
  DestinationModal,
  ExperienceBookingModal,
  HelpInfoModal,
  ProfileModal,
  TripCheckoutModal,
} from "./components/DetailModals";
import { ExploreView } from "./components/ExploreView";
import { FavoritesView } from "./components/FavoritesView";
import { Footer, type HelpTopic } from "./components/Footer";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { HomeSections } from "./components/HomeSections";
import { MobileNav } from "./components/MobileNav";
import { TripPlannerView } from "./components/TripPlannerView";
import type { ResolvedMapPlace } from "./components/CambodiaGoogleMap";
import {
  DESTINATIONS,
  INITIAL_BOOKINGS,
  INITIAL_ITINERARY_STOPS,
} from "./data/cambodia";
import type {
  Booking,
  CategorySlug,
  Destination,
  Experience,
  ItineraryStop,
  LanguageCode,
  NavTab,
  TravelerProfile,
} from "./types/domner";
import { calculateTripTotals, toggleFavoriteId } from "./utils/planner";

const STORAGE_KEYS = {
  favorites: "domner_favorites_v1",
  stops: "domner_itinerary_v1",
  bookings: "domner_bookings_v1",
  profile: "domner_profile_v1",
  travelers: "domner_travelers_v1",
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [language, setLanguage] = useState<LanguageCode>("EN");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>("all");

  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, ["siem-reap"])
  );
  const [stops, setStops] = useState<ItineraryStop[]>(() =>
    readStorage<ItineraryStop[]>(STORAGE_KEYS.stops, INITIAL_ITINERARY_STOPS)
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStorage<Booking[]>(STORAGE_KEYS.bookings, INITIAL_BOOKINGS)
  );
  const [travelers, setTravelers] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.travelers, 2)
  );
  const [profile, setProfile] = useState<TravelerProfile>(() =>
    readStorage<TravelerProfile>(STORAGE_KEYS.profile, {
      signedIn: false,
      name: "Sovannary Sok",
      email: "sovannary@example.com",
      homeCity: "Phnom Penh",
      travelPace: "Balanced",
    })
  );

  const [activeDestinationId, setActiveDestinationId] = useState<string | null>(
    null
  );
  const [activeExperience, setActiveExperience] = useState<Experience | null>(
    null
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [tripCheckoutOpen, setTripCheckoutOpen] = useState(false);
  const [showExploreMap, setShowExploreMap] = useState(true);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [helpTopic, setHelpTopic] = useState<HelpTopic | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuotaExceeded);
    return () => {
      window.removeEventListener("gmp-quota-exceeded", onQuotaExceeded);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.favorites,
        JSON.stringify(favorites)
      );
    } catch {
      /* ignore storage errors */
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.stops, JSON.stringify(stops));
    } catch {
      /* ignore storage errors */
    }
  }, [stops]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.bookings,
        JSON.stringify(bookings)
      );
    } catch {
      /* ignore storage errors */
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.travelers,
        JSON.stringify(travelers)
      );
    } catch {
      /* ignore storage errors */
    }
  }, [travelers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.profile,
        JSON.stringify(profile)
      );
    } catch {
      /* ignore storage errors */
    }
  }, [profile]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab === "profile") {
      setProfileModalOpen(true);
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleHeroSearchSubmit = (q: string) => {
    setSearchQuery(q);
    setSelectedCategory("all");
    setActiveTab("explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectCategoryFromHome = (cat: Exclude<CategorySlug, "all">) => {
    setSelectedCategory(cat);
    setSearchQuery("");
    setActiveTab("explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = toggleFavoriteId(prev, id);
      const added = next.length > prev.length;
      showToast(added ? "Saved to Favorites" : "Removed from Favorites");
      return next;
    });
  };

  const handleAddStop = (stop: Omit<ItineraryStop, "id">) => {
    const newStop: ItineraryStop = {
      ...stop,
      id: `stop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    setStops((prev) => [...prev, newStop]);
    showToast(`Added "${stop.title}" to Day ${stop.day}`);
  };

  const handleAddDestinationToPlan = (dest: Destination) => {
    handleAddStop({
      day: Math.max(1, stops.length ? Math.max(...stops.map((s) => s.day)) : 1),
      destinationId: dest.id,
      title: `Explore ${dest.name} (${dest.khmerName})`,
      timeOfDay: "Morning",
      durationHours: 4,
      estimatedCostUsd: 35,
      notes: dest.highlights[0] ?? dest.tagline,
    });
    setActiveDestinationId(null);
    setActiveTab("planner");
  };

  const handleConfirmBooking = (booking: Booking) => {
    setBookings((prev) => [booking, ...prev]);
    setActiveExperience(null);
    setTripCheckoutOpen(false);
    setActiveTab("bookings");
    showToast(`Booking ${booking.reference} confirmed`);
  };

  const handleAddMapPlaceToPlan = (place: ResolvedMapPlace) => {
    const dayNum = Math.max(
      1,
      stops.length ? Math.max(...stops.map((s) => s.day)) : 1
    );
    handleAddStop({
      day: dayNum,
      destinationId: place.destinationId ?? "siem-reap",
      title: place.name,
      timeOfDay: "Afternoon",
      durationHours: 2.5,
      estimatedCostUsd: 25,
      notes: place.address,
    });
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "Cancelled" } : b))
    );
    showToast("Reservation marked as cancelled");
  };

  const activeDestination =
    DESTINATIONS.find((d) => d.id === activeDestinationId) ?? null;

  const confirmedBookingsCount = bookings.filter(
    (b) => b.status === "Confirmed"
  ).length;

  const tripTotals = calculateTripTotals(stops, travelers);
  const tripDestinationSummary = Array.from(
    new Set(
      stops.map(
        (s) =>
          DESTINATIONS.find((d) => d.id === s.destinationId)?.name ??
          s.destinationId
      )
    )
  ).join(" · ") || "Cambodia";

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1A241E]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        language={language}
        onToggleLanguage={() =>
          setLanguage((prev) => (prev === "EN" ? "KM" : "EN"))
        }
        onSearchClick={() => {
          setActiveTab("explore");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenProfile={() => setProfileModalOpen(true)}
        profile={profile}
        favoritesCount={favorites.length}
        bookingsCount={confirmedBookingsCount}
      />

      <main className="flex-1">
        {activeTab === "home" && (
          <>
            <HeroSection
              language={language}
              onSearchSubmit={handleHeroSearchSubmit}
              onOpenDestination={(id) => setActiveDestinationId(id)}
            />
            <HomeSections
              language={language}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onOpenDestination={(id) => setActiveDestinationId(id)}
              onOpenExperience={(exp) => setActiveExperience(exp)}
              onExploreAll={() => handleSelectTab("explore")}
              onOpenMap={() => {
                setShowExploreMap(true);
                setActiveTab("explore");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onSelectCategory={handleSelectCategoryFromHome}
              onOpenPlanner={() => handleSelectTab("planner")}
            />
          </>
        )}

        {activeTab === "explore" && (
          <ExploreView
            query={searchQuery}
            onQueryChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDestination={(id) => setActiveDestinationId(id)}
            onOpenExperience={(exp) => setActiveExperience(exp)}
            showMap={showExploreMap}
            onToggleShowMap={() => setShowExploreMap((prev) => !prev)}
            onAddPlaceToPlan={handleAddMapPlaceToPlan}
          />
        )}

        {activeTab === "planner" && (
          <TripPlannerView
            stops={stops}
            travelers={travelers}
            onChangeTravelers={setTravelers}
            onAddStop={handleAddStop}
            onRemoveStop={(id) =>
              setStops((prev) => prev.filter((s) => s.id !== id))
            }
            onClearStops={() => setStops([])}
            onExploreMore={() => handleSelectTab("explore")}
            onOpenDestination={(id) => setActiveDestinationId(id)}
            onOpenTripCheckout={() => setTripCheckoutOpen(true)}
          />
        )}

        {activeTab === "bookings" && (
          <BookingsView
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onExploreExperiences={() => handleSelectTab("explore")}
          />
        )}

        {activeTab === "favorites" && (
          <FavoritesView
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDestination={(id) => setActiveDestinationId(id)}
            onOpenExperience={(exp) => setActiveExperience(exp)}
            onExplore={() => handleSelectTab("explore")}
          />
        )}
      </main>

      <Footer
        onSelectTab={handleSelectTab}
        onOpenHelp={(topic) => setHelpTopic(topic)}
      />

      <MobileNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        language={language}
        favoritesCount={favorites.length}
      />

      <AssistantDrawer
        language={language}
        open={assistantOpen}
        onToggleOpen={setAssistantOpen}
        onAddSuggestionToPlan={(stop) => {
          handleAddStop(stop);
          setAssistantOpen(false);
          setActiveTab("planner");
        }}
      />

      {activeDestination && (
        <DestinationModal
          destination={activeDestination}
          isSaved={favorites.includes(activeDestination.id)}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setActiveDestinationId(null)}
          onAddDestinationToPlan={handleAddDestinationToPlan}
          onOpenExperience={(exp) => {
            setActiveDestinationId(null);
            setActiveExperience(exp);
          }}
        />
      )}

      {activeExperience && (
        <ExperienceBookingModal
          experience={activeExperience}
          profile={profile}
          existingBookingsCount={bookings.length}
          onClose={() => setActiveExperience(null)}
          onConfirmBooking={handleConfirmBooking}
          onAddStopToPlan={handleAddStop}
        />
      )}

      {tripCheckoutOpen && (
        <TripCheckoutModal
          daysCount={tripTotals.daysCount}
          stopsCount={stops.length}
          travelers={travelers}
          totalUsd={tripTotals.totalUsd}
          destinationSummary={tripDestinationSummary}
          profile={profile}
          existingBookingsCount={bookings.length}
          onClose={() => setTripCheckoutOpen(false)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}

      {profileModalOpen && (
        <ProfileModal
          profile={profile}
          onSaveProfile={(next) => {
            setProfile(next);
            showToast(`Signed in as ${next.name}`);
          }}
          onSignOut={() => {
            setProfile((prev) => ({ ...prev, signedIn: false }));
            showToast("Signed out");
          }}
          onClose={() => setProfileModalOpen(false)}
        />
      )}

      {helpTopic && (
        <HelpInfoModal topic={helpTopic} onClose={() => setHelpTopic(null)} />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 md:bottom-6 z-50 px-4 py-2.5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-xs font-medium shadow-lg border border-[#FBF9F5]/20"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
