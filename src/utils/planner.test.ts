import test from "node:test";
import assert from "node:assert/strict";
import { DESTINATIONS, EXPERIENCES, INITIAL_ITINERARY_STOPS } from "../data/cambodia";
import {
  calculateTripTotals,
  createBookingReference,
  filterDestinations,
  filterExperiences,
  sortStopsByDay,
  toggleFavoriteId,
  validateBookingInput,
} from "./planner";

test("filterDestinations matches by name, Khmer name, and category", () => {
  const kampot = filterDestinations(DESTINATIONS, "kampot", "all");
  assert.equal(kampot.length, 1);
  assert.equal(kampot[0].id, "kampot");

  const khmerMatch = filterDestinations(DESTINATIONS, "សៀមរាប", "all");
  assert.equal(khmerMatch.length, 1);
  assert.equal(khmerMatch[0].id, "siem-reap");

  const beaches = filterDestinations(DESTINATIONS, "", "beaches");
  assert.equal(beaches.length, 1);
  assert.equal(beaches[0].id, "koh-rong");
});

test("filterExperiences filters across category and search terms", () => {
  const food = filterExperiences(EXPERIENCES, "", "food");
  assert.equal(food.length, 1);
  assert.equal(food[0].destinationId, "phnom-penh");

  const siemReap = filterExperiences(EXPERIENCES, "Siem Reap", "all");
  assert.equal(siemReap.length, 2);
});

test("toggleFavoriteId adds and removes destination IDs cleanly", () => {
  const added = toggleFavoriteId([], "siem-reap");
  assert.deepEqual(added, ["siem-reap"]);

  const addedTwo = toggleFavoriteId(added, "kampot");
  assert.deepEqual(addedTwo, ["siem-reap", "kampot"]);

  const removed = toggleFavoriteId(addedTwo, "siem-reap");
  assert.deepEqual(removed, ["kampot"]);
});

test("sortStopsByDay orders stops chronologically by day and time of day", () => {
  const unordered = [
    { ...INITIAL_ITINERARY_STOPS[2], day: 2, timeOfDay: "Evening" as const },
    { ...INITIAL_ITINERARY_STOPS[1], day: 1, timeOfDay: "Afternoon" as const },
    { ...INITIAL_ITINERARY_STOPS[0], day: 1, timeOfDay: "Morning" as const },
  ];
  const sorted = sortStopsByDay(unordered);
  assert.equal(sorted[0].timeOfDay, "Morning");
  assert.equal(sorted[1].timeOfDay, "Afternoon");
  assert.equal(sorted[2].day, 2);
});

test("calculateTripTotals scales cost by travelers and counts unique days/places", () => {
  const totals = calculateTripTotals(INITIAL_ITINERARY_STOPS, 2);
  assert.equal(totals.totalUsd, (32 + 18 + 44) * 2);
  assert.equal(totals.totalHours, 10);
  assert.equal(totals.daysCount, 2);
  assert.equal(totals.destinationsCovered, 2);
});

test("validateBookingInput rejects invalid fields and accepts valid input", () => {
  const invalid = validateBookingInput({
    date: "2020-01-01",
    guests: 0,
    travelerName: "A",
    travelerEmail: "bad-email",
    todayIso: "2026-12-04",
  });
  assert.ok(invalid.date);
  assert.ok(invalid.guests);
  assert.ok(invalid.travelerName);
  assert.ok(invalid.travelerEmail);

  const valid = validateBookingInput({
    date: "2026-12-20",
    guests: 2,
    travelerName: "Dara Meas",
    travelerEmail: "dara@domner.kh",
    todayIso: "2026-12-04",
  });
  assert.deepEqual(valid, {});
});

test("createBookingReference formats consistent DOMNER reference codes", () => {
  const ref = createBookingReference("2026-12-20", 3);
  assert.match(ref, /^DOM-2612-\d{3}$/);
});
