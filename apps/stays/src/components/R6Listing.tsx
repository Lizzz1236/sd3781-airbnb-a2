import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  X,
} from "lucide-react";
import {
  detailLink,
  money,
  safeUrl,
  type CatalogStay,
  type GalleryPhoto,
} from "../lib/r6Catalog";
import {
  guestLabel,
  nights,
  tripError,
  tripLabel,
  type Trip,
} from "../lib/r6Trip";
import { RoomPhotosEditor, useRoomUploads } from "./RoomPhotosEditor";
import {
  groupSpaceReferences,
  OfficialBedroomPhotos,
  SpaceReferenceGallery,
} from "./R6RoomReferences";
import "./R6StayRoomPhotos.css";
export function External({
  url,
  children,
}: {
  url: string;
  children: React.ReactNode;
}) {
  return safeUrl(url) ? (
    <a className="under" href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowRight size={14} />
    </a>
  ) : null;
}
export function CreditReference({ url, label }: { url: string; label: string }) {
  if (!url) return null;
  return safeUrl(url) ? (
    <External url={url}>{label}</External>
  ) : (
    <p className="small muted">
      {/licen[cs]e/i.test(label)
        ? "License details recorded in project credits"
        : /airbnb|abnb\.me/i.test(url)
          ? "Photo source: Airbnb host listing"
          : `${label}: recorded in project credits`}
    </p>
  );
}
export function PropertyImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(!src);
  useEffect(() => setFailed(!src), [src]);
  return failed ? (
    <div
      role="img"
      aria-label={alt + " — image unavailable"}
      className={"property-photo image-fallback " + className}
    >
      <span>Property photo unavailable in this copy</span>
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      className={"property-photo " + className}
      onError={() => setFailed(true)}
    />
  );
}
export function Address({ s }: { s: CatalogStay }) {
  return (
    <section className="location">
      <span className="eyebrow">
        <MapPin size={14} />
        LOCATION
      </span>
      <h2>Property address</h2>
      {s.addressLocal && <p className="address-line">{s.addressLocal}</p>}
      <p>
        {s.addressEn ||
          "Public street address awaiting source verification. Check the official property website."}
      </p>
      <External url={s.officialUrl}>
        Official directions and property information
      </External>
    </section>
  );
}
export function ReserveCard({
  s,
  trip,
  checkout = false,
}: {
  s: CatalogStay;
  trip: Trip;
  checkout?: boolean;
}) {
  const valid = !tripError(trip),
    n = nights(trip);
  return (
    <aside
      className={"reserve-card " + (checkout ? "booking-summary" : "")}
      data-testid="price-summary"
    >
      {checkout && (
        <>
          <PropertyImage src={s.photo} alt={s.photoAlt} />
          <span className="eyebrow">PRICE SUMMARY</span>
          <h2>{s.name}</h2>
          <p>
            {s.city} · {s.country}
          </p>
        </>
      )}
      <h2>
        {money(s.rate)} <small>/ night</small>
      </h2>
      <p>{tripLabel(trip)}</p>
      <hr />
      {valid ? (
        <>
          <div className="total">
            <span>
              {money(s.rate)} × {n} {n === 1 ? "night" : "nights"}
            </span>
            <strong>{money(s.rate * n)}</strong>
          </div>
          <div className="total">
            <span>Extra fees</span>
            <span>HK$0</span>
          </div>
          <hr />
          <div className="total">
            <strong>Estimated total (HKD)</strong>
            <strong data-testid="trip-total">{money(s.rate * n)}</strong>
          </div>
        </>
      ) : (
        <p>Select valid dates to calculate your example total.</p>
      )}
      <p className="rate-note">
        Sample nightly rate in HKD.
      </p>
      {!checkout && (
        <a
          className="primary"
          href={"#booking/" + encodeURIComponent(s.id) + "/review"}
        >
          {valid ? "Review trip" : "Choose dates & review"}
          <ArrowRight size={16} />
        </a>
      )}
    </aside>
  );
}
function isRoom(p: GalleryPhoto) {
  return p.kind
    ? ["bedroom", "interior", "bathroom"].includes(p.kind)
    : /bedroom|guest.?room|suite|interior|bathroom|kitchen|寝室|客室/i.test(
        p.label + " " + p.alt
      );
}
export function PhotoDialog({
  s,
  photos,
  index,
  close,
}: {
  s: CatalogStay;
  photos: GalleryPhoto[];
  index: number;
  close: () => void;
}) {
  const [at, setAt] = useState(index),
    d = useRef<HTMLDialogElement>(null);
  const p = photos[at] || photos[0];
  useEffect(() => {
    const from = document.activeElement as HTMLElement;
    d.current?.showModal();
    return () => from?.focus();
  }, []);
  const move = (v: number) => setAt((at + v + photos.length) % photos.length);
  return (
    <dialog
      ref={d}
      className="photo-view"
      aria-label={s.name + " photo tour"}
      onCancel={e => {
        e.preventDefault();
        close();
      }}
      onClick={e => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={e => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <div className="photo-head">
        <div>
          <span className="eyebrow">{s.name} · PHOTO TOUR</span>
          <h2>{p.label}</h2>
        </div>
        <button className="round" aria-label="Close photo tour" onClick={close}>
          <X />
        </button>
      </div>
      <PropertyImage src={p.src} alt={p.alt} className="large-photo" />
      <div className="photo-foot">
        <button
          className="round"
          aria-label="Previous photo"
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <span>
          {at + 1} / {photos.length}
        </span>
        <button
          className="round"
          aria-label="Next photo"
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
      {s.id !== "stay2572" && (
        <>
          <p className="small">
            {p.author} · {p.license}
          </p>
          <CreditReference url={p.sourceUrl} label="Photo source" />
          <CreditReference url={p.licenseUrl} label="Usage license" />
        </>
      )}
    </dialog>
  );
}
export function ListingDetail({
  s,
  tab,
  trip,
}: {
  s: CatalogStay;
  tab: string;
  trip: Trip;
}) {
  const uploads = useRoomUploads(s.id),
    editor = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<number | null>(null);
  const base = (s.gallery || []).filter(p => p.src);
  const gallery: GalleryPhoto[] = [
    ...base,
    ...uploads.map(p => ({
      src: p.src,
      alt: p.alt,
      label: p.title + " · local upload",
      author: "Added on this device",
      license: "User-provided private project photo",
      sourceUrl: "",
      licenseUrl: "",
      kind: (p.title === "Exterior"
        ? "exterior"
        : "interior") as GalleryPhoto["kind"],
    })),
  ];
  const isStay2572 = s.id === "stay2572";
  const inlineRoomPhotos = new Map<string, GalleryPhoto>();
  if (isStay2572) {
    // Designer room assignments, not operator verification; original labels remain intact.
    const placements = [
      ["Bedroom 1", "Bedroom — front view"],
      ["Bedroom 2", "Bedroom — side view"],
      ["Living room and window nook", "Living room · window nook"],
    ];
    for (const [roomName, photoLabel] of placements) {
      const photo = base.find(p => p.label === photoLabel);
      if (photo && s.rooms?.some(room => room.name === roomName)) {
        inlineRoomPhotos.set(roomName, photo);
      }
    }
  }
  const movedPhotos = new Set(inlineRoomPhotos.values());
  const remainingPhotos = gallery.filter(p => !movedPhotos.has(p));
  const roomPhotos = remainingPhotos.filter(isRoom),
    otherPhotos = remainingPhotos.filter(p => !isRoom(p));
  const spaceReferences = groupSpaceReferences(
    s.rooms || [],
    s.spaceRefs || []
  );
  const galleryUrl = safeUrl(s.officialGalleryUrl || s.officialUrl);
  const officialBedroomUrls = new Set(
    (s.officialBedrooms || []).flatMap(bedroom =>
      [bedroom.imageUrl, bedroom.pageUrl, bedroom.roomPage]
        .map(url => safeUrl(url || ""))
        .filter(Boolean)
    )
  );
  const needs =
    isStay2572 && movedPhotos.size
      ? []
      : s.photoNeeds || [];
  const tabs = [
    ["overview", "Overview"],
    ["rooms", "Rooms & spaces"],
    ["amenities", "Amenities"],
    ["location", "Location"],
    ["host", "Host / operator"],
  ];
  function tiles(list: GalleryPhoto[]) {
    return (
      <div className="rooms-grid">
        {list.map(p => (
          <button
            key={p.src + "-" + p.label}
            className="room-tile"
            onClick={() => setView(gallery.indexOf(p))}
          >
            <PropertyImage src={p.src} alt={p.alt} />
            <span>{p.label}</span>
            {!isStay2572 && (
              <small>
                {p.author} · {p.license}
              </small>
            )}
          </button>
        ))}
      </div>
    );
  }
  return (
    <>
      <div className="title-line">
        <div>
          <span className="eyebrow">{(s.typeLabel || s.style).toUpperCase()}</span>
          <h1>{s.name}</h1>
          <p className="muted">
            <MapPin size={15} />
            {s.city}, {s.country}
          </p>
        </div>
        <a className="outline" href={detailLink(s, "rooms")}>
          Rooms & photos
        </a>
      </div>
      {tab === "overview" && (
        <div className={"r6-hero r6-mosaic count-" + Math.min(3,base.length)}>
          {base.length ? base.slice(0,3).map((p,i) => (
            <button key={p.src} aria-label={"Enlarge " + p.label} onClick={() => setView(i)}>
              <PropertyImage src={p.src} alt={p.alt} className="single-hero" />
              <span className="mosaic-caption">{p.label}</span>
            </button>
          )) : <PropertyImage src={s.photo} alt={s.photoAlt} className="single-hero" />}
        </div>
      )}
      <div className="detail-body">
        <div className="detail-main">
          <nav className="tabs" aria-label="Listing sections">
            {tabs.map(([key, label]) => (
              <a
                key={key}
                href={detailLink(s, key)}
                aria-current={tab === key ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          {tab === "rooms" ? (
            <section>
              <h2>Rooms & spaces</h2>
              <OfficialBedroomPhotos key={s.id} bedrooms={s.officialBedrooms} />
              <div
                className={
                  "room-descriptions" + (isStay2572 ? " stay-room-layout" : "")
                }
              >
                {Array.from(
                  spaceReferences.standalone,
                  ([spaceName, references]) => (
                    <article
                      className="standalone-space-reference"
                      key={spaceName}
                      data-testid="standalone-space-reference"
                      data-space={spaceName}
                    >
                      <h3>{spaceName}</h3>
                      <SpaceReferenceGallery
                        key={s.id + "-" + spaceName}
                        spaceName={spaceName}
                        references={references}
                      />
                    </article>
                  )
                )}
                {s.rooms?.length ? (
                  s.rooms.map(r => {
                    const photo = inlineRoomPhotos.get(r.name);
                    return (
                      <article
                        key={r.name}
                        className="room-description"
                        data-room={r.name}
                        data-room-photo-placement={photo ? "catalog" : undefined}
                      >
                        <h3>{r.name}</h3>
                        {photo && (
                          <figure className="stay-room-photo">
                            <button
                              type="button"
                              className="room-tile stay-room-photo-button"
                              data-testid="stay-room-photo"
                              data-photo-label={photo.label}
                              data-gallery-index={gallery.indexOf(photo)}
                              aria-label={"Enlarge " + photo.label}
                              aria-haspopup="dialog"
                              onClick={() => setView(gallery.indexOf(photo))}
                            >
                              <PropertyImage src={photo.src} alt={photo.alt} />
                            </button>
                          </figure>
                        )}
                        <SpaceReferenceGallery
                          key={s.id + "-" + r.name}
                          spaceName={r.name}
                          references={spaceReferences.matched.get(r.name) || []}
                        />
                        <p>{r.description}</p>
                        {r.sourceUrl && !officialBedroomUrls.has(safeUrl(r.sourceUrl)) && (
                          <External url={r.sourceUrl}>
                            Official room page
                          </External>
                        )}
                      </article>
                    );
                  })
                ) : (
                  <p>Room details unavailable.</p>
                )}
              </div>
              {roomPhotos.length > 0 && (
                <>
                  <h3>Bedrooms & interiors</h3>
                  {tiles(roomPhotos)}
                </>
              )}
              {needs.length > 0 && (
                <div className="photo-needs">
                  {needs.map(need => (
                    <p key={need}>
                      <span>{need}</span>
                    </p>
                  ))}
                </div>
              )}
              {otherPhotos.length > 0 && (
                <>
                  <h3>Other spaces</h3>
                  {tiles(otherPhotos)}
                </>
              )}
              <div className="more-photos">
                <h3>More photos</h3>
                <p>
                  Add photos you have permission to use. They stay in this
                  browser for this property.
                </p>
                {!officialBedroomUrls.has(galleryUrl) && (
                  <External url={galleryUrl || ""}>
                    Official photo gallery
                  </External>
                )}
                <button
                  className="outline"
                  aria-label={"Add room photos for " + s.name}
                  onClick={() => editor.current?.showModal()}
                >
                  Add room photos
                </button>
              </div>
            </section>
          ) : tab === "amenities" ? (
            <section>
              <span className="eyebrow">AT THIS PROPERTY</span>
              <h2>Amenities & useful notes</h2>
              {s.amenities?.length ? (
                <ul className="amenities">
                  {s.amenities.map(x => (
                    <li key={x}>
                      <Check size={16} />
                      {x}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  Amenities for {s.name} are awaiting source verification.
                  Please check the property's official website; no amenities
                  from another listing are assumed.
                </p>
              )}
              <External url={s.officialUrl}>Check official amenities</External>
            </section>
          ) : tab === "location" ? (
            <Address s={s} />
          ) : tab === "host" ? (
            <section>
              <span className="eyebrow">YOUR PROPERTY CONTACT</span>
              <h2>{s.operator || s.name}</h2>
              <p>
                {s.hostNote?.replace("Use the Airbnb listing's Message host link for guest enquiries. ", "") ||
                  "Named individual host information is awaiting source verification."}
              </p>
              <p className="small muted">
                Messages stay on this device.
              </p>
              <a className="outline" href={detailLink(s, "chat")}>
                <MessageCircle size={16} />
                Message {s.operator || s.name}
              </a>
              <p>
                <External url={s.officialUrl}>
                  Contact through the official website
                </External>
              </p>
            </section>
          ) : (
            <section>
              <h2>About this stay</h2>
              <p>{s.description}</p>
              <div className="host-entry">
                <span className="operator-icon">
                  <MessageCircle />
                </span>
                <div>
                  <strong>{s.operator || s.name}</strong>
                  <small>Local chat</small>
                </div>
                <a className="outline" href={detailLink(s, "chat")}>
                  Message operator
                </a>
              </div>
              <p className="small muted">
                Your selection: {guestLabel(trip)}.
              </p>
            </section>
          )}
        </div>
        <ReserveCard s={s} trip={trip} />
      </div>
      <dialog
        ref={editor}
        className="credits-dialog"
        aria-label={"Add photos for " + s.name}
      >
        <RoomPhotosEditor
          key={s.id}
          stayId={s.id}
          stayName={s.name}
          close={() => editor.current?.close()}
        />
      </dialog>
      {view !== null && gallery.length > 0 && (
        <PhotoDialog
          s={s}
          photos={gallery}
          index={view}
          close={() => setView(null)}
        />
      )}
    </>
  );
}
