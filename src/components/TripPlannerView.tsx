import React, { useState } from "react";
import { DESTINATIONS, EXPERIENCES } from "../data/cambodia";
import type { ItineraryStop } from "../types/domner";
import { calculateTripTotals, sortStopsByDay } from "../utils/planner";
import {
  CambodiaGoogleMap,
  type ResolvedMapPlace,
} from "./CambodiaGoogleMap";
import { ArrowRightIcon, CalendarIcon, MapPinIcon } from "./DomnerIcons";

interface TripPlannerViewProps {
  stops: ItineraryStop[];
  travelers: number;
  onChangeTravelers: (n: number) => void;
  onAddStop: (stop: Omit<ItineraryStop, "id">) => void;
  onRemoveStop: (id: string) => void;
  onClearStops: () => void;
  onExploreMore: () => void;
  onOpenDestination: (id: string) => void;
  onOpenTripCheckout: () => void;
}

export function TripPlannerView({
  stops,
  travelers,
  onChangeTravelers,
  onAddStop,
  onRemoveStop,
  onClearStops,
  onExploreMore,
  onOpenDestination,
  onOpenTripCheckout,
}: TripPlannerViewProps) {
  const [day, setDay] = useState(1);
  const [destinationId, setDestinationId] = useState("siem-reap");
  const [timeOfDay, setTimeOfDay] = useState<ItineraryStop["timeOfDay"]>("Morning");
  const [title, setTitle] = useState("");
  const [durationHours, setDurationHours] = useState(3);
  const [estimatedCostUsd, setEstimatedCostUsd] = useState(35);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [showRouteMap, setShowRouteMap] = useState(false);

  const sortedStops = sortStopsByDay(stops);
  const totals = calculateTripTotals(sortedStops, travelers);

  const handleAddMapPlace = (place: ResolvedMapPlace) => {
    onAddStop({
      day: Math.max(1, totals.daysCount || 1),
      destinationId: place.destinationId ?? "siem-reap",
      title: place.name,
      timeOfDay: "Afternoon",
      durationHours: 2.5,
      estimatedCostUsd: 25,
      notes: place.address,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setFormError("Please enter an activity or place name for this stop.");
      return;
    }
    setFormError("");
    onAddStop({
      day,
      destinationId,
      title: title.trim(),
      timeOfDay,
      durationHours: Math.max(0.5, Number(durationHours) || 2),
      estimatedCostUsd: Math.max(0, Number(estimatedCostUsd) || 0),
      notes: notes.trim() || "Flexible local pace.",
    });
    setTitle("");
    setNotes("");
  };

  const getDestinationLabel = (id: string) => {
    const found = DESTINATIONS.find((d) => d.id === id);
    return found ? `${found.name} (${found.khmerName})` : id;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#173D2D]/12">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#556159]">
            CAMBODIA TRIP PLANNER
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#173D2D] [text-wrap:balance]">
            Shape your days, at your own rhythm.
          </h1>
          <p className="mt-2 text-base text-[#556159]">
            Combine ancient temples, riverside towns, and coastal stays into a
            living itinerary saved on this device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setShowRouteMap((prev) => !prev)}
            aria-pressed={showRouteMap}
            className={`h-10 px-3.5 inline-flex items-center gap-1.5 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showRouteMap
                ? "bg-[#173D2D] text-[#FBF9F5] border-[#173D2D]"
                : "bg-[#FBF9F5] text-[#173D2D] border-[#173D2D]/20 hover:bg-[#173D2D]/6"
            }`}
          >
            <MapPinIcon size={15} />
            <span>{showRouteMap ? "Hide Route Map" : "Show Route Map"}</span>
          </button>

          <label
            htmlFor="planner-travelers"
            className="text-xs font-semibold uppercase tracking-wider text-[#556159]"
          >
            Travelers
          </label>
          <select
            id="planner-travelers"
            value={travelers}
            onChange={(e) => onChangeTravelers(Number(e.target.value))}
            className="h-10 px-3 bg-[#FBF9F5] border border-[#173D2D]/20 rounded-md text-sm font-semibold text-[#173D2D] tabular-nums"
          >
            {[1, 2, 3, 4, 5, 6, 8].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "Guest" : "Guests"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showRouteMap && (
        <section aria-label="Trip route Google Map" className="mt-6">
          <CambodiaGoogleMap
            focusDestinationId={sortedStops[0]?.destinationId}
            onOpenDestination={onOpenDestination}
            onAddPlaceToPlan={handleAddMapPlace}
          />
        </section>
      )}

      {/* Summary Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg">
          <div className="text-xs uppercase tracking-wider text-[#556159]">
            Planned Days
          </div>
          <div className="mt-1 font-editorial text-2xl font-medium text-[#173D2D] tabular-nums">
            {totals.daysCount}
          </div>
        </div>
        <div className="p-4 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg">
          <div className="text-xs uppercase tracking-wider text-[#556159]">
            Regions Covered
          </div>
          <div className="mt-1 font-editorial text-2xl font-medium text-[#173D2D] tabular-nums">
            {totals.destinationsCovered}
          </div>
        </div>
        <div className="p-4 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg">
          <div className="text-xs uppercase tracking-wider text-[#556159]">
            Activity Hours
          </div>
          <div className="mt-1 font-editorial text-2xl font-medium text-[#173D2D] tabular-nums">
            {totals.totalHours} hrs
          </div>
        </div>
        <div className="p-4 bg-[#173D2D] text-[#FBF9F5] rounded-lg flex items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#E9DFCE]/85">
              Est. Total ({travelers} {travelers === 1 ? "guest" : "guests"})
            </div>
            <div className="mt-1 font-editorial text-2xl font-medium tabular-nums">
              ${totals.totalUsd}
            </div>
          </div>
          {sortedStops.length > 0 && (
            <button
              type="button"
              onClick={onOpenTripCheckout}
              className="h-9 px-3 rounded-md bg-[#FBF9F5] text-[#173D2D] text-xs font-semibold hover:bg-[#F2DEC0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pay & Reserve
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Add Stop Form & Quick Curated Picks */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="p-6 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg space-y-4"
          >
            <h2 className="font-editorial text-xl font-medium text-[#173D2D]">
              Add an itinerary stop
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="stop-day"
                  className="block text-xs font-semibold text-[#556159] mb-1"
                >
                  Day
                </label>
                <select
                  id="stop-day"
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      Day {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="stop-time"
                  className="block text-xs font-semibold text-[#556159] mb-1"
                >
                  Time of day
                </label>
                <select
                  id="stop-time"
                  value={timeOfDay}
                  onChange={(e) =>
                    setTimeOfDay(e.target.value as ItineraryStop["timeOfDay"])
                  }
                  className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="stop-destination"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Destination
              </label>
              <select
                id="stop-destination"
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — {d.khmerName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="stop-title"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Activity or place
              </label>
              <input
                id="stop-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunset boat on Kampot river"
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="stop-hours"
                  className="block text-xs font-semibold text-[#556159] mb-1"
                >
                  Hours
                </label>
                <input
                  id="stop-hours"
                  type="number"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E] tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="stop-cost"
                  className="block text-xs font-semibold text-[#556159] mb-1"
                >
                  Est. USD / person
                </label>
                <input
                  id="stop-cost"
                  type="number"
                  min={0}
                  max={2000}
                  value={estimatedCostUsd}
                  onChange={(e) => setEstimatedCostUsd(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="stop-notes"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Notes (optional)
              </label>
              <input
                id="stop-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bring light linen & water"
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#9A3412]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] transition-colors cursor-pointer"
            >
              Add to Itinerary
            </button>
          </form>

          <div className="p-5 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg">
            <h3 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#556159] mb-3">
              Quick Add Curated Experiences
            </h3>
            <div className="space-y-2.5">
              {EXPERIENCES.slice(0, 3).map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#173D2D]/10"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#173D2D] truncate">
                      {exp.title}
                    </div>
                    <div className="text-xs text-[#556159] tabular-nums">
                      {exp.destinationName} · ${exp.pricePerPerson}/person ·{" "}
                      {exp.durationHours}h
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onAddStop({
                        day: Math.max(1, totals.daysCount || 1),
                        destinationId: exp.destinationId,
                        title: exp.title,
                        timeOfDay: "Morning",
                        durationHours: exp.durationHours,
                        estimatedCostUsd: exp.pricePerPerson,
                        notes: exp.subtitle,
                      })
                    }
                    className="h-9 px-3 rounded-md border border-[#173D2D]/25 text-xs font-semibold text-[#173D2D] hover:bg-[#173D2D] hover:text-[#FBF9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + Day {Math.max(1, totals.daysCount || 1)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Timeline */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#173D2D]">
              Your Itinerary ({sortedStops.length})
            </h2>
            {sortedStops.length > 0 && (
              <button
                type="button"
                onClick={onClearStops}
                className="text-xs font-semibold text-[#556159] hover:text-[#9A3412] underline underline-offset-4 cursor-pointer"
              >
                Clear itinerary
              </button>
            )}
          </div>

          {sortedStops.length === 0 ? (
            <div className="p-10 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg text-center">
              <CalendarIcon size={32} className="mx-auto text-[#173D2D]/70" />
              <h3 className="mt-3 font-editorial text-xl font-medium text-[#173D2D]">
                Your itinerary is an open notebook
              </h3>
              <p className="mt-1.5 text-sm text-[#556159] max-w-md mx-auto">
                Add a stop using the form on the left, or browse destinations
                and curated moments to start building your Cambodia route.
              </p>
              <button
                type="button"
                onClick={onExploreMore}
                className="mt-5 h-10 px-5 inline-flex items-center gap-2 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] transition-colors cursor-pointer"
              >
                <span>Browse Destinations</span>
                <ArrowRightIcon size={15} />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedStops.map((stop) => (
                <div
                  key={stop.id}
                  className="p-5 bg-[#FBF9F5] border border-[#173D2D]/12 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#556159]">
                      <span className="text-[#173D2D] uppercase tracking-wider tabular-nums">
                        Day {stop.day}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{stop.timeOfDay}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPinIcon size={13} className="text-[#173D2D]" />
                        {getDestinationLabel(stop.destinationId)}
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg font-medium text-[#173D2D]">
                      {stop.title}
                    </h3>
                    <p className="text-sm text-[#556159]">{stop.notes}</p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#173D2D]/10">
                    <div className="text-sm font-semibold text-[#173D2D] tabular-nums">
                      ${stop.estimatedCostUsd * travelers}{" "}
                      <span className="text-xs font-normal text-[#556159]">
                        · {stop.durationHours}h
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveStop(stop.id)}
                      aria-label={`Remove ${stop.title}`}
                      className="text-xs font-medium text-[#556159] hover:text-[#9A3412] underline underline-offset-4 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
