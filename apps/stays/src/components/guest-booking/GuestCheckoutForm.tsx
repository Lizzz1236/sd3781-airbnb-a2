import { useRef } from "react";
import type { Trip } from "../../lib/r6Trip";
import { GuestDetailsPanel } from "./GuestDetails";
import { GuestCheckoutActions, CheckoutValidationNotice } from "./CheckoutSections";
import { TestPaymentPanel } from "./TestPayment";
import type { GuestBookingState } from "./guestBooking";

export function GuestCheckoutForm({ state, trip, reviewed, sampleProfile, onComplete, onBack }: {
  state: GuestBookingState;
  trip: Trip;
  reviewed: boolean;
  sampleProfile: boolean;
  onComplete: () => void;
  onBack: () => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  function finish() {
    if (!state.validate(trip, reviewed)) {
      setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    state.resetAfterCompletion();
    onComplete();
  }
  return (
    <form ref={form} noValidate autoComplete="off" onSubmit={e => { e.preventDefault(); finish(); }}>
      <GuestDetailsPanel state={state} sampleProfile={sampleProfile} />
      <TestPaymentPanel method={state.method} agree={state.agree} errors={state.errors} setMethod={state.setMethod} setAgree={state.setAgree} />
      <CheckoutValidationNotice errors={state.errors} />
      <GuestCheckoutActions backToReview={() => { state.backToReview(); onBack(); }} />
    </form>
  );
}
