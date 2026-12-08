import { ArrowRight, Check } from "lucide-react";
import { detailLink, type CatalogStay } from "../../lib/r6Catalog";
import { tripLabel, type Trip } from "../../lib/r6Trip";
import { Address } from "../R6Listing";
import { TripControls } from "../R6TripControls";
import type { BookingErrors } from "./guestBooking";

export type CheckoutStage = 1 | 2 | 3;
export function CheckoutHeading({ stage }: { stage: CheckoutStage }) {
  return (
    <div className="page-intro compact">
      <span className="eyebrow">CHECKOUT</span>
      <h1>{stage === 1 ? "Review your trip" : stage === 2 ? "Guest details & payment" : "Demo complete"}</h1>
      {stage === 3 && <p>No booking created. No charge.</p>}
    </div>
  );
}
export function CheckoutProgress({ stage }: { stage: CheckoutStage }) {
  return (
    <ol className="checkout-steps" aria-label="Checkout progress">
      {["Trip review", "Guest details & payment", "Confirmation"].map((label, i) => (
        <li key={label} aria-current={stage === i + 1 ? "step" : undefined}>
          <span>{stage > i + 1 ? <Check size={14} /> : i + 1}</span>{label}
        </li>
      ))}
    </ol>
  );
}
export function CheckoutRouteNotice({ guard }: { guard: boolean }) {
  return guard ? <p role="alert" className="form-notice">Review your trip and complete guest details to continue.</p> : null;
}
export function CheckoutValidationNotice({ errors }: { errors: BookingErrors }) {
  return Object.keys(errors).some(k => errors[k])
    ? <p role="alert" className="form-notice">Please correct the highlighted fields.</p>
    : null;
}
export function TripReviewPanel({ s, trip, setTrip, tripIssue }: {
  s: CatalogStay;
  trip: Trip;
  setTrip: (trip: Trip) => void;
  tripIssue: string;
}) {
  return (
    <section className="panel">
      <h2>Your trip · {s.name}</h2>
      <TripControls prefix="review" trip={trip} setTrip={setTrip} />
      {tripIssue && <p className="field-error" role="alert">{tripIssue}</p>}
      <Address s={s} />
    </section>
  );
}
export function TripReviewActions({ review, sampleProfile, openAccount }: {
  review: () => void;
  sampleProfile: boolean;
  openAccount: () => void;
}) {
  return (
    <div className="action-row">
      <button className="primary" onClick={review}>Continue as guest<ArrowRight size={16} /></button>
      <button className="outline profile-action" onClick={openAccount}>{sampleProfile ? "View sample profile" : "Optional demo profile"}</button>
    </div>
  );
}
export function GuestCheckoutActions({ backToReview }: { backToReview: () => void }) {
  return (
    <div className="action-row">
      <button type="submit" className="primary">Complete demo checkout<ArrowRight size={16} /></button>
      <button type="button" className="outline" onClick={backToReview}>Back to trip review</button>
    </div>
  );
}
export function SampleTripConfirmation({ s, trip }: { s: CatalogStay; trip: Trip }) {
  return (
    <section className="panel confirmation">
      <span className="success-mark"><Check size={25} /></span>
      <h2>Sample trip confirmation</h2>
      <p><strong>{s.name}</strong></p>
      <p>{tripLabel(trip)}</p>
      <p>Payment method: TEST card</p>
      <Address s={s} />
    </section>
  );
}
export function ConfirmationActions({ s }: { s: CatalogStay }) {
  return (
    <div className="action-row">
      <a className="primary" href="#home">Explore other stays</a>
      <a className="outline host-message-action" href={detailLink(s, "chat")}>Open local demo chat</a>
    </div>
  );
}
export function BackToListing({ s }: { s: CatalogStay }) {
  return <a className="under back-listing" href={detailLink(s)}>Back to {s.name}</a>;
}
