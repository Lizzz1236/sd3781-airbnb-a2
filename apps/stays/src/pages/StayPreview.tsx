import { useEffect, useRef, useState } from "react";
import { catalog } from "../lib/r6Catalog";
import { DEFAULT_TRIP, type Trip } from "../lib/r6Trip";
import { ListingDetail } from "../components/R6Listing";
import { PropertyChat } from "../components/R6Chat";
import { Checkout } from "../components/R6Checkout";
import { Home } from "../components/guest-home/Home";
import { DemoProfileDialog, HomeBreadcrumb, SiteHeader, StayNotFound, useDemoProfile } from "../components/guest-home/SiteShell";
import "./stay.css";
import "./r6.css";
export { Home } from "../components/guest-home/Home";

const readRoute = () => window.location.hash.slice(1) || "home";
export default function StayPreview() {
  const [route, setRoute] = useState(readRoute),
    [trip, setTrip] = useState<Trip>({ ...DEFAULT_TRIP });
  const profile = useDemoProfile();
  const account = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const handle = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handle);
    return () => window.removeEventListener("hashchange", handle);
  }, []);
  const bits = route.split("/");
  let root = bits[0], id = bits[1], tab = bits[2] || "overview";
  if (root === "listing") root = "detail";
  if (
    root === "detail" && !catalog.some(x => x.id === id) &&
    ["overview", "rooms", "amenities", "location", "host", "chat"].includes(id)
  ) {
    tab = id;
    id = "stay2572";
  }
  const s = catalog.find(x => x.id === decodeURIComponent(id || ""));
  const found = root === "home" || !!s;
  useEffect(() => {
    document.title = (root === "home" ? "Explore stays" : root === "booking" ? "Demo checkout" : s?.name || "Stay not found") + " · Stay collection";
  }, [root, s]);
  return (
    <div className="stay-app">
      <SiteHeader sampleProfile={profile.sampleProfile} openAccount={() => account.current?.showModal()} />
      <main className="shell">
        {root !== "home" && <HomeBreadcrumb s={s} />}
        {!found ? <StayNotFound /> : root === "detail" && s ? (
          tab === "chat" ? <PropertyChat key={s.id} s={s} trip={trip} /> :
            <ListingDetail key={s.id + "-" + tab} s={s} trip={trip} tab={tab} />
        ) : root === "booking" && s ? (
          <Checkout key={s.id} s={s} trip={trip} setTrip={setTrip} step={tab}
            sampleProfile={profile.sampleProfile} openAccount={() => account.current?.showModal()} />
        ) : <Home trip={trip} setTrip={setTrip} />}
      </main>
      <DemoProfileDialog dialogRef={account} {...profile} closeAccount={() => account.current?.close()} />
    </div>
  );
}
