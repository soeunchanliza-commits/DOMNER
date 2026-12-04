import React, { useEffect, useRef, useState } from "react";
import { DESTINATIONS, HERO_SLIDES, UI_COPY } from "../data/cambodia";
import type { LanguageCode } from "../types/domner";
import { ArrowRightIcon, MapPinIcon, SearchIcon } from "./DomnerIcons";

interface HeroSectionProps {
  language: LanguageCode;
  onSearchSubmit: (query: string) => void;
  onOpenDestination: (destinationId: string) => void;
}

export function HeroSection({
  language,
  onSearchSubmit,
  onOpenDestination,
}: HeroSectionProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const slide = HERO_SLIDES[slideIndex];
  const copy = UI_COPY[language];

  const matchingSuggestions = DESTINATIONS.filter((dest) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      dest.name.toLowerCase().includes(q) ||
      dest.khmerName.includes(q) ||
      dest.regionLabel.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    onSearchSubmit(query);
  };

  return (
    <section className="relative min-h-[580px] lg:min-h-[640px] flex flex-col justify-between overflow-hidden bg-[#173D2D]">
      {!imgError[slide.id] ? (
        <img
          src={slide.image}
          alt={slide.alt}
          referrerPolicy="no-referrer"
          onError={() =>
            setImgError((prev) => ({ ...prev, [slide.id]: true }))
          }
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#173D2D] via-[#204C39] to-[#0E241A]"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0D2118]/85 via-[#0D2118]/55 to-[#0D2118]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/75 via-transparent to-[#0D2118]/30"
      />

      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-8 flex-1 flex flex-col justify-center">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E9DFCE]">
            {slide.eyebrow}
          </p>

          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.75rem] font-medium leading-[1.08] tracking-tight text-[#FBF9F5] [text-wrap:balance]">
            {copy.heroTitleLead}
            <br />
            <em className="italic font-normal text-[#F2DEC0]">
              {copy.heroTitleAccent}
            </em>
          </h1>

          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#E9DFCE]/95 max-w-xl">
            {copy.heroSubtitle}
          </p>

          <div ref={searchBoxRef} className="relative mt-8 max-w-xl">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 bg-[#FBF9F5] rounded-lg shadow-lg border border-[#173D2D]/15"
            >
              <div className="flex items-center gap-3 px-3 py-1.5 flex-1 min-w-0">
                <MapPinIcon
                  size={20}
                  className="text-[#173D2D] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="hero-destination-search"
                    className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#556159]"
                  >
                    {copy.searchLabel}
                  </label>
                  <input
                    id="hero-destination-search"
                    type="text"
                    value={query}
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setDropdownOpen(true);
                    }}
                    placeholder={copy.searchPlaceholder}
                    autoComplete="off"
                    className="w-full bg-transparent text-sm sm:text-base font-medium text-[#1A241E] placeholder:text-[#556159]/75 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-11 px-5 inline-flex items-center justify-center gap-2 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SearchIcon size={17} />
                <span>{copy.exploreBtn}</span>
              </button>
            </form>

            {dropdownOpen && (
              <div
                role="listbox"
                aria-label="Destination suggestions"
                className="absolute left-0 right-0 top-full mt-2 bg-[#FBF9F5] border border-[#173D2D]/15 rounded-lg shadow-xl overflow-hidden z-30"
              >
                <div className="px-4 py-2 border-b border-[#173D2D]/10 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#556159]">
                  Cambodia Destinations
                </div>
                {matchingSuggestions.length > 0 ? (
                  <ul className="divide-y divide-[#173D2D]/8">
                    {matchingSuggestions.map((dest) => (
                      <li key={dest.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(dest.name);
                            setDropdownOpen(false);
                            onSearchSubmit(dest.name);
                          }}
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#173D2D]/6 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <MapPinIcon
                              size={16}
                              className="text-[#173D2D] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#1A241E]">
                                {dest.name}{" "}
                                <span className="font-khmer font-normal text-[#556159] ml-1">
                                  {dest.khmerName}
                                </span>
                              </div>
                              <div className="text-xs text-[#556159] truncate">
                                {dest.regionLabel} · {dest.categoryLabel}
                              </div>
                            </div>
                          </div>
                          <ArrowRightIcon
                            size={15}
                            className="text-[#173D2D] shrink-0"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-3 text-sm text-[#556159]">
                    Press Explore to search across all Cambodia experiences for “{query}”.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#FBF9F5]/90">
            <span className="text-xs font-medium text-[#E9DFCE]">
              {copy.inspirationPrefix}
            </span>
            {["Siem Reap", "Kampot", "Koh Rong"].map((place) => {
              const target = DESTINATIONS.find((d) => d.name === place);
              return (
                <button
                  key={place}
                  type="button"
                  onClick={() => {
                    if (target) onOpenDestination(target.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FBF9F5]/14 hover:bg-[#FBF9F5]/24 border border-[#FBF9F5]/25 text-xs font-medium text-[#FBF9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{place}</span>
                  <ArrowRightIcon size={12} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Hero Strip: Slide pagination on left, location callout positioned clear of floating controls */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div
          aria-label="Hero slide controls"
          className="inline-flex items-center gap-4 text-[#FBF9F5]"
        >
          <div className="text-sm font-medium tabular-nums tracking-wider">
            <span className="text-lg font-semibold">{slide.indexLabel}</span>
            <span className="mx-1.5 text-[#E9DFCE]/60">/</span>
            <span className="text-[#E9DFCE]/80">0{HERO_SLIDES.length}</span>
          </div>
          <div className="flex items-center gap-2">
            {HERO_SLIDES.map((s, idx) => {
              const active = idx === slideIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Show slide ${idx + 1}: ${s.locationName}`}
                  aria-pressed={active}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active
                      ? "w-7 bg-[#FBF9F5]"
                      : "w-2 bg-[#FBF9F5]/45 hover:bg-[#FBF9F5]/75"
                  }`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenDestination(slide.destinationId)}
          className="sm:mr-56 md:mr-64 inline-flex items-center gap-3 px-4 py-2.5 rounded-md bg-[#0D2118]/75 backdrop-blur-md border border-[#FBF9F5]/20 text-left text-[#FBF9F5] hover:bg-[#0D2118]/90 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <MapPinIcon size={19} className="text-[#F2DEC0] shrink-0" />
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#E9DFCE]/85">
              {slide.locationBadgeLabel}
            </span>
            <span className="block text-sm font-medium text-[#FBF9F5] truncate">
              {slide.locationName}
            </span>
          </span>
          <ArrowRightIcon size={16} className="text-[#F2DEC0] shrink-0 ml-1" />
        </button>
      </div>
    </section>
  );
}
