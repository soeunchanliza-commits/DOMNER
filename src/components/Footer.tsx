import React from "react";
import type { NavTab } from "../types/domner";
import { TempleIcon } from "./DomnerIcons";

export type HelpTopic = "help" | "faq" | "contact" | "privacy" | "terms";

interface FooterProps {
  onSelectTab: (tab: NavTab) => void;
  onOpenHelp: (topic: HelpTopic) => void;
}

export function Footer({ onSelectTab, onOpenHelp }: FooterProps) {
  return (
    <footer className="bg-[#173D2D] text-[#E9DFCE] border-t border-[#173D2D]/20 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-[#FBF9F5]/12">
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onSelectTab("home")}
              className="inline-flex items-center gap-2.5 text-[#FBF9F5] cursor-pointer"
            >
              <TempleIcon size={28} className="text-[#F2DEC0]" />
              <span className="font-editorial text-xl font-semibold tracking-tight">
                DOMNER
              </span>
              <span className="font-khmer text-sm text-[#E9DFCE]/85">ដំណើរ</span>
            </button>
            <p className="mt-3 text-sm font-medium text-[#FBF9F5]">
              Your Journey, Your Cambodia.
            </p>
            <p className="mt-2 text-sm text-[#E9DFCE]/80 max-w-sm leading-relaxed">
              For the places you’ve dreamed of. And the ones you haven’t
              discovered yet.
            </p>
          </div>

          <div className="lg:col-span-2 flex flex-col items-start gap-2.5">
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#F2DEC0] mb-1">
              THE JOURNEY
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab("home")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("explore")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("planner")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Plan a Trip
            </button>
          </div>

          <div className="lg:col-span-2 flex flex-col items-start gap-2.5">
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#F2DEC0] mb-1">
              YOUR DOMNER
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab("bookings")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Bookings
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("favorites")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Favorites
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("profile")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Profile
            </button>
          </div>

          <div className="lg:col-span-3 flex flex-col items-start gap-2.5">
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#F2DEC0] mb-1">
              HERE TO HELP
            </h3>
            <button
              type="button"
              onClick={() => onOpenHelp("help")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Help Center
            </button>
            <button
              type="button"
              onClick={() => onOpenHelp("faq")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Frequently Asked Questions
            </button>
            <button
              type="button"
              onClick={() => onOpenHelp("contact")}
              className="text-sm text-[#E9DFCE]/85 hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#E9DFCE]/75">
          <span>© 2026 DOMNER. Made for meaningful journeys.</span>
          <span>Interactive prototype · Sample content</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenHelp("privacy")}
              className="hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onOpenHelp("terms")}
              className="hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Terms
            </button>
            <span>Cambodia, with care.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
