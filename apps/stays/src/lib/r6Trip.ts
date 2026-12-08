export type Trip = {
  country: string;
  style: string;
  checkin: string;
  checkout: string;
  adults: number;
  children: number;
};
export const DEFAULT_TRIP: Trip = {
  country: "South Korea",
  style: "All styles",
  checkin: "",
  checkout: "",
  adults: 2,
  children: 0,
};
export const MAX_GUESTS = 4;
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function addDay(date: string) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
export function nights(t: Trip) {
  return t.checkin && t.checkout
    ? Math.round(
        (Date.parse(t.checkout + "T00:00:00Z") -
          Date.parse(t.checkin + "T00:00:00Z")) /
          86400000
      )
    : 0;
}
export function tripError(t: Trip) {
  if (!t.checkin || !t.checkout)
    return "Choose both check-in and check-out dates.";
  if (t.checkin < today() || t.checkout < today())
    return "Choose today or a future date.";
  if (!Number.isFinite(nights(t)) || nights(t) < 1)
    return "Check-out must be after check-in.";
  if (
    !Number.isInteger(t.adults) ||
    t.adults < 1 ||
    !Number.isInteger(t.children) ||
    t.children < 0 ||
    t.adults + t.children > MAX_GUESTS
  )
    return "Choose at least 1 adult and no more than 4 guests in this demo.";
  return "";
}
export function dateLabel(value: string) {
  return value
    ? new Date(value + "T12:00:00Z").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Not selected";
}
export function guestLabel(t: Trip) {
  return `${t.adults} ${t.adults === 1 ? "adult" : "adults"}${t.children ? ` · ${t.children} ${t.children === 1 ? "child" : "children"}` : ""}`;
}
export function tripLabel(t: Trip) {
  return `${dateLabel(t.checkin)} – ${dateLabel(t.checkout)} · ${guestLabel(t)}`;
}
