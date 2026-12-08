import { ShieldCheck } from "lucide-react";
import { REGION_CHOICES, type BookingErrors, type Guest, type GuestBookingState } from "./guestBooking";

export function RegionSelect({ id, label, value, onChange, required = false }: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label htmlFor={id}>
      {label}
      <select id={id} aria-label={label} value={value} onChange={e => onChange(e.target.value)} required={required} autoComplete="off">
        <option value="">Choose a country or region</option>
        {REGION_CHOICES.map(r => <option value={r.code} key={r.code}>{r.label}</option>)}
      </select>
    </label>
  );
}

export function GuestField({ field, label, value, onChange, error, type = "text", hint }: {
  field: keyof Guest;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  hint?: string;
}) {
  return (
    <label htmlFor={"guest-" + field}>
      {label}
      <input id={"guest-" + field} type={type} aria-label={label} value={value} onChange={e => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "error-" + field : undefined} autoComplete="off" maxLength={field === "name" ? 100 : 120} />
      {hint && <small>{hint}</small>}
      {error && <span className="field-error" id={"error-" + field}>{error}</span>}
    </label>
  );
}

type GuestFieldsProps = {
  guest: Guest;
  errors: BookingErrors;
  update: (field: keyof Guest, value: string) => void;
};
export function RequiredGuestFields({ guest, errors, update }: GuestFieldsProps) {
  return (
    <div className="guest-fields">
      <GuestField field="name" label="Full name as on ID" value={guest.name} onChange={v => update("name", v)} error={errors.name} />
      <GuestField field="email" label="Email" type="email" hint="Sample: alex.example@example.com" value={guest.email} onChange={v => update("email", v)} error={errors.email} />
      <GuestField field="phone" label="Main phone · international country code" type="tel" hint="Include + and country code, e.g. +1 202 555 0147" value={guest.phone} onChange={v => update("phone", v)} error={errors.phone} />
      <div>
        <RegionSelect id="guest-residence" label="Country / region of residence" value={guest.residence} onChange={v => update("residence", v)} required />
        {errors.residence && <p className="field-error">{errors.residence}</p>}
      </div>
    </div>
  );
}

export function OptionalGuestDetails({ guest, errors, update }: GuestFieldsProps) {
  return (
    <details className="optional-details">
      <summary>Optional check-in details</summary>
      <div className="guest-fields">
        <GuestField field="alternate" label="Alternate / local phone (optional)" type="tel" hint="A different contact number, not a copy of your main phone." value={guest.alternate} onChange={v => update("alternate", v)} error={errors.alternate} />
        <label htmlFor="guest-gender">
          Gender (optional)
          <select id="guest-gender" aria-label="Gender (optional)" value={guest.gender} onChange={e => update("gender", e.target.value)}>
            <option value="">Leave blank</option>
            <option>Woman</option>
            <option>Man</option>
            <option>Non-binary</option>
            <option>Self-described / another identity</option>
            <option>Prefer not to say</option>
          </select>
        </label>
        <RegionSelect id="guest-issuing" label="Passport issuing country / region (optional)" value={guest.issuing} onChange={v => update("issuing", v)} />
      </div>
    </details>
  );
}

export function GuestDetailsPanel({ state, sampleProfile }: { state: GuestBookingState; sampleProfile: boolean }) {
  return (
    <section className="panel">
      <div className="section-intro">
        <h2>Guest details</h2>
        <button type="button" className="outline" onClick={state.useTestGuest}>Use test guest</button>
      </div>
      <p className="privacy-note"><ShieldCheck size={17} />Use invented guest details. They stay in memory and clear on completion or reload.</p>
      {sampleProfile && <button type="button" className="quiet" onClick={state.fillFromProfile}>Fill from sample profile</button>}
      <RequiredGuestFields guest={state.guest} errors={state.errors} update={state.update} />
      <OptionalGuestDetails guest={state.guest} errors={state.errors} update={state.update} />
    </section>
  );
}
