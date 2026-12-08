import { useRef, useState, type Ref } from "react";
import { ArrowRight, Compass, Globe2, Search } from "lucide-react";
import { catalog, detailLink, money, type CatalogStay } from "../../lib/r6Catalog";
import { tripError, tripLabel, type Trip } from "../../lib/r6Trip";
import { TripControls } from "../R6TripControls";
import { PropertyImage } from "../R6Listing";

export const homeStyles = ["All styles", ...Array.from(new Set(catalog.map(s => s.style)))];
type TripStateProps = { trip: Trip; setTrip: (v: Trip) => void };

export function HomeIntro() {
  return (
    <div className="page-intro">
      <span className="eyebrow"><Compass size={15} />STAY COLLECTION</span>
      <h1>Find your next stay</h1>
      <p>Explore places to stay in South Korea.</p>
    </div>
  );
}

export function HomeDestination() {
  return (
    <div className="destination" aria-label="Destination: South Korea">
      <span>Destination</span>
      <div className="field"><Globe2 size={18} /><span>South Korea</span></div>
    </div>
  );
}

export function HomeSearchTop() {
  return (
    <div className="search-top">
      <HomeDestination />
      <p>Choose your dates and guests, then apply your search.</p>
      <button className="primary search" type="submit"><Search size={18} />Search</button>
    </div>
  );
}

export function HomeSearchFeedback({ issue, notice }: { issue: string; notice: string }) {
  return (
    <>
      {issue && <p role="alert" className="field-error">{issue}</p>}
      {notice && <p role="status" className="search-applied">{notice}</p>}
    </>
  );
}

/** Shared by production Home and focused search stories. */
export function useHomeSearch({ trip, setTrip }: TripStateProps) {
  const [notice, setNotice] = useState(""), [issue, setIssue] = useState("");
  const result = useRef<HTMLHeadingElement>(null);
  const rows = catalog.filter(s => s.country === "South Korea" &&
    (trip.style === "All styles" || s.style === trip.style));
  function update(v: Trip) {
    setTrip(v);
    setNotice("");
    setIssue("");
  }
  function applySearch() {
    const error = tripError(trip);
    setIssue(error);
    if (!error) {
      setNotice(`Search applied: ${trip.country} · ${tripLabel(trip)}. ${rows.length} ${rows.length === 1 ? "stay" : "stays"} in the collection.`);
      result.current?.focus({ preventScroll: true });
    }
  }
  return { rows, notice, issue, result, update, applySearch };
}

export function HomeSearch({ trip, setTrip, issue, notice, onSearch }: TripStateProps & {
  issue: string; notice: string; onSearch: () => void;
}) {
  return (
    <form className="r6-search" noValidate onSubmit={e => { e.preventDefault(); onSearch(); }}>
      <HomeSearchTop />
      <TripControls prefix="home" trip={trip} setTrip={setTrip} />
      <HomeSearchFeedback issue={issue} notice={notice} />
    </form>
  );
}

export function CollectionCount({ count = catalog.length }: { count?: number }) {
  return <div className="country-counts" aria-label="Korean collection total"><span>South Korea · {count} {count === 1 ? "stay" : "stays"}</span></div>;
}

export function HomeStyleChip({ style, selected, onSelect }: {
  style: string; selected: boolean; onSelect: (style: string) => void;
}) {
  return <button aria-pressed={selected} onClick={() => onSelect(style)}>{style}</button>;
}

export function HomeStyleFilter({ trip, setTrip }: TripStateProps) {
  return (
    <div className="style-row">
      <strong>Home style</strong>
      <div className="chips">
        {homeStyles.map(style => <HomeStyleChip key={style} style={style} selected={trip.style === style}
          onSelect={value => setTrip({ ...trip, style: value })} />)}
      </div>
    </div>
  );
}

export function HomeResultsHeading({ style, count, headingRef }: {
  style: string; count: number; headingRef?: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="section-intro results">
      <div>
        <span className="eyebrow">SOUTH KOREA</span>
        <h2 ref={headingRef} tabIndex={-1}>{style === "All styles" ? "Places to stay" : style + " stays"}</h2>
      </div>
      <span role="status" className="muted">{count} {count === 1 ? "stay" : "stays"}</span>
    </div>
  );
}

export function CatalogRateNote() {
  return <p className="catalog-note">Sample nightly rates in HKD.</p>;
}

export function StayTile({ s }: { s: CatalogStay }) {
  return (
    <a className="stay-tile" href={detailLink(s)}>
      <div className="stay-photo">
        <PropertyImage src={s.photo} alt={s.photoAlt} />
        <span>{s.typeLabel || s.style}</span>
      </div>
      <div className="tile-location">{s.city} · {s.country}</div>
      <h3>{s.name}</h3>
      <div className="tile-price"><span><strong>{money(s.rate)}</strong> / night{" "}</span><ArrowRight size={17} /></div>
    </a>
  );
}

export function StayGrid({ rows }: { rows: CatalogStay[] }) {
  return <div className="stay-grid">{rows.map(s => <StayTile key={s.id} s={s} />)}</div>;
}

export function HomeEmpty({ collectionCount = catalog.length, onShowAll }: {
  collectionCount?: number; onShowAll: () => void;
}) {
  return (
    <div className="empty">
      <Compass size={30} />
      <h3>No matching stays in this collection</h3>
      <p>{collectionCount ? "Try another home style. Your dates and guests are kept." : "There are no Korean stays in the collection yet."}</p>
      <button className="outline" onClick={onShowAll}>Show all stays</button>
    </div>
  );
}

export function Home({ trip, setTrip }: TripStateProps) {
  const search = useHomeSearch({ trip, setTrip });
  return (
    <>
      <HomeIntro />
      <HomeSearch trip={trip} setTrip={search.update} issue={search.issue} notice={search.notice} onSearch={search.applySearch} />
      <CollectionCount />
      <HomeStyleFilter trip={trip} setTrip={search.update} />
      <HomeResultsHeading style={trip.style} count={search.rows.length} headingRef={search.result} />
      <CatalogRateNote />
      {search.rows.length ? <StayGrid rows={search.rows} /> :
        <HomeEmpty onShowAll={() => search.update({ ...trip, country: "South Korea", style: "All styles" })} />}
    </>
  );
}
