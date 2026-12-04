import React from "react";
import { CURIOSITY_CATEGORIES, DESTINATIONS, EXPERIENCES } from "../data/cambodia";
import type { CategorySlug, Experience } from "../types/domner";
import { filterDestinations, filterExperiences } from "../utils/planner";
import {
  CambodiaGoogleMap,
  type ResolvedMapPlace,
} from "./CambodiaGoogleMap";
import {
  ArrowRightIcon,
  HeartIcon,
  MapPinIcon,
  SearchIcon,
} from "./DomnerIcons";

interface ExploreViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  selectedCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenDestination: (id: string) => void;
  onOpenExperience: (exp: Experience) => void;
  showMap: boolean;
  onToggleShowMap: () => void;
  onAddPlaceToPlan: (place: ResolvedMapPlace) => void;
}

export function ExploreView({
  query,
  onQueryChange,
  selectedCategory,
  onSelectCategory,
  favorites,
  onToggleFavorite,
  onOpenDestination,
  onOpenExperience,
  showMap,
  onToggleShowMap,
  onAddPlaceToPlan,
}: ExploreViewProps) {
  const matchedDestinations = filterDestinations(
    DESTINATIONS,
    query,
    selectedCategory
  );
  const matchedExperiences = filterExperiences(
    EXPERIENCES,
    query,
    selectedCategory
  );

  const hasResults =
    matchedDestinations.length > 0 || matchedExperiences.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#556159]">
            EXPLORE CAMBODIA
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#173D2D] [text-wrap:balance]">
            Find your pace across the Kingdom.
          </h1>
          <p className="mt-2 text-base text-[#556159]">
            Filter by region, Khmer name, or curiosity to uncover places and
            local experiences.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleShowMap}
          aria-pressed={showMap}
          className={`h-10 px-4 inline-flex items-center gap-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer ${
            showMap
              ? "bg-[#173D2D] text-[#FBF9F5] border-[#173D2D]"
              : "bg-[#FBF9F5] text-[#173D2D] border-[#173D2D]/20 hover:bg-[#173D2D]/6"
          }`}
        >
          <MapPinIcon size={15} />
          <span>{showMap ? "Hide Cambodia Map" : "Show Cambodia Map"}</span>
        </button>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-xl">
            <SearchIcon
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#556159] pointer-events-none"
            />
            <label htmlFor="explore-search-input" className="sr-only">
              Search destinations and experiences
            </label>
            <input
              id="explore-search-input"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search Siem Reap, កំពត, pepper farm, island..."
              className="w-full h-11 pl-10 pr-4 bg-[#FBF9F5] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E] placeholder:text-[#556159]/75"
            />
          </div>
          {(query || selectedCategory !== "all") && (
            <button
              type="button"
              onClick={() => {
                onQueryChange("");
                onSelectCategory("all");
              }}
              className="h-11 px-4 rounded-md border border-[#173D2D]/20 text-sm font-medium text-[#173D2D] hover:bg-[#173D2D]/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
            >
              Clear filters
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter by curiosity category"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => onSelectCategory("all")}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#173D2D] text-[#FBF9F5]"
                : "bg-[#FBF9F5] text-[#556159] border border-[#173D2D]/12 hover:text-[#173D2D]"
            }`}
          >
            All ({DESTINATIONS.length + EXPERIENCES.length})
          </button>
          {CURIOSITY_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#173D2D] text-[#FBF9F5]"
                    : "bg-[#FBF9F5] text-[#556159] border border-[#173D2D]/12 hover:text-[#173D2D]"
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>
      </div>

      {showMap && (
        <section aria-label="Interactive Cambodia Google Map" className="mt-8">
          <CambodiaGoogleMap
            onOpenDestination={onOpenDestination}
            onAddPlaceToPlan={onAddPlaceToPlan}
          />
        </section>
      )}

      {!hasResults ? (
        <div className="mt-12 p-10 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg text-center max-w-xl mx-auto">
          <h2 className="font-editorial text-2xl font-medium text-[#173D2D]">
            No matching places yet
          </h2>
          <p className="mt-2 text-sm text-[#556159]">
            Try clearing your search or exploring all categories across Siem
            Reap, Kampot, Koh Rong, and Phnom Penh.
          </p>
          <button
            type="button"
            onClick={() => {
              onQueryChange("");
              onSelectCategory("all");
            }}
            className="mt-5 h-10 px-5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] transition-colors cursor-pointer"
          >
            Reset search
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {matchedDestinations.length > 0 && (
            <section>
              <h2 className="font-editorial text-2xl font-medium text-[#173D2D] mb-5">
                Destinations ({matchedDestinations.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {matchedDestinations.map((dest) => {
                  const isSaved = favorites.includes(dest.id);
                  return (
                    <article
                      key={dest.id}
                      className="group relative flex flex-col bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg overflow-hidden hover:border-[#173D2D]/30 hover:shadow-md transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(dest.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${dest.name} from favorites`
                            : `Save ${dest.name}`
                        }
                        aria-pressed={isSaved}
                        className={`absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                          isSaved
                            ? "bg-[#173D2D] text-[#FBF9F5]"
                            : "bg-[#FBF9F5]/92 text-[#173D2D] hover:bg-[#FBF9F5]"
                        }`}
                      >
                        <HeartIcon size={17} filled={isSaved} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDestination(dest.id)}
                        className="flex flex-col flex-1 text-left cursor-pointer"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#173D2D]/10">
                          <img
                            src={dest.image}
                            alt={dest.alt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#556159]">
                              {dest.categoryLabel} · {dest.suggestedDays} days
                            </div>
                            <div className="mt-1.5 flex items-baseline justify-between gap-2">
                              <h3 className="font-editorial text-xl font-medium text-[#173D2D]">
                                {dest.name}
                              </h3>
                              <span className="font-khmer text-sm text-[#556159]">
                                {dest.khmerName}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm text-[#556159] line-clamp-2">
                              {dest.description}
                            </p>
                          </div>
                          <div className="pt-3 border-t border-[#173D2D]/10 flex items-center justify-between text-xs text-[#556159]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPinIcon size={14} className="text-[#173D2D]" />
                              {dest.bestSeason}
                            </span>
                            <ArrowRightIcon size={15} className="text-[#173D2D]" />
                          </div>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {matchedExperiences.length > 0 && (
            <section>
              <h2 className="font-editorial text-2xl font-medium text-[#173D2D] mb-5">
                Local Experiences ({matchedExperiences.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {matchedExperiences.map((exp) => {
                  const isSaved = favorites.includes(exp.id);
                  return (
                    <article
                      key={exp.id}
                      className="group relative flex flex-col bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg overflow-hidden hover:border-[#173D2D]/30 hover:shadow-md transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(exp.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${exp.title} from favorites`
                            : `Save ${exp.title}`
                        }
                        aria-pressed={isSaved}
                        className={`absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                          isSaved
                            ? "bg-[#173D2D] text-[#FBF9F5]"
                            : "bg-[#FBF9F5]/92 text-[#173D2D] hover:bg-[#FBF9F5]"
                        }`}
                      >
                        <HeartIcon size={17} filled={isSaved} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenExperience(exp)}
                        className="flex flex-col flex-1 text-left cursor-pointer"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#173D2D]/10">
                          <img
                            src={exp.image}
                            alt={exp.alt}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${exp.imageFocusClass} transition-transform duration-300 group-hover:scale-[1.03]`}
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#556159]">
                              {exp.destinationName} · {exp.subtitle}
                            </div>
                            <h3 className="mt-1.5 font-editorial text-xl font-medium text-[#173D2D]">
                              {exp.title}
                            </h3>
                            <p className="mt-1.5 text-xs text-[#556159]">
                              {exp.groupSize} · {exp.highlights[0]}
                            </p>
                          </div>
                          <div className="pt-3 border-t border-[#173D2D]/10 flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#173D2D] tabular-nums">
                              From ${exp.pricePerPerson} / person · {exp.durationLabel}
                            </span>
                            <ArrowRightIcon size={15} className="text-[#173D2D]" />
                          </div>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
