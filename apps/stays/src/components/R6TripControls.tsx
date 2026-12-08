import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { addDay, DEFAULT_TRIP, MAX_GUESTS, today, type Trip } from "../lib/r6Trip";

type TripStateProps = { trip: Trip; setTrip: (t: Trip) => void };
export type GuestKind = "adults" | "children";
export type DateKind = "checkin" | "checkout";

/** Production handlers shared with focused component story harnesses. */
export function useTripControls({ trip, setTrip }: TripStateProps) {
  const [notice, setNotice] = useState("");
  useEffect(() => setNotice(""), [trip.checkin, trip.checkout, trip.adults, trip.children]);
  function date(which: DateKind, value: string) {
    setNotice("");
    if (value && value < today()) {
      setNotice("Past dates are not available. Choose today or later.");
      return;
    }
    if (which === "checkout" && value && trip.checkin && value <= trip.checkin) {
      setNotice("Check-out must be after check-in.");
      return;
    }
    setTrip({
      ...trip,
      [which]: value,
      ...(which === "checkin" && value && trip.checkout && value >= trip.checkout
        ? { checkout: "" } : {}),
    });
  }
  function clearDates() {
    setTrip({ ...trip, checkin: "", checkout: "" });
    setNotice("Dates cleared.");
  }
  function resetGuests() {
    setTrip({ ...trip, adults: DEFAULT_TRIP.adults, children: 0 });
    setNotice("Guests reset to 2 adults.");
  }
  return { notice, date, clearDates, resetGuests };
}

export function DateRangeControls({ trip, onDateChange, prefix = "trip" }: {
  trip: Trip;
  onDateChange: (which: DateKind, value: string) => void;
  prefix?: string;
}) {
  return (
    <div className="date-pair">
      <label htmlFor={prefix + "-in"}>
        Check-in
        <input id={prefix + "-in"} type="date" min={today()} value={trip.checkin}
          onChange={e => onDateChange("checkin", e.target.value)} />
      </label>
      <label htmlFor={prefix + "-out"}>
        Check-out
        <input id={prefix + "-out"} type="date"
          min={trip.checkin ? addDay(trip.checkin) : today()} value={trip.checkout}
          onChange={e => onDateChange("checkout", e.target.value)} />
      </label>
    </div>
  );
}

export function GuestStepper({ kind: key, trip, setTrip }: TripStateProps & { kind: GuestKind }) {
  return (
    <div className="guest-stepper">
      <div>
        <strong>{key === "adults" ? "Adults" : "Children"}</strong>
        <small>{key === "adults" ? "Age 18+ · at least 1" : "Age 0–17"}</small>
      </div>
      <div className="stepper-buttons">
        <button type="button" className="round" aria-label={"Decrease " + key}
          disabled={trip[key] <= (key === "adults" ? 1 : 0)}
          onClick={() => setTrip({ ...trip, [key]: trip[key] - 1 })}>
          <Minus size={15} />
        </button>
        <output aria-label={key + " count"}>{trip[key]}</output>
        <button type="button" className="round" aria-label={"Increase " + key}
          disabled={trip.adults + trip.children >= MAX_GUESTS}
          onClick={() => setTrip({ ...trip, [key]: trip[key] + 1 })}>
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}

export function GuestCountControls(props: TripStateProps) {
  return (
    <div className="guest-pair">
      {(["adults", "children"] as const).map(kind => <GuestStepper key={kind} kind={kind} {...props} />)}
    </div>
  );
}

export function TripControlActions({ clearDates, resetGuests }: {
  clearDates: () => void;
  resetGuests: () => void;
}) {
  return (
    <div className="control-notes">
      <span>Select up to 4 guests.</span>
      <button type="button" className="quiet" onClick={clearDates}>Clear dates</button>
      <button type="button" className="quiet" onClick={resetGuests}>Reset guests</button>
    </div>
  );
}

export function TripControlNotice({ notice }: { notice: string }) {
  return notice ? <p role="status" className="form-notice">{notice}</p> : null;
}

export function TripControls({ trip, setTrip, prefix = "trip" }: TripStateProps & { prefix?: string }) {
  const controls = useTripControls({ trip, setTrip });
  return (
    <div className="trip-controls">
      <DateRangeControls trip={trip} onDateChange={controls.date} prefix={prefix} />
      <GuestCountControls trip={trip} setTrip={setTrip} />
      <TripControlActions clearDates={controls.clearDates} resetGuests={controls.resetGuests} />
      <TripControlNotice notice={controls.notice} />
    </div>
  );
}
