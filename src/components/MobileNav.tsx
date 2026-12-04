import React from "react";
import { UI_COPY } from "../data/cambodia";
import type { LanguageCode, NavTab } from "../types/domner";
import {
  CalendarIcon,
  HeartIcon,
  SearchIcon,
  TempleIcon,
  UserIcon,
} from "./DomnerIcons";

interface MobileNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: LanguageCode;
  favoritesCount: number;
}

export function MobileNav({
  activeTab,
  onSelectTab,
  language,
  favoritesCount,
}: MobileNavProps) {
  const copy = UI_COPY[language].nav;

  const items: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "home", label: copy.home, icon: <TempleIcon size={19} /> },
    { id: "explore", label: copy.explore, icon: <SearchIcon size={19} /> },
    { id: "planner", label: "Plan", icon: <CalendarIcon size={19} /> },
    { id: "bookings", label: copy.bookings, icon: <UserIcon size={19} /> },
    {
      id: "favorites",
      label: "Saved",
      icon: <HeartIcon size={19} />,
      badge: favoritesCount,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-[#173D2D]/12 px-2 flex items-center justify-around"
    >
      {items.map((item) => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`relative flex flex-col items-center justify-center min-w-[56px] h-11 px-2 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
              active
                ? "text-[#173D2D] font-semibold"
                : "text-[#556159] hover:text-[#173D2D]"
            }`}
          >
            <span className="relative">
              {item.icon}
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#173D2D] text-[#FBF9F5] text-[10px] leading-4 text-center tabular-nums">
                  {item.badge}
                </span>
              )}
            </span>
            <span className="mt-0.5 whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
