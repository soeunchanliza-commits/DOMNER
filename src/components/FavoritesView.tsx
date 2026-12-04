import React from "react";
import { DESTINATIONS, EXPERIENCES } from "../data/cambodia";
import type { Experience } from "../types/domner";
import { ArrowRightIcon, HeartIcon, MapPinIcon } from "./DomnerIcons";

interface FavoritesViewProps {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenDestination: (id: string) => void;
  onOpenExperience: (exp: Experience) => void;
  onExplore: () => void;
}

export function FavoritesView({
  favorites,
  onToggleFavorite,
  onOpenDestination,
  onOpenExperience,
  onExplore,
}: FavoritesViewProps) {
  const savedDestinations = DESTINATIONS.filter((d) => favorites.includes(d.id));
  const savedExperiences = EXPERIENCES.filter((e) => favorites.includes(e.id));
  const totalSaved = savedDestinations.length + savedExperiences.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="pb-6 border-b border-[#173D2D]/12">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#556159]">
          SAVED PLACES & MOMENTS
        </p>
        <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#173D2D]">
          Your Cambodia Favorites ({totalSaved})
        </h1>
      </div>

      {totalSaved === 0 ? (
        <div className="mt-10 p-10 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg text-center max-w-xl mx-auto">
          <HeartIcon size={32} className="mx-auto text-[#173D2D]/70" />
          <h2 className="mt-3 font-editorial text-2xl font-medium text-[#173D2D]">
            Nothing saved yet
          </h2>
          <p className="mt-2 text-sm text-[#556159]">
            Tap the heart on any destination or local experience to keep it
            here while you plan your journey.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-5 h-10 px-5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] transition-colors cursor-pointer"
          >
            Explore Cambodia
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {savedDestinations.length > 0 && (
            <section>
              <h2 className="font-editorial text-2xl font-medium text-[#173D2D] mb-4">
                Saved Destinations
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {savedDestinations.map((dest) => (
                  <article
                    key={dest.id}
                    className="relative bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(dest.id)}
                      aria-label={`Remove ${dest.name} from favorites`}
                      className="absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#173D2D] text-[#FBF9F5] cursor-pointer"
                    >
                      <HeartIcon size={17} filled />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDestination(dest.id)}
                      className="text-left flex-1 flex flex-col cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={dest.image}
                          alt={dest.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-editorial text-xl font-medium text-[#173D2D]">
                              {dest.name}
                            </h3>
                            <span className="font-khmer text-sm text-[#556159]">
                              {dest.khmerName}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-[#556159]">
                            {dest.tagline}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-[#173D2D]/10 flex items-center justify-between text-xs text-[#173D2D] font-medium">
                          <span className="inline-flex items-center gap-1">
                            <MapPinIcon size={14} />
                            {dest.regionLabel}
                          </span>
                          <ArrowRightIcon size={15} />
                        </div>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {savedExperiences.length > 0 && (
            <section>
              <h2 className="font-editorial text-2xl font-medium text-[#173D2D] mb-4">
                Saved Experiences
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {savedExperiences.map((exp) => (
                  <article
                    key={exp.id}
                    className="relative bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(exp.id)}
                      aria-label={`Remove ${exp.title} from favorites`}
                      className="absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#173D2D] text-[#FBF9F5] cursor-pointer"
                    >
                      <HeartIcon size={17} filled />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenExperience(exp)}
                      className="text-left flex-1 flex flex-col cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={exp.image}
                          alt={exp.alt}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${exp.imageFocusClass}`}
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#556159]">
                            {exp.destinationName} · {exp.subtitle}
                          </div>
                          <h3 className="mt-1 font-editorial text-xl font-medium text-[#173D2D]">
                            {exp.title}
                          </h3>
                        </div>
                        <div className="pt-3 border-t border-[#173D2D]/10 flex items-center justify-between text-xs font-semibold text-[#173D2D] tabular-nums">
                          <span>
                            From ${exp.pricePerPerson} / person · {exp.durationLabel}
                          </span>
                          <ArrowRightIcon size={15} />
                        </div>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
