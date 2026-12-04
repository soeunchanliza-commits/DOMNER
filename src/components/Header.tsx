import React from "react";
import { UI_COPY } from "../data/cambodia";
import type { LanguageCode, NavTab, TravelerProfile } from "../types/domner";
import { ArrowRightIcon, GlobeIcon, SearchIcon, TempleIcon, UserIcon } from "./DomnerIcons";

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: LanguageCode;
  onToggleLanguage: () => void;
  onSearchClick: () => void;
  onOpenProfile: () => void;
  profile: TravelerProfile;
  favoritesCount: number;
  bookingsCount: number;
}

export function Header({
  activeTab,
  onSelectTab,
  language,
  onToggleLanguage,
  onSearchClick,
  onOpenProfile,
  profile,
  favoritesCount,
  bookingsCount,
}: HeaderProps) {
  const copy = UI_COPY[language].nav;

  const navItems: { id: NavTab; label: string; count?: number }[] = [
    { id: "home", label: copy.home },
    { id: "explore", label: copy.explore },
    { id: "planner", label: copy.planner },
    { id: "bookings", label: copy.bookings, count: bookingsCount },
    { id: "favorites", label: copy.favorites, count: favoritesCount },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#173D2D]/10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        <button
          type="button"
          onClick={() => onSelectTab("home")}
          aria-label="DOMNER home"
          className="inline-flex items-center gap-2 text-[#173D2D] whitespace-nowrap shrink-0 py-1.5 rounded-md hover:opacity-85 transition-opacity cursor-pointer"
        >
          <TempleIcon size={24} className="text-[#173D2D] shrink-0" />
          <span className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-[#173D2D]">
            DOMNER
          </span>
          <span className="font-khmer text-xs sm:text-sm font-medium text-[#556159]">
            ដំណើរ
          </span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#173D2D] font-semibold"
                    : "text-[#556159] hover:text-[#173D2D]"
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === "number" && item.count > 0 && (
                  <span className="ml-1.5 text-xs tabular-nums text-[#556159]">
                    {" "}
                    ({item.count})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#173D2D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onSearchClick}
            aria-label="Search destinations"
            className="w-9 h-9 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-md text-[#173D2D] hover:bg-[#173D2D]/6 transition-colors cursor-pointer"
          >
            <SearchIcon size={18} />
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={`Switch language, current ${language}`}
            className="h-9 sm:h-10 px-2 sm:px-2.5 inline-flex items-center gap-1 sm:gap-1.5 rounded-md text-xs font-semibold tracking-wider text-[#173D2D] hover:bg-[#173D2D]/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GlobeIcon size={15} />
            <span>{language}</span>
          </button>

          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-5 w-px bg-[#173D2D]/15 mx-0.5"
          />

          <button
            type="button"
            onClick={onOpenProfile}
            className="h-9 sm:h-10 px-2.5 sm:px-3.5 inline-flex items-center gap-1.5 sm:gap-2 rounded-md bg-[#173D2D] text-[#FBF9F5] text-xs sm:text-sm font-medium hover:bg-[#102D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {profile.signedIn ? (
              <>
                <UserIcon size={15} />
                <span className="max-w-[90px] sm:max-w-[110px] truncate">
                  {profile.name.split(" ")[0]}
                </span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRightIcon size={14} />
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
