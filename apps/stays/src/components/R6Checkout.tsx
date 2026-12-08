import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import regions from "../lib/r6Regions.json";
import { detailLink, type CatalogStay } from "../lib/r6Catalog";
import { tripError, tripLabel, type Trip } from "../lib/r6Trip";
import { TripControls } from "./R6TripControls";
import { Address, ReserveCard } from "./R6Listing";
type Guest = {
  name: string;
  email: string;
  phone: string;
  residence: string;
  alternate: string;
  gender: string;
  issuing: string;
};
const empty: Guest = {
  name: "",
  email: "",
  phone: "",
  residence: "",
  alternate: "",
  gender: "",
  issuing: "",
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
const names =
  typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;
const choices = regions
  .map(r => ({
    code: r.code,
    label: r.code === "HK" ? "Hong Kong" : names?.of(r.code) || r.fallback,
  }))
  .sort((a, b) => a.label.localeCompare(b.label));
function RegionSelect({
  id,
  label,
  value,
  onChange,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label htmlFor={id}>
      {label}
      <select
        id={id}
        aria-label={label}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        autoComplete="off"
      >
        <option value="">Choose a country or region</option>
        {choices.map(r => (
          <option value={r.code} key={r.code}>
            {r.label}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Checkout({
  s,
  trip,
  setTrip,
  step,
  sampleProfile,
  openAccount,
}: {
  s: CatalogStay;
  trip: Trip;
  setTrip: (t: Trip) => void;
  step: string;
  sampleProfile: boolean;
  openAccount: () => void;
}) {
  const [reviewed, setReviewed] = useState(""),
    [confirmed, setConfirmed] = useState(""),
    [guest, setGuest] = useState<Guest>(empty),
    [method, setMethod] = useState(""),
    [agree, setAgree] = useState(false),
    [errors, setErrors] = useState<Record<string, string>>({}),
    [tripIssue, setTripIssue] = useState("");
  const signature = JSON.stringify(trip),
    form = useRef<HTMLFormElement>(null);
  const stage =
    step === "guest" && reviewed === signature
      ? 2
      : step === "confirmed" && confirmed === signature
        ? 3
        : 1;
  const guard =
    (step === "guest" && stage !== 2) || (step === "confirmed" && stage !== 3);
  useEffect(() => {
    setErrors({});
  }, [step]);
  function move(next: string) {
    window.location.hash = `booking/${encodeURIComponent(s.id)}/${next}`;
  }
  function update(k: keyof Guest, v: string) {
    setGuest(g => ({ ...g, [k]: v }));
    setErrors(e => ({ ...e, [k]: "" }));
  }
  function review() {
    const e = tripError(trip);
    setTripIssue(e);
    if (!e) {
      setReviewed(signature);
      setConfirmed("");
      move("guest");
    }
  }
  function finish() {
    const e: Record<string, string> = {};
    if (tripError(trip) || reviewed !== signature)
      e.trip = "Review valid dates and guests before continuing.";
    if (
      guest.name.trim().length < 2 ||
      guest.name.trim().length > 100 ||
      /[0-9<>]/.test(guest.name)
    )
      e.name = "Enter a sample full name as it would appear on ID.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest.email.trim()))
      e.email = "Enter a valid sample email address, such as alex@example.com.";
    if (
      !/^\+[1-9][0-9 ()-]{6,20}$/.test(guest.phone.trim()) ||
      guest.phone.replace(/\D/g, "").length > 15 ||
      guest.phone.replace(/\D/g, "").length < 7
    )
      e.phone = "Use an international number with + and country code.";
    if (!choices.some(r => r.code === guest.residence))
      e.residence = "Choose your sample country or region of residence.";
    if (
      guest.alternate &&
      (!/^[+0-9][0-9 ()-]{5,20}$/.test(guest.alternate) ||
        guest.alternate.replace(/\D/g, "") === guest.phone.replace(/\D/g, ""))
    )
      e.alternate =
        "Use a different sample alternate number, or leave it blank.";
    if (method !== "TEST") e.method = "Select the test payment method.";
    if (!agree) e.agree = "Review your trip details before continuing.";
    setErrors(e);
    if (Object.keys(e).length) {
      setTimeout(
        () =>
          form.current
            ?.querySelector<HTMLElement>('[aria-invalid="true"]')
            ?.focus(),
        0
      );
      return;
    }
    setConfirmed(signature);
    setGuest(empty);
    setMethod("");
    setAgree(false);
    move("confirmed");
  }
  function field(k: keyof Guest, label: string, type = "text", hint?: string) {
    return (
      <label htmlFor={"guest-" + k}>
        {label}
        <input
          id={"guest-" + k}
          type={type}
          aria-label={label}
          value={guest[k]}
          onChange={e => update(k, e.target.value)}
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? "error-" + k : undefined}
          autoComplete="off"
          maxLength={k === "name" ? 100 : 120}
        />
        {hint && <small>{hint}</small>}
        {errors[k] && (
          <span className="field-error" id={"error-" + k}>
            {errors[k]}
          </span>
        )}
      </label>
    );
  }
  return (
    <>
      <div className="page-intro compact">
        <span className="eyebrow">CHECKOUT</span>
        <h1>
          {stage === 1
            ? "Review your trip"
            : stage === 2
              ? "Guest details & payment"
              : "Demo complete"}
        </h1>
        {stage === 3 && <p>No booking created. No charge.</p>}
      </div>
      <ol className="checkout-steps" aria-label="Checkout progress">
        {["Trip review", "Guest details & payment", "Confirmation"].map(
          (label, i) => (
            <li key={label} aria-current={stage === i + 1 ? "step" : undefined}>
              <span>{stage > i + 1 ? <Check size={14} /> : i + 1}</span>
              {label}
            </li>
          )
        )}
      </ol>
      {guard && (
        <p role="alert" className="form-notice">
          Review your trip and complete guest details to continue.
        </p>
      )}
      <div className="booking-layout">
        <div className="booking-main">
          {stage === 1 ? (
            <>
              <section className="panel">
                <h2>Your trip · {s.name}</h2>
                <TripControls prefix="review" trip={trip} setTrip={setTrip} />
                {tripIssue && (
                  <p className="field-error" role="alert">
                    {tripIssue}
                  </p>
                )}
                <Address s={s} />
              </section>
              <div className="action-row">
                <button className="primary" onClick={review}>
                  Continue as guest
                  <ArrowRight size={16} />
                </button>
                <button className="outline profile-action" onClick={openAccount}>
                  {sampleProfile
                    ? "View sample profile"
                    : "Optional demo profile"}
                </button>
              </div>
            </>
          ) : stage === 2 ? (
            <form
              ref={form}
              noValidate
              autoComplete="off"
              onSubmit={e => {
                e.preventDefault();
                finish();
              }}
            >
              <section className="panel">
                <div className="section-intro">
                  <h2>Guest details</h2>
                  <button
                    type="button"
                    className="outline"
                    onClick={() => {
                      setGuest({ ...SAMPLE_GUEST });
                      setErrors({});
                    }}
                  >
                    Use test guest
                  </button>
                </div>
                <p className="privacy-note">
                  <ShieldCheck size={17} />
                  Use invented guest details. They stay in memory and clear on
                  completion or reload.
                </p>
                {sampleProfile && (
                  <button
                    type="button"
                    className="quiet"
                    onClick={() => setGuest({ ...SAMPLE_GUEST })}
                  >
                    Fill from sample profile
                  </button>
                )}
                <div className="guest-fields">
                  {field("name", "Full name as on ID")}
                  {field(
                    "email",
                    "Email",
                    "email",
                    "Sample: alex.example@example.com"
                  )}
                  {field(
                    "phone",
                    "Main phone · international country code",
                    "tel",
                    "Include + and country code, e.g. +1 202 555 0147"
                  )}
                  <div>
                    <RegionSelect
                      id="guest-residence"
                      label="Country / region of residence"
                      value={guest.residence}
                      onChange={v => update("residence", v)}
                      required
                    />
                    {errors.residence && (
                      <p className="field-error">{errors.residence}</p>
                    )}
                  </div>
                </div>
                <details className="optional-details">
                  <summary>Optional check-in details</summary>
                  <div className="guest-fields">
                    {field(
                      "alternate",
                      "Alternate / local phone (optional)",
                      "tel",
                      "A different contact number, not a copy of your main phone."
                    )}
                    <label htmlFor="guest-gender">
                      Gender (optional)
                      <select
                        id="guest-gender"
                        aria-label="Gender (optional)"
                        value={guest.gender}
                        onChange={e => update("gender", e.target.value)}
                      >
                        <option value="">Leave blank</option>
                        <option>Woman</option>
                        <option>Man</option>
                        <option>Non-binary</option>
                        <option>Self-described / another identity</option>
                        <option>Prefer not to say</option>
                      </select>
                    </label>
                    <RegionSelect
                      id="guest-issuing"
                      label="Passport issuing country / region (optional)"
                      value={guest.issuing}
                      onChange={v => update("issuing", v)}
                    />
                  </div>
                </details>
              </section>
              <section className="panel payment-panel">
                <h2>Payment method</h2>
                <label className="test-method">
                  <input
                    type="radio"
                    name="method"
                    checked={method === "TEST"}
                    onChange={() => setMethod("TEST")}
                    aria-invalid={!!errors.method}
                  />
                  <span>
                    <strong>TEST card</strong>
                    <small>Test payment · No charge.</small>
                  </span>
                </label>
                {errors.method && (
                  <p className="field-error">{errors.method}</p>
                )}
                <label className="check-access">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={e => setAgree(e.target.checked)}
                    aria-invalid={!!errors.agree}
                  />
                  I’ve reviewed my trip details.
                </label>
                {errors.agree && <p className="field-error">{errors.agree}</p>}
              </section>
              {Object.keys(errors).some(k => errors[k]) && (
                <p role="alert" className="form-notice">
                  Please correct the highlighted fields.
                </p>
              )}
              <div className="action-row">
                <button type="submit" className="primary">
                  Complete demo checkout
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="outline"
                  onClick={() => {
                    setGuest(empty);
                    setErrors({});
                    move("review");
                  }}
                >
                  Back to trip review
                </button>
              </div>
            </form>
          ) : (
            <>
              <section className="panel confirmation">
                <span className="success-mark">
                  <Check size={25} />
                </span>
                <h2>Sample trip confirmation</h2>
                <p>
                  <strong>{s.name}</strong>
                </p>
                <p>{tripLabel(trip)}</p>
                <p>Payment method: TEST card</p>
                <Address s={s} />
              </section>
              <div className="action-row">
                <a className="primary" href="#home">
                  Explore other stays
                </a>
                <a className="outline host-message-action" href={detailLink(s, "chat")}>
                  Open local demo chat
                </a>
              </div>
            </>
          )}
          <a className="under back-listing" href={detailLink(s)}>
            Back to {s.name}
          </a>
        </div>
        <ReserveCard s={s} trip={trip} checkout />
      </div>
    </>
  );
}
