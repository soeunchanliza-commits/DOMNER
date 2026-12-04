import React from "react";
import type { Booking } from "../types/domner";
import { ArrowRightIcon, CalendarIcon, MapPinIcon } from "./DomnerIcons";

interface BookingsViewProps {
  bookings: Booking[];
  onCancelBooking: (id: string) => void;
  onExploreExperiences: () => void;
}

export function BookingsView({
  bookings,
  onCancelBooking,
  onExploreExperiences,
}: BookingsViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="pb-6 border-b border-[#173D2D]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#556159]">
            YOUR DOMNER RESERVATIONS
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#173D2D]">
            Bookings & Upcoming Moments
          </h1>
        </div>
        <button
          type="button"
          onClick={onExploreExperiences}
          className="h-10 px-4 inline-flex items-center gap-2 rounded-md border border-[#173D2D]/20 text-sm font-semibold text-[#173D2D] hover:bg-[#173D2D]/6 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <span>Browse experiences</span>
          <ArrowRightIcon size={15} />
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="mt-10 p-10 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg text-center">
          <CalendarIcon size={32} className="mx-auto text-[#173D2D]/70" />
          <h2 className="mt-3 font-editorial text-2xl font-medium text-[#173D2D]">
            No bookings yet
          </h2>
          <p className="mt-2 text-sm text-[#556159] max-w-md mx-auto">
            Select any curated experience across Siem Reap, Kampot, Koh Rong, or
            Phnom Penh to reserve your spot.
          </p>
          <button
            type="button"
            onClick={onExploreExperiences}
            className="mt-5 h-10 px-5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] transition-colors cursor-pointer"
          >
            Explore Experiences
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="p-6 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="tabular-nums text-[#173D2D]">
                    {bk.reference}
                  </span>
                  <span aria-hidden="true" className="text-[#556159]">
                    ·
                  </span>
                  <span
                    className={
                      bk.status === "Confirmed"
                        ? "text-[#173D2D]"
                        : "text-[#9A3412]"
                    }
                  >
                    {bk.status}
                  </span>
                  <span aria-hidden="true" className="text-[#556159]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#556159]">
                    <MapPinIcon size={13} className="text-[#173D2D]" />
                    {bk.destinationName}
                  </span>
                </div>

                <h2 className="font-editorial text-xl font-medium text-[#173D2D]">
                  {bk.experienceTitle}
                </h2>

                <p className="text-sm text-[#556159] tabular-nums">
                  Date: {bk.date} · {bk.guests}{" "}
                  {bk.guests === 1 ? "guest" : "guests"} · Lead traveler:{" "}
                  {bk.travelerName}
                  {bk.paymentSummary && (
                    <>
                      {" · "}
                      <span className="font-medium text-[#173D2D]">
                        Paid via {bk.paymentSummary}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex md:flex-col items-center md:items-end justify-between gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-[#173D2D]/10 shrink-0">
                <div className="font-editorial text-2xl font-medium text-[#173D2D] tabular-nums">
                  ${bk.totalUsd}
                </div>
                {bk.status === "Confirmed" && (
                  <button
                    type="button"
                    onClick={() => onCancelBooking(bk.id)}
                    className="text-xs font-medium text-[#556159] hover:text-[#9A3412] underline underline-offset-4 cursor-pointer"
                  >
                    Cancel reservation
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
