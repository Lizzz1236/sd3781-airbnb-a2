import { useState, type Ref } from "react";
import { ArrowLeft, Home as HomeIcon, UserRound, X } from "lucide-react";
import { detailLink, type CatalogStay } from "../../lib/r6Catalog";
const LOGO = "./media/brand-logo.png";

type ProfileStateProps = { sampleProfile: boolean; openAccount: () => void };

export function BrandNavigation({ sampleProfile, openAccount }: ProfileStateProps) {
  return (
    <div>
      <a href="#home" aria-label="Home"><img className="brand-logo" alt="Airbnb" src={LOGO} /></a>
      <span className="brand-divider" />
      <span className="brand-label">Stay collection</span>
      <a className="nav-home" href="#home"><HomeIcon size={16} />Explore stays</a>
      <button className="account-trigger outline profile-action" onClick={openAccount}>
        <UserRound size={16} />{sampleProfile ? "Sample profile" : "Demo profile"}
      </button>
    </div>
  );
}

export function SiteHeader(props: ProfileStateProps) {
  return <header className="brand-bar"><BrandNavigation {...props} /></header>;
}

export function HomeBreadcrumb({ s }: { s?: CatalogStay }) {
  return (
    <div className="crumbs">
      <a href="#home"><ArrowLeft size={16} />Back to Home</a>
      {s && <><span>/</span><a href={detailLink(s)}>{s.name}</a></>}
    </div>
  );
}

export function StayNotFound() {
  return (
    <div className="empty">
      <h1>Stay not found</h1>
      <p>This listing is not in the current source-approved collection.</p>
      <a className="primary" href="#home">Explore the collection</a>
    </div>
  );
}

export function useDemoProfile(initialProfile = false, initialNote = "") {
  const [sampleProfile, setSampleProfile] = useState(initialProfile);
  const [profileNote, setProfileNote] = useState(initialNote);
  function useSampleProfile() {
    setSampleProfile(true);
    setProfileNote("Sample guest ready.");
  }
  function signOutSampleProfile() {
    setSampleProfile(false);
    setProfileNote("Signed out of the sample profile.");
  }
  return { sampleProfile, profileNote, useSampleProfile, signOutSampleProfile };
}

export function SampleProfileCard() {
  return (
    <div className="sample-profile">
      <strong>Alex Example</strong>
      <span>alex.example@example.com</span>
      <span>Preset fictional guest</span>
    </div>
  );
}

type DemoProfileContentProps = {
  sampleProfile: boolean;
  profileNote: string;
  closeAccount: () => void;
  useSampleProfile: () => void;
  signOutSampleProfile: () => void;
};

export function DemoProfileContent({ sampleProfile, profileNote, closeAccount, useSampleProfile, signOutSampleProfile }: DemoProfileContentProps) {
  return (
    <>
      <div className="photo-head">
        <span className="eyebrow">GUEST PROFILE</span>
        <button className="round" aria-label="Close demo profile" onClick={closeAccount}><X /></button>
      </div>
      <h2>{sampleProfile ? "Sample profile active" : "Try a sample profile"}</h2>
      <p>Use a sample guest to fill in the checkout form.</p>
      {sampleProfile ? <>
        <SampleProfileCard />
        <button className="outline" onClick={signOutSampleProfile}>Sign out of sample profile</button>
      </> : <button className="primary" onClick={useSampleProfile}>Use sample profile</button>}
      <p role="status">{profileNote}</p>
      <button className="quiet" onClick={closeAccount}>Continue as guest</button>
    </>
  );
}

export function DemoProfileDialog({ dialogRef, ...props }: DemoProfileContentProps & { dialogRef: Ref<HTMLDialogElement> }) {
  return (
    <dialog ref={dialogRef} className="credits-dialog profile-dialog" aria-label="Optional demo profile">
      <DemoProfileContent {...props} />
    </dialog>
  );
}
