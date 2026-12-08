import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Globe2,
  Home as HomeIcon,
  Search,
  UserRound,
  X,
} from "lucide-react";
import {
  catalog,
  detailLink,
  money,
  type CatalogStay,
} from "../lib/r6Catalog";
import { DEFAULT_TRIP, tripError, tripLabel, type Trip } from "../lib/r6Trip";
import { TripControls } from "../components/R6TripControls";
import { ListingDetail, PropertyImage } from "../components/R6Listing";
import { PropertyChat } from "../components/R6Chat";
import { Checkout } from "../components/R6Checkout";
import "./stay.css";
import "./r6.css";
const LOGO = "./media/brand-logo.png";
const styles = [
  "All styles",
  ...Array.from(new Set(catalog.map(s => s.style))),
];
const readRoute = () => window.location.hash.slice(1) || "home";
function Home({ trip, setTrip }: { trip: Trip; setTrip: (v: Trip) => void }) {
  const [notice, setNotice] = useState(""),
    [issue, setIssue] = useState("");
  const result = useRef<HTMLHeadingElement>(null);
  const rows = catalog.filter(
    s =>
      s.country === "South Korea" &&
      (trip.style === "All styles" || s.style === trip.style)
  );
  function update(v: Trip) {
    setTrip(v);
    setNotice("");
    setIssue("");
  }
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">
          <Compass size={15} />
          STAY COLLECTION
        </span>
        <h1>Find your next stay</h1>
        <p>Explore places to stay in South Korea.</p>
      </div>
      <form
        className="r6-search"
        noValidate
        onSubmit={e => {
          e.preventDefault();
          const error = tripError(trip);
          setIssue(error);
          if (!error) {
            setNotice(
              `Search applied: ${trip.country} · ${tripLabel(trip)}. ${rows.length} ${rows.length === 1 ? "stay" : "stays"} in the collection.`
            );
            result.current?.focus({ preventScroll: true });
          }
        }}
      >
        <div className="search-top">
          <div className="destination" aria-label="Destination: South Korea">
            <span>Destination</span>
            <div className="field"><Globe2 size={18} /><span>South Korea</span></div>
          </div>
          <p>Choose your dates and guests, then apply your search.</p>
          <button className="primary search" type="submit">
            <Search size={18} />
            Search
          </button>
        </div>
        <TripControls prefix="home" trip={trip} setTrip={update} />
        {issue && (
          <p role="alert" className="field-error">
            {issue}
          </p>
        )}
        {notice && (
          <p role="status" className="search-applied">
            {notice}
          </p>
        )}
      </form>
      <div className="country-counts" aria-label="Korean collection total"><span>South Korea · {catalog.length} {catalog.length === 1 ? "stay" : "stays"}</span></div>
      <div className="style-row">
        <strong>Home style</strong>
        <div className="chips">
          {styles.map(style => (
            <button
              key={style}
              aria-pressed={trip.style === style}
              onClick={() => update({ ...trip, style })}
            >
              {style}
            </button>
          ))}
        </div>
      </div>
      <div className="section-intro results">
        <div>
          <span className="eyebrow">
            SOUTH KOREA
          </span>
          <h2 ref={result} tabIndex={-1}>
            {trip.style === "All styles"
              ? "Places to stay"
              : trip.style + " stays"}
          </h2>
        </div>
        <span role="status" className="muted">
          {rows.length} {rows.length === 1 ? "stay" : "stays"}
        </span>
      </div>
      <p className="catalog-note">
        Sample nightly rates in HKD.
      </p>
      {rows.length ? (
        <div className="stay-grid">
          {rows.map(s => (
            <a key={s.id} className="stay-tile" href={detailLink(s)}>
              <div className="stay-photo">
                <PropertyImage src={s.photo} alt={s.photoAlt} />
                <span>{s.typeLabel || s.style}</span>
              </div>
              <div className="tile-location">
                {s.city} · {s.country}
              </div>
              <h3>{s.name}</h3>
              <div className="tile-price">
                <span>
                  <strong>{money(s.rate)}</strong> / night{" "}
                </span>
                <ArrowRight size={17} />
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Compass size={30} />
          <h3>No matching stays in this collection</h3>
          <p>{catalog.length ? "Try another home style. Your dates and guests are kept." : "There are no Korean stays in the collection yet."}</p>
          <button
            className="outline"
            onClick={() =>
              update({ ...trip, country: "South Korea", style: "All styles" })
            }
          >
            Show all stays
          </button>
        </div>
      )}
    </>
  );
}
export default function StayPreview() {
  const [route, setRoute] = useState(readRoute),
    [trip, setTrip] = useState<Trip>({ ...DEFAULT_TRIP }),
    [sampleProfile, setSampleProfile] = useState(false),
    [profileNote, setProfileNote] = useState("");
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
  let root = bits[0],
    id = bits[1],
    tab = bits[2] || "overview";
  if (root === "listing") root = "detail";
  if (
    root === "detail" &&
    !catalog.some(x => x.id === id) &&
    ["overview", "rooms", "amenities", "location", "host", "chat"].includes(id)
  ) {
    tab = id;
    id = "stay2572";
  }
  const s = catalog.find(x => x.id === decodeURIComponent(id || ""));
  const found = root === "home" || !!s;
  useEffect(() => {
    document.title =
      (root === "home"
        ? "Explore stays"
        : root === "booking"
          ? "Demo checkout"
          : s?.name || "Stay not found") + " · Stay collection";
  }, [root, s]);
  return (
    <div className="stay-app">
      <header className="brand-bar">
        <div>
          <a href="#home" aria-label="Home">
            <img
              className="brand-logo"
              alt="Airbnb"
              src={LOGO}
            />
          </a>
          <span className="brand-divider" />
          <span className="brand-label">Stay collection</span>
          <a className="nav-home" href="#home">
            <HomeIcon size={16} />
            Explore stays
          </a>
          <button
            className="account-trigger outline profile-action"
            onClick={() => account.current?.showModal()}
          >
            <UserRound size={16} />
            {sampleProfile ? "Sample profile" : "Demo profile"}
          </button>
        </div>
      </header>
      <main className="shell">
        {root !== "home" && (
          <div className="crumbs">
            <a href="#home">
              <ArrowLeft size={16} />
              Back to Home
            </a>
            {s && (
              <>
                <span>/</span>
                <a href={detailLink(s)}>{s.name}</a>
              </>
            )}
          </div>
        )}
        {!found ? (
          <div className="empty">
            <h1>Stay not found</h1>
            <p>
              This listing is not in the current source-approved collection.
            </p>
            <a className="primary" href="#home">
              Explore the collection
            </a>
          </div>
        ) : root === "detail" && s ? (
          tab === "chat" ? (
            <PropertyChat key={s.id} s={s} trip={trip} />
          ) : (
            <ListingDetail key={s.id + "-" + tab} s={s} trip={trip} tab={tab} />
          )
        ) : root === "booking" && s ? (
          <Checkout
            key={s.id}
            s={s}
            trip={trip}
            setTrip={setTrip}
            step={tab}
            sampleProfile={sampleProfile}
            openAccount={() => account.current?.showModal()}
          />
        ) : (
          <Home trip={trip} setTrip={setTrip} />
        )}
      </main>
      <dialog
        ref={account}
        className="credits-dialog profile-dialog"
        aria-label="Optional demo profile"
      >
        <div className="photo-head">
          <span className="eyebrow">GUEST PROFILE</span>
          <button
            className="round"
            aria-label="Close demo profile"
            onClick={() => account.current?.close()}
          >
            <X />
          </button>
        </div>
        <h2>
          {sampleProfile ? "Sample profile active" : "Try a sample profile"}
        </h2>
        <p>
          Use a sample guest to fill in the checkout form.
        </p>
        {sampleProfile ? (
          <>
            <div className="sample-profile">
              <strong>Alex Example</strong>
              <span>alex.example@example.com</span>
              <span>Preset fictional guest</span>
            </div>
            <button
              className="outline"
              onClick={() => {
                setSampleProfile(false);
                setProfileNote(
                  "Signed out of the sample profile."
                );
              }}
            >
              Sign out of sample profile
            </button>
          </>
        ) : (
          <button
            className="primary"
            onClick={() => {
              setSampleProfile(true);
              setProfileNote(
                "Sample guest ready."
              );
            }}
          >
            Use sample profile
          </button>
        )}
        <p role="status">{profileNote}</p>
        <button className="quiet" onClick={() => account.current?.close()}>
          Continue as guest
        </button>
      </dialog>
    </div>
  );
}
