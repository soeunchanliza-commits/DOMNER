import React, { useState } from "react";
import { EXPERIENCES } from "../data/cambodia";
import type {
  Booking,
  Destination,
  Experience,
  ItineraryStop,
  PaymentMethod,
  TravelerProfile,
} from "../types/domner";
import { maskVisaLast4, validateVisaCard } from "../utils/payment";
import { createBookingReference, validateBookingInput } from "../utils/planner";
import {
  ArrowRightIcon,
  CalendarIcon,
  HeartIcon,
  MapPinIcon,
} from "./DomnerIcons";
import type { HelpTopic } from "./Footer";
import { PaymentCheckoutSection } from "./PaymentCheckoutSection";

/* 1. Destination Detail Modal */
export function DestinationModal({
  destination,
  isSaved,
  onToggleFavorite,
  onClose,
  onAddDestinationToPlan,
  onOpenExperience,
}: {
  destination: Destination;
  isSaved: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onAddDestinationToPlan: (dest: Destination) => void;
  onOpenExperience: (exp: Experience) => void;
}) {
  const localExperiences = EXPERIENCES.filter(
    (e) => e.destinationId === destination.id
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dest-modal-title"
      className="fixed inset-0 z-50 bg-[#0D2118]/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FBF9F5] border border-[#173D2D]/15 rounded-lg max-w-2xl w-full overflow-hidden shadow-2xl my-auto">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#173D2D]">
          <img
            src={destination.image}
            alt={destination.alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/80 via-transparent to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close destination details"
            className="absolute top-3 right-3 h-9 px-3 rounded-md bg-[#FBF9F5] text-[#173D2D] text-xs font-semibold hover:bg-[#F2DEC0] cursor-pointer"
          >
            Close
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-[#FBF9F5]">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F2DEC0]">
              {destination.categoryLabel} · Best {destination.bestSeason}
            </p>
            <h2
              id="dest-modal-title"
              className="mt-1 font-editorial text-3xl font-medium"
            >
              {destination.name}{" "}
              <span className="font-khmer text-xl font-normal text-[#F2DEC0] ml-2">
                {destination.khmerName}
              </span>
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm sm:text-base text-[#1A241E] leading-relaxed">
            {destination.description}
          </p>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#556159] mb-2">
              Notable Highlights
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#173D2D]">
              {destination.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <MapPinIcon size={15} className="mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {localExperiences.length > 0 && (
            <div className="pt-4 border-t border-[#173D2D]/10">
              <h3 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#556159] mb-2.5">
                Experiences in {destination.name}
              </h3>
              <div className="space-y-2">
                {localExperiences.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => onOpenExperience(exp)}
                    className="w-full p-3 bg-[#F7F5F0] hover:bg-[#173D2D]/6 border border-[#173D2D]/12 rounded-md flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#173D2D]">
                        {exp.title}
                      </div>
                      <div className="text-xs text-[#556159] tabular-nums">
                        {exp.subtitle} · From ${exp.pricePerPerson}/person ·{" "}
                        {exp.durationLabel}
                      </div>
                    </div>
                    <ArrowRightIcon size={16} className="text-[#173D2D]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#173D2D]/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleFavorite(destination.id)}
              className="h-10 px-4 inline-flex items-center gap-2 rounded-md border border-[#173D2D]/20 text-sm font-semibold text-[#173D2D] hover:bg-[#173D2D]/6 cursor-pointer"
            >
              <HeartIcon size={16} filled={isSaved} />
              <span>{isSaved ? "Saved" : "Save Place"}</span>
            </button>
            <button
              type="button"
              onClick={() => onAddDestinationToPlan(destination)}
              className="h-10 px-5 inline-flex items-center gap-2 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] cursor-pointer"
            >
              <CalendarIcon size={16} />
              <span>Add to Trip Plan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. Experience Booking Modal */
export function ExperienceBookingModal({
  experience,
  profile,
  existingBookingsCount,
  onClose,
  onConfirmBooking,
  onAddStopToPlan,
}: {
  experience: Experience;
  profile: TravelerProfile;
  existingBookingsCount: number;
  onClose: () => void;
  onConfirmBooking: (booking: Booking) => void;
  onAddStopToPlan: (stop: Omit<ItineraryStop, "id">) => void;
}) {
  const [date, setDate] = useState("2026-12-20");
  const [guests, setGuests] = useState(2);
  const [travelerName, setTravelerName] = useState(profile.name);
  const [travelerEmail, setTravelerEmail] = useState(profile.email);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("visa");
  const [cardholderName, setCardholderName] = useState(profile.name);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [qrConfirmed, setQrConfirmed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalUsd = experience.pricePerPerson * guests;
  const referencePreview = createBookingReference(date, existingBookingsCount + 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingInput({
      date,
      guests,
      travelerName,
      travelerEmail,
    });
    const paymentErrors =
      paymentMethod === "visa"
        ? validateVisaCard({ cardholderName, cardNumber, expiry, cvv })
        : !qrConfirmed
          ? { qrConfirmed: "Please confirm after scanning the KHQR code." }
          : {};
    const mergedErrors = { ...validation, ...paymentErrors };
    if (Object.keys(mergedErrors).length > 0) {
      setErrors(mergedErrors);
      return;
    }

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      reference: referencePreview,
      experienceId: experience.id,
      experienceTitle: experience.title,
      destinationName: experience.destinationName,
      date,
      guests,
      totalUsd,
      travelerName: travelerName.trim(),
      travelerEmail: travelerEmail.trim(),
      status: "Confirmed",
      paymentMethod,
      paymentSummary:
        paymentMethod === "visa" ? maskVisaLast4(cardNumber) : "KHQR QR Code",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onConfirmBooking(newBooking);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exp-modal-title"
      className="fixed inset-0 z-50 bg-[#0D2118]/65 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FBF9F5] border border-[#173D2D]/15 rounded-lg max-w-xl w-full overflow-hidden shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
        <div className="relative h-44 w-full overflow-hidden bg-[#173D2D]">
          <img
            src={experience.image}
            alt={experience.alt}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${experience.imageFocusClass}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/80 via-[#0D2118]/20 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="absolute top-3 right-3 h-9 px-3 rounded-md bg-[#FBF9F5] text-[#173D2D] text-xs font-semibold hover:bg-[#F2DEC0] cursor-pointer"
          >
            Close
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-[#FBF9F5]">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F2DEC0]">
              {experience.destinationName} · {experience.subtitle}
            </p>
            <h2
              id="exp-modal-title"
              className="mt-1 font-editorial text-2xl font-medium"
            >
              {experience.title}
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#556159] pb-3 border-b border-[#173D2D]/10 tabular-nums">
            <span>From ${experience.pricePerPerson} / person</span>
            <span aria-hidden="true">·</span>
            <span>{experience.durationLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{experience.groupSize}</span>
          </div>

          <ul className="space-y-1 text-sm text-[#173D2D]">
            {experience.highlights.map((h) => (
              <li key={h}>· {h}</li>
            ))}
          </ul>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="booking-date"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Preferred Date
              </label>
              <input
                id="booking-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
              {errors.date && (
                <p className="mt-1 text-xs text-[#9A3412]">{errors.date}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="booking-guests"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Guests
              </label>
              <input
                id="booking-guests"
                type="number"
                min={1}
                max={12}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E] tabular-nums"
              />
              {errors.guests && (
                <p className="mt-1 text-xs text-[#9A3412]">{errors.guests}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="booking-name"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Lead Traveler Name
              </label>
              <input
                id="booking-name"
                type="text"
                value={travelerName}
                onChange={(e) => setTravelerName(e.target.value)}
                placeholder="Sovannary Sok"
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
              {errors.travelerName && (
                <p className="mt-1 text-xs text-[#9A3412]">
                  {errors.travelerName}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="booking-email"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Confirmation Email
              </label>
              <input
                id="booking-email"
                type="email"
                value={travelerEmail}
                onChange={(e) => setTravelerEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
              {errors.travelerEmail && (
                <p className="mt-1 text-xs text-[#9A3412]">
                  {errors.travelerEmail}
                </p>
              )}
            </div>
          </div>

          <PaymentCheckoutSection
            method={paymentMethod}
            onMethodChange={(next) => {
              setPaymentMethod(next);
              setErrors((prev) => {
                const { cardholderName: _c, cardNumber: _n, expiry: _e, cvv: _v, qrConfirmed: _q, ...rest } = prev;
                return rest;
              });
            }}
            amountUsd={totalUsd}
            referencePreview={referencePreview}
            cardholderName={cardholderName}
            onCardholderNameChange={setCardholderName}
            cardNumber={cardNumber}
            onCardNumberChange={setCardNumber}
            expiry={expiry}
            onExpiryChange={setExpiry}
            cvv={cvv}
            onCvvChange={setCvv}
            qrConfirmed={qrConfirmed}
            onQrConfirmedChange={setQrConfirmed}
            errors={errors}
          />

          <div className="pt-3 border-t border-[#173D2D]/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="block text-xs text-[#556159]">
                Total due
              </span>
              <span className="font-editorial text-2xl font-medium text-[#173D2D] tabular-nums">
                ${totalUsd}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onAddStopToPlan({
                    day: 1,
                    destinationId: experience.destinationId,
                    title: experience.title,
                    timeOfDay: "Morning",
                    durationHours: experience.durationHours,
                    estimatedCostUsd: experience.pricePerPerson,
                    notes: experience.subtitle,
                  });
                  onClose();
                }}
                className="h-10 px-3.5 rounded-md border border-[#173D2D]/20 text-xs font-semibold text-[#173D2D] hover:bg-[#173D2D]/6 cursor-pointer"
              >
                Add to Plan
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] cursor-pointer"
              >
                Pay ${totalUsd} & Confirm
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* 2b. Planned Trip Deposit Checkout Modal */
export function TripCheckoutModal({
  daysCount,
  stopsCount,
  travelers,
  totalUsd,
  destinationSummary,
  profile,
  existingBookingsCount,
  onClose,
  onConfirmBooking,
}: {
  daysCount: number;
  stopsCount: number;
  travelers: number;
  totalUsd: number;
  destinationSummary: string;
  profile: TravelerProfile;
  existingBookingsCount: number;
  onClose: () => void;
  onConfirmBooking: (booking: Booking) => void;
}) {
  const [date, setDate] = useState("2026-12-20");
  const [travelerName, setTravelerName] = useState(profile.name);
  const [travelerEmail, setTravelerEmail] = useState(profile.email);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("visa");
  const [cardholderName, setCardholderName] = useState(profile.name);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [qrConfirmed, setQrConfirmed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const depositUsd = Math.max(15, Math.round(totalUsd * 0.3));
  const referencePreview = createBookingReference(date, existingBookingsCount + 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingInput({
      date,
      guests: travelers,
      travelerName,
      travelerEmail,
    });
    const paymentErrors =
      paymentMethod === "visa"
        ? validateVisaCard({ cardholderName, cardNumber, expiry, cvv })
        : !qrConfirmed
          ? { qrConfirmed: "Please confirm after scanning the KHQR code." }
          : {};
    const mergedErrors = { ...validation, ...paymentErrors };
    if (Object.keys(mergedErrors).length > 0) {
      setErrors(mergedErrors);
      return;
    }

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      reference: referencePreview,
      experienceId: "trip-itinerary",
      experienceTitle: `${daysCount}-Day Custom Cambodia Trip (${stopsCount} stops)`,
      destinationName: destinationSummary,
      date,
      guests: travelers,
      totalUsd: depositUsd,
      travelerName: travelerName.trim(),
      travelerEmail: travelerEmail.trim(),
      status: "Confirmed",
      paymentMethod,
      paymentSummary:
        paymentMethod === "visa" ? maskVisaLast4(cardNumber) : "KHQR QR Code",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onConfirmBooking(newBooking);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-checkout-title"
      className="fixed inset-0 z-50 bg-[#0D2118]/65 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FBF9F5] border border-[#173D2D]/15 rounded-lg max-w-xl w-full overflow-hidden shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
        <div className="p-5 bg-[#173D2D] text-[#FBF9F5] flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F2DEC0]">
              TRIP RESERVATION CHECKOUT
            </p>
            <h2
              id="trip-checkout-title"
              className="mt-1 font-editorial text-2xl font-medium"
            >
              Reserve Your {daysCount}-Day Cambodia Route
            </h2>
            <p className="mt-1 text-xs text-[#E9DFCE]/90 tabular-nums">
              {stopsCount} itinerary stops · {travelers}{" "}
              {travelers === 1 ? "guest" : "guests"} · {destinationSummary}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trip checkout dialog"
            className="h-9 px-3 rounded-md bg-[#FBF9F5] text-[#173D2D] text-xs font-semibold hover:bg-[#F2DEC0] shrink-0 cursor-pointer"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="trip-start-date"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Departure Date
              </label>
              <input
                id="trip-start-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
              {errors.date && (
                <p className="mt-1 text-xs text-[#9A3412]">{errors.date}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="trip-traveler-name"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Lead Traveler
              </label>
              <input
                id="trip-traveler-name"
                type="text"
                value={travelerName}
                onChange={(e) => setTravelerName(e.target.value)}
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
              {errors.travelerName && (
                <p className="mt-1 text-xs text-[#9A3412]">
                  {errors.travelerName}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="trip-traveler-email"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Email
              </label>
              <input
                id="trip-traveler-email"
                type="email"
                value={travelerEmail}
                onChange={(e) => setTravelerEmail(e.target.value)}
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
              {errors.travelerEmail && (
                <p className="mt-1 text-xs text-[#9A3412]">
                  {errors.travelerEmail}
                </p>
              )}
            </div>
          </div>

          <PaymentCheckoutSection
            method={paymentMethod}
            onMethodChange={(next) => {
              setPaymentMethod(next);
              setErrors((prev) => {
                const { cardholderName: _c, cardNumber: _n, expiry: _e, cvv: _v, qrConfirmed: _q, ...rest } = prev;
                return rest;
              });
            }}
            amountUsd={depositUsd}
            referencePreview={referencePreview}
            cardholderName={cardholderName}
            onCardholderNameChange={setCardholderName}
            cardNumber={cardNumber}
            onCardNumberChange={setCardNumber}
            expiry={expiry}
            onExpiryChange={setExpiry}
            cvv={cvv}
            onCvvChange={setCvv}
            qrConfirmed={qrConfirmed}
            onQrConfirmedChange={setQrConfirmed}
            errors={errors}
          />

          <div className="pt-3 border-t border-[#173D2D]/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="block text-xs text-[#556159] tabular-nums">
                30% Deposit (Est. full trip ${totalUsd})
              </span>
              <span className="font-editorial text-2xl font-medium text-[#173D2D] tabular-nums">
                ${depositUsd}
              </span>
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] cursor-pointer"
            >
              Pay ${depositUsd} Deposit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* 3. Traveler Profile / Sign In Modal */
export function ProfileModal({
  profile,
  onSaveProfile,
  onSignOut,
  onClose,
}: {
  profile: TravelerProfile;
  onSaveProfile: (next: TravelerProfile) => void;
  onSignOut: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [homeCity, setHomeCity] = useState(profile.homeCity);
  const [travelPace, setTravelPace] = useState<TravelerProfile["travelPace"]>(
    profile.travelPace
  );
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter your name and a valid email address.");
      return;
    }
    onSaveProfile({
      signedIn: true,
      name: name.trim(),
      email: email.trim(),
      homeCity: homeCity.trim() || "Phnom Penh",
      travelPace,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 bg-[#0D2118]/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FBF9F5] border border-[#173D2D]/15 rounded-lg max-w-md w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#556159]">
              YOUR DOMNER ACCOUNT
            </p>
            <h2
              id="profile-modal-title"
              className="mt-1 font-editorial text-2xl font-medium text-[#173D2D]"
            >
              {profile.signedIn ? "Traveler Profile" : "Sign In to DOMNER"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[#556159] hover:text-[#173D2D] cursor-pointer"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-semibold text-[#556159] mb-1"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
            />
          </div>
          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-semibold text-[#556159] mb-1"
            >
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="profile-city"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Home City
              </label>
              <input
                id="profile-city"
                type="text"
                value={homeCity}
                onChange={(e) => setHomeCity(e.target.value)}
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              />
            </div>
            <div>
              <label
                htmlFor="profile-pace"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Preferred Pace
              </label>
              <select
                id="profile-pace"
                value={travelPace}
                onChange={(e) =>
                  setTravelPace(e.target.value as TravelerProfile["travelPace"])
                }
                className="w-full h-10 px-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
              >
                <option value="Unrushed">Unrushed</option>
                <option value="Balanced">Balanced</option>
                <option value="Explorer">Explorer</option>
              </select>
            </div>
          </div>

          {error && <p className="text-xs text-[#9A3412]">{error}</p>}

          <div className="pt-2 flex items-center justify-between gap-3">
            {profile.signedIn ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="text-xs font-semibold text-[#9A3412] underline underline-offset-4 cursor-pointer"
              >
                Sign out
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="h-10 px-5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] cursor-pointer"
            >
              {profile.signedIn ? "Save Profile" : "Continue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* 4. Footer Help Info Modal */
const HELP_CONTENT: Record<HelpTopic, { title: string; body: string[] }> = {
  help: {
    title: "DOMNER Help Center",
    body: [
      "Welcome to the DOMNER interactive Cambodia travel prototype.",
      "Your saved favorites, itinerary stops, and sample experience reservations are stored locally in your browser so you can test multi-day trip planning across sessions.",
    ],
  },
  faq: {
    title: "Frequently Asked Questions",
    body: [
      "When is the best season to visit Cambodia? November through March offers dry, breezy mornings ideal for Angkor Wat, Kampot riverside walks, and calm Koh Rong waters.",
      "Can I combine destinations in one trip? Yes—open Plan a Trip to sequence Siem Reap, Phnom Penh, Kampot, and Koh Rong day by day.",
    ],
  },
  contact: {
    title: "Contact DOMNER",
    body: [
      "Curatorial Desk · Phnom Penh & Siem Reap",
      "Email: hello@domner-travel.example · Sample prototype desk open Monday–Saturday, 8:30–17:30 ICT.",
    ],
  },
  privacy: {
    title: "Privacy Notice",
    body: [
      "This prototype keeps your itinerary stops, favorites, and profile preferences locally in browser storage without third-party tracking.",
    ],
  },
  terms: {
    title: "Prototype Terms",
    body: [
      "Experience prices, durations, and booking reference numbers (DOM-...) are curated demonstration data for planning and preview purposes.",
    ],
  },
};

export function HelpInfoModal({
  topic,
  onClose,
}: {
  topic: HelpTopic;
  onClose: () => void;
}) {
  const item = HELP_CONTENT[topic];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      className="fixed inset-0 z-50 bg-[#0D2118]/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FBF9F5] border border-[#173D2D]/15 rounded-lg max-w-md w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="help-modal-title"
            className="font-editorial text-2xl font-medium text-[#173D2D]"
          >
            {item.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[#556159] hover:text-[#173D2D] cursor-pointer"
          >
            Close
          </button>
        </div>
        <div className="space-y-3 text-sm text-[#1A241E] leading-relaxed">
          {item.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-10 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
