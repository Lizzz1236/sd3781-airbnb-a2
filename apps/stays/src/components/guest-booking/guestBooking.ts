import { useState } from "react";
import regions from "../../lib/r6Regions.json";
import { tripError, type Trip } from "../../lib/r6Trip";

export type Guest = {
  name: string;
  email: string;
  phone: string;
  residence: string;
  alternate: string;
  gender: string;
  issuing: string;
};
export type BookingErrors = Record<string, string>;
export const EMPTY_GUEST: Guest = {
  name: "", email: "", phone: "", residence: "", alternate: "", gender: "", issuing: "",
};
export const SAMPLE_GUEST: Guest = {
  name: "Alex Example",
  email: "alex.example@example.com",
  phone: "+1 202 555 0147",
  residence: "HK",
  alternate: "",
  gender: "",
  issuing: "",
};
const names = typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames(["en"], { type: "region" })
  : null;
export const REGION_CHOICES = regions.map(r => ({
  code: r.code,
  label: r.code === "HK" ? "Hong Kong" : names?.of(r.code) || r.fallback,
})).sort((a, b) => a.label.localeCompare(b.label));

/** The production demo validator never accepts or collects real card details. */
export function validateGuestBooking({ guest, method, agree, trip, reviewed }: {
  guest: Guest;
  method: string;
  agree: boolean;
  trip: Trip;
  reviewed: boolean;
}): BookingErrors {
  const e: BookingErrors = {};
  if (tripError(trip) || !reviewed)
    e.trip = "Review valid dates and guests before continuing.";
  if (guest.name.trim().length < 2 || guest.name.trim().length > 100 || /[0-9<>]/.test(guest.name))
    e.name = "Enter a sample full name as it would appear on ID.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest.email.trim()))
    e.email = "Enter a valid sample email address, such as alex@example.com.";
  if (!/^\+[1-9][0-9 ()-]{6,20}$/.test(guest.phone.trim()) || guest.phone.replace(/\D/g, "").length > 15 || guest.phone.replace(/\D/g, "").length < 7)
    e.phone = "Use an international number with + and country code.";
  if (!REGION_CHOICES.some(r => r.code === guest.residence))
    e.residence = "Choose your sample country or region of residence.";
  if (guest.alternate && (!/^[+0-9][0-9 ()-]{5,20}$/.test(guest.alternate) || guest.alternate.replace(/\D/g, "") === guest.phone.replace(/\D/g, "")))
    e.alternate = "Use a different sample alternate number, or leave it blank.";
  if (method !== "TEST") e.method = "Select the test payment method.";
  if (!agree) e.agree = "Review your trip details before continuing.";
  return e;
}

export type GuestBookingInitialState = {
  guest?: Guest;
  method?: string;
  agree?: boolean;
  errors?: BookingErrors;
};

/** Keeps in-memory guest state shared by the site and interactive component examples. */
export function useGuestBooking(initial: GuestBookingInitialState = {}) {
  const [guest, setGuest] = useState<Guest>(initial.guest || EMPTY_GUEST);
  const [method, setMethod] = useState(initial.method || "");
  const [agree, setAgree] = useState(initial.agree || false);
  const [errors, setErrors] = useState<BookingErrors>(initial.errors || {});
  function update(k: keyof Guest, v: string) {
    setGuest(g => ({ ...g, [k]: v }));
    setErrors(e => ({ ...e, [k]: "" }));
  }
  function useTestGuest() {
    setGuest({ ...SAMPLE_GUEST });
    setErrors({});
  }
  function fillFromProfile() {
    setGuest({ ...SAMPLE_GUEST });
  }
  function backToReview() {
    setGuest(EMPTY_GUEST);
    setErrors({});
  }
  function resetAfterCompletion() {
    setGuest(EMPTY_GUEST);
    setMethod("");
    setAgree(false);
  }
  function validate(trip: Trip, reviewed: boolean) {
    const next = validateGuestBooking({ guest, method, agree, trip, reviewed });
    setErrors(next);
    return Object.keys(next).length === 0;
  }
  return { guest, method, agree, errors, setGuest, setMethod, setAgree, setErrors, update, useTestGuest, fillFromProfile, backToReview, resetAfterCompletion, validate };
}
export type GuestBookingState = ReturnType<typeof useGuestBooking>;
