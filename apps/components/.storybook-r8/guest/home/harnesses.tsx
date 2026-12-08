import { useRef, useState, useEffect } from "react";
import { DEFAULT_TRIP, addDay, today, type Trip } from "@guest/lib/r6Trip";
import { Home, HomeSearch, HomeResultsHeading, useHomeSearch } from "@guest/components/guest-home/Home";
import { BrandNavigation, DemoProfileDialog, SiteHeader, useDemoProfile } from "@guest/components/guest-home/SiteShell";

export function selectedTrip(overrides: Partial<Trip> = {}): Trip {
  return { ...DEFAULT_TRIP, checkin: addDay(today()), checkout: addDay(addDay(addDay(today()))), ...overrides };
}

export function HomeHarness({ initialTrip = DEFAULT_TRIP }: { initialTrip?: Trip }) {
  const [trip, setTrip] = useState<Trip>({ ...initialTrip });
  return <Home trip={trip} setTrip={setTrip} />;
}

export function SearchHarness({ initialTrip = DEFAULT_TRIP }: { initialTrip?: Trip }) {
  const [trip, setTrip] = useState<Trip>({ ...initialTrip });
  const search = useHomeSearch({ trip, setTrip });
  return <>
    <HomeSearch trip={trip} setTrip={search.update} issue={search.issue} notice={search.notice} onSearch={search.applySearch} />
    <HomeResultsHeading style={trip.style} count={search.rows.length} headingRef={search.result} />
  </>;
}

export function ProfileHarness({ initialProfile = false, initialNote = "", initiallyOpen = false, navigationOnly = false }: {
  initialProfile?: boolean; initialNote?: string; initiallyOpen?: boolean; navigationOnly?: boolean;
}) {
  const profile = useDemoProfile(initialProfile, initialNote);
  const account = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = account.current;
    if (initiallyOpen && dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, [initiallyOpen]);
  return <>
    {navigationOnly ?
      <header className="brand-bar"><BrandNavigation sampleProfile={profile.sampleProfile} openAccount={() => account.current?.showModal()} /></header> :
      <SiteHeader sampleProfile={profile.sampleProfile} openAccount={() => account.current?.showModal()} />}
    <DemoProfileDialog dialogRef={account} {...profile} closeAccount={() => account.current?.close()} />
  </>;
}
