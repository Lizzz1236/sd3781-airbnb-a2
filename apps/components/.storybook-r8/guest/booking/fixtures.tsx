import type { ReactNode } from "react";
import { catalog } from "@guest/lib/r6Catalog";
import { addDay, DEFAULT_TRIP, today, type Trip } from "@guest/lib/r6Trip";

export const bookingStay = catalog.find(s => s.id === "stay2572") || catalog[0];
export function validTrip(): Trip {
  const checkin = addDay(today());
  return { ...DEFAULT_TRIP, checkin, checkout: addDay(addDay(checkin)) };
}
/** The global decorator supplies stay-app/shell; this is the real booking ancestor. */
export function BookingMain({ children }: { children: ReactNode }) {
  return <div className="booking-main" style={{ maxWidth: 780 }}>{children}</div>;
}
