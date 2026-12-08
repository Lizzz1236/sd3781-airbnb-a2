import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  addDay,
  DEFAULT_TRIP,
  MAX_GUESTS,
  today,
  type Trip,
} from "../lib/r6Trip";
export function TripControls({
  trip,
  setTrip,
  prefix = "trip",
}: {
  trip: Trip;
  setTrip: (t: Trip) => void;
  prefix?: string;
}) {
  const [notice, setNotice] = useState("");
  useEffect(() => setNotice(""), [trip.checkin, trip.checkout, trip.adults, trip.children]);
  function date(which: "checkin" | "checkout", value: string) {
    setNotice("");
    if (value && value < today()) {
      setNotice("Past dates are not available. Choose today or later.");
      return;
    }
    if (
      which === "checkout" &&
      value &&
      trip.checkin &&
      value <= trip.checkin
    ) {
      setNotice("Check-out must be after check-in.");
      return;
    }
    setTrip({
      ...trip,
      [which]: value,
      ...(which === "checkin" &&
      value &&
      trip.checkout &&
      value >= trip.checkout
        ? { checkout: "" }
        : {}),
    });
  }
  return (
    <div className="trip-controls">
      <div className="date-pair">
        <label htmlFor={prefix + "-in"}>
          Check-in
          <input
            id={prefix + "-in"}
            type="date"
            min={today()}
            value={trip.checkin}
            onChange={e => date("checkin", e.target.value)}
          />
        </label>
        <label htmlFor={prefix + "-out"}>
          Check-out
          <input
            id={prefix + "-out"}
            type="date"
            min={trip.checkin ? addDay(trip.checkin) : today()}
            value={trip.checkout}
            onChange={e => date("checkout", e.target.value)}
          />
        </label>
      </div>
      <div className="guest-pair">
        {(["adults", "children"] as const).map(key => (
          <div className="guest-stepper" key={key}>
            <div>
              <strong>{key === "adults" ? "Adults" : "Children"}</strong>
              <small>
                {key === "adults" ? "Age 18+ · at least 1" : "Age 0–17"}
              </small>
            </div>
            <div className="stepper-buttons">
              <button
                type="button"
                className="round"
                aria-label={"Decrease " + key}
                disabled={trip[key] <= (key === "adults" ? 1 : 0)}
                onClick={() => setTrip({ ...trip, [key]: trip[key] - 1 })}
              >
                <Minus size={15} />
              </button>
              <output aria-label={key + " count"}>{trip[key]}</output>
              <button
                type="button"
                className="round"
                aria-label={"Increase " + key}
                disabled={trip.adults + trip.children >= MAX_GUESTS}
                onClick={() => setTrip({ ...trip, [key]: trip[key] + 1 })}
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="control-notes">
        <span>
          Select up to 4 guests.
        </span>
        <button
          type="button"
          className="quiet"
          onClick={() => {
            setTrip({ ...trip, checkin: "", checkout: "" });
            setNotice("Dates cleared.");
          }}
        >
          Clear dates
        </button>
        <button
          type="button"
          className="quiet"
          onClick={() => {
            setTrip({ ...trip, adults: DEFAULT_TRIP.adults, children: 0 });
            setNotice("Guests reset to 2 adults.");
          }}
        >
          Reset guests
        </button>
      </div>
      {notice && (
        <p role="status" className="form-notice">
          {notice}
        </p>
      )}
    </div>
  );
}
