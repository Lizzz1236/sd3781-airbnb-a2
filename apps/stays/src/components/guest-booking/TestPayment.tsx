import type { BookingErrors } from "./guestBooking";

export function TestCardOption({ method, onChange, error }: {
  method: string;
  onChange: (method: string) => void;
  error?: string;
}) {
  return (
    <>
      <label className="test-method">
        <input type="radio" name="method" checked={method === "TEST"} onChange={() => onChange("TEST")} aria-invalid={!!error} />
        <span><strong>TEST card</strong><small>Test payment · No charge.</small></span>
      </label>
      {error && <p className="field-error">{error}</p>}
    </>
  );
}

export function TripReviewCheckbox({ agree, onChange, error }: {
  agree: boolean;
  onChange: (agree: boolean) => void;
  error?: string;
}) {
  return (
    <>
      <label className="check-access">
        <input type="checkbox" checked={agree} onChange={e => onChange(e.target.checked)} aria-invalid={!!error} />
        I’ve reviewed my trip details.
      </label>
      {error && <p className="field-error">{error}</p>}
    </>
  );
}

export function TestPaymentPanel({ method, agree, errors, setMethod, setAgree }: {
  method: string;
  agree: boolean;
  errors: BookingErrors;
  setMethod: (method: string) => void;
  setAgree: (agree: boolean) => void;
}) {
  return (
    <section className="panel payment-panel">
      <h2>Payment method</h2>
      <TestCardOption method={method} onChange={setMethod} error={errors.method} />
      <TripReviewCheckbox agree={agree} onChange={setAgree} error={errors.agree} />
    </section>
  );
}
