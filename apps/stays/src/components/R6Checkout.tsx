import { useEffect, useState } from "react";
import { type CatalogStay } from "../lib/r6Catalog";
import { tripError, type Trip } from "../lib/r6Trip";
import { ReserveCard } from "./R6Listing";
import {
  BackToListing,
  CheckoutHeading,
  CheckoutProgress,
  CheckoutRouteNotice,
  ConfirmationActions,
  SampleTripConfirmation,
  TripReviewActions,
  TripReviewPanel,
} from "./guest-booking/CheckoutSections";
import { GuestCheckoutForm } from "./guest-booking/GuestCheckoutForm";
import { useGuestBooking } from "./guest-booking/guestBooking";
export { SAMPLE_GUEST } from "./guest-booking/guestBooking";

export function Checkout({ s, trip, setTrip, step, sampleProfile, openAccount }: {
  s: CatalogStay;
  trip: Trip;
  setTrip: (t: Trip) => void;
  step: string;
  sampleProfile: boolean;
  openAccount: () => void;
}) {
  const [reviewed, setReviewed] = useState("");
  const [confirmed, setConfirmed] = useState("");
  const [tripIssue, setTripIssue] = useState("");
  const state = useGuestBooking();
  const signature = JSON.stringify(trip);
  const stage = step === "guest" && reviewed === signature
    ? 2
    : step === "confirmed" && confirmed === signature ? 3 : 1;
  const guard = (step === "guest" && stage !== 2) || (step === "confirmed" && stage !== 3);
  useEffect(() => { state.setErrors({}); }, [step, state.setErrors]);
  function move(next: string) {
    window.location.hash = `booking/${encodeURIComponent(s.id)}/${next}`;
  }
  function review() {
    const issue = tripError(trip);
    setTripIssue(issue);
    if (!issue) {
      setReviewed(signature);
      setConfirmed("");
      move("guest");
    }
  }
  return (
    <>
      <CheckoutHeading stage={stage} />
      <CheckoutProgress stage={stage} />
      <CheckoutRouteNotice guard={guard} />
      <div className="booking-layout">
        <div className="booking-main">
          {stage === 1 ? (
            <>
              <TripReviewPanel s={s} trip={trip} setTrip={setTrip} tripIssue={tripIssue} />
              <TripReviewActions review={review} sampleProfile={sampleProfile} openAccount={openAccount} />
            </>
          ) : stage === 2 ? (
            <GuestCheckoutForm
              state={state}
              trip={trip}
              reviewed={reviewed === signature}
              sampleProfile={sampleProfile}
              onComplete={() => { setConfirmed(signature); move("confirmed"); }}
              onBack={() => move("review")}
            />
          ) : (
            <>
              <SampleTripConfirmation s={s} trip={trip} />
              <ConfirmationActions s={s} />
            </>
          )}
          <BackToListing s={s} />
        </div>
        <ReserveCard s={s} trip={trip} checkout />
      </div>
    </>
  );
}
