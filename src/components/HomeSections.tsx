import React, { useState } from "react";
import {
  CURIOSITY_CATEGORIES,
  DESTINATIONS,
  EXPERIENCES,
  HERO_IMAGES,
  UI_COPY,
} from "../data/cambodia";
import type { CategorySlug, Destination, Experience, LanguageCode } from "../types/domner";
import {
  ArrowRightIcon,
  CalendarIcon,
  CategoryIcon,
  HeartIcon,
  LeafJourneyIcon,
  MapPinIcon,
  TempleIcon,
} from "./DomnerIcons";

interface HomeSectionsProps {
  language: LanguageCode;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenDestination: (id: string) => void;
  onOpenExperience: (exp: Experience) => void;
  onExploreAll: () => void;
  onOpenMap: () => void;
  onSelectCategory: (category: Exclude<CategorySlug, "all">) => void;
  onOpenPlanner: () => void;
}

export function HomeSections({
  language,
  favorites,
  onToggleFavorite,
  onOpenDestination,
  onOpenExperience,
  onExploreAll,
  onOpenMap,
  onSelectCategory,
  onOpenPlanner,
}: HomeSectionsProps) {
  const copy = UI_COPY[language];
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const featuredDestinations = DESTINATIONS.filter((d) => d.featuredOnHome);
  const featuredExperiences = EXPERIENCES.filter((e) => e.featuredOnHome);

  return (
    <>
      {/* Intro Value Strip */}
      <section
        aria-label="DOMNER cultural values"
        className="bg-[#FBF9F5] border-b border-[#173D2D]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
          <div className="flex items-center gap-3 text-sm font-medium text-[#173D2D]">
            <TempleIcon size={22} className="text-[#173D2D] shrink-0" />
            <span>Rooted in local culture</span>
          </div>
          <div className="flex items-center gap-3 text-sm font-medium text-[#173D2D]">
            <LeafJourneyIcon size={22} className="text-[#173D2D] shrink-0" />
            <span>Made for meaningful journeys</span>
          </div>
          <div className="flex items-center gap-3 text-sm font-medium text-[#173D2D]">
            <HeartIcon size={22} className="text-[#173D2D] shrink-0" />
            <span>A little closer to the real Cambodia</span>
          </div>
        </div>
      </section>

      {/* Featured Destinations Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#556159]">
              {copy.destinationsEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#173D2D] [text-wrap:balance]">
              {copy.destinationsHeading}
            </h2>
            <p className="mt-2.5 text-base text-[#556159]">
              {copy.destinationsSub}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 self-start md:self-auto">
            <button
              type="button"
              onClick={onOpenMap}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-md border border-[#173D2D]/20 text-xs font-semibold text-[#173D2D] hover:bg-[#173D2D]/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPinIcon size={15} />
              <span>View on Google Map</span>
            </button>
            <button
              type="button"
              onClick={onExploreAll}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#173D2D] hover:text-[#102D21] underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore all destinations</span>
              <ArrowRightIcon size={17} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredDestinations.map((dest: Destination) => {
            const isSaved = favorites.includes(dest.id);
            return (
              <article
                key={dest.id}
                className="group relative flex flex-col bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#173D2D]/30 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onToggleFavorite(dest.id)}
                  aria-label={isSaved ? `Remove ${dest.name} from favorites` : `Save ${dest.name}`}
                  aria-pressed={isSaved}
                  className={`absolute top-3 right-3 z-20 w-10 h-10 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer ${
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
                  aria-label={`Explore ${dest.name}`}
                  className="flex flex-col flex-1 text-left cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#173D2D]/10">
                    {!failedImages[dest.id] ? (
                      <img
                        src={dest.image}
                        alt={dest.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [dest.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#173D2D]/15 to-[#173D2D]/5 text-[#173D2D]">
                        <TempleIcon size={36} />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#556159]">
                        <span>{dest.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{dest.suggestedDays} days</span>
                      </div>

                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <h3 className="font-editorial text-xl font-medium text-[#173D2D] group-hover:underline underline-offset-4">
                          {dest.name}
                        </h3>
                        <span className="font-khmer text-sm text-[#556159] shrink-0">
                          {dest.khmerName}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm text-[#556159] leading-relaxed">
                        {dest.tagline}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#173D2D]/10 flex items-center justify-between gap-2 text-xs text-[#556159]">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <MapPinIcon size={14} className="text-[#173D2D] shrink-0" />
                        <span className="truncate">{dest.regionLabel}</span>
                      </span>
                      <ArrowRightIcon
                        size={16}
                        className="text-[#173D2D] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Curiosity Categories Grid */}
      <section className="bg-[#FBF9F5] border-y border-[#173D2D]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#556159]">
                {copy.categoriesEyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#173D2D] [text-wrap:balance]">
                {copy.categoriesHeading}
              </h2>
            </div>
            <p className="text-base text-[#556159]">{copy.categoriesSub}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CURIOSITY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="group p-5 bg-[#F7F5F0] hover:bg-[#173D2D] border border-[#173D2D]/12 rounded-lg flex items-center justify-between gap-4 text-left transition-colors duration-200 cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-12 h-12 rounded-md bg-[#FBF9F5] group-hover:bg-[#FBF9F5]/14 border border-[#173D2D]/10 group-hover:border-[#FBF9F5]/20 inline-flex items-center justify-center text-[#173D2D] group-hover:text-[#FBF9F5] shrink-0 transition-colors">
                    <CategoryIcon category={cat.id} size={24} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-editorial text-lg font-medium text-[#173D2D] group-hover:text-[#FBF9F5] truncate">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-[#556159] group-hover:text-[#E9DFCE]/90 truncate mt-0.5">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowRightIcon
                  size={17}
                  className="text-[#173D2D] group-hover:text-[#FBF9F5] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Trip Planner Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch bg-[#173D2D] text-[#FBF9F5] rounded-lg overflow-hidden border border-[#173D2D]/15">
          <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px]">
            {!failedImages["planner-flatlay"] ? (
              <img
                src={HERO_IMAGES.plannerFlatlay}
                alt="Open Cambodian travel journal, map, brass compass, and iced coffee on linen"
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, "planner-flatlay": true }))
                }
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#204C39] flex items-center justify-center">
                <CalendarIcon size={40} className="text-[#F2DEC0]" />
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/60 via-transparent to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto inline-flex items-center gap-3 px-4 py-3 rounded-md bg-[#FBF9F5] text-[#173D2D] shadow-md">
              <CalendarIcon size={20} className="text-[#173D2D] shrink-0" />
              <div className="text-xs leading-snug">
                <span className="block text-[#556159]">A little planning.</span>
                <strong className="font-semibold text-[#173D2D]">
                  A world of possibilities.
                </strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#F2DEC0]">
              {copy.plannerEyebrow}
            </p>
            <h2 className="mt-3 font-editorial text-3xl sm:text-4xl font-medium leading-tight text-[#FBF9F5] [text-wrap:balance]">
              {copy.plannerHeading}
            </h2>
            <p className="mt-4 text-base text-[#E9DFCE]/90 leading-relaxed max-w-lg">
              {copy.plannerBody}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="h-11 px-6 inline-flex items-center gap-2 rounded-md bg-[#FBF9F5] text-[#173D2D] text-sm font-semibold hover:bg-[#F2DEC0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{copy.plannerCta}</span>
                <ArrowRightIcon size={16} />
              </button>
              <span className="text-xs text-[#E9DFCE]/80">
                Your pace. Your people. Your Cambodia.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Demo Experiences */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#556159]">
              {copy.experiencesEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#173D2D] [text-wrap:balance]">
              {copy.experiencesHeading}
            </h2>
            <p className="mt-2.5 text-base text-[#556159]">
              {copy.experiencesSub}
            </p>
          </div>
          <span className="text-xs font-medium text-[#556159] tracking-wide whitespace-nowrap shrink-0">
            Curated demo experiences · Sample pricing
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredExperiences.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => onOpenExperience(exp)}
              className="group bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg overflow-hidden text-left flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#173D2D]/30 hover:shadow-md cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#173D2D]/10">
                {!failedImages[exp.id] ? (
                  <img
                    src={exp.image}
                    alt={exp.alt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [exp.id]: true }))
                    }
                    className={`w-full h-full object-cover ${exp.imageFocusClass} transition-transform duration-300 group-hover:scale-[1.03]`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#173D2D]/10 text-[#173D2D]">
                    <TempleIcon size={32} />
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#556159]">
                    {exp.destinationName} · {exp.subtitle}
                  </div>
                  <h3 className="mt-2 font-editorial text-xl font-medium text-[#173D2D] group-hover:underline underline-offset-4">
                    {exp.title}
                  </h3>
                </div>

                <div className="pt-3 border-t border-[#173D2D]/10 flex items-center justify-between gap-2 text-xs text-[#556159]">
                  <span className="tabular-nums font-medium text-[#1A241E]">
                    From ${exp.pricePerPerson} / person · {exp.durationLabel}
                  </span>
                  <ArrowRightIcon
                    size={16}
                    className="text-[#173D2D] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
