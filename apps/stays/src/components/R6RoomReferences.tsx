import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import {
  safeUrl,
  type CatalogStay,
  type OfficialBedroom,
  type SpaceReference,
} from "../lib/r6Catalog";
import "./R6RoomReferencesBare.css";

function spaceKey(name: string) {
  const key = name
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, " ")
    .trim();
  return key === "kitchen" ? "full kitchen" : key;
}

/** Match named spaces only; generic hotel bathrooms remain standalone. */
export function groupSpaceReferences(
  rooms: CatalogStay["rooms"],
  references: SpaceReference[] = []
) {
  const matched = new Map<string, SpaceReference[]>();
  const standalone = new Map<string, SpaceReference[]>();
  const seen = new Set<string>();
  for (const reference of references) {
    if (!reference?.src || !reference.room || seen.has(reference.src)) continue;
    seen.add(reference.src);
    const key = spaceKey(reference.room);
    const exact = rooms.find(room => spaceKey(room.name) === key);
    const named = rooms.filter(room => {
      const roomKey = spaceKey(room.name);
      const shortName = spaceKey(room.name.split("(")[0]!);
      return (
        shortName === key ||
        (["anbang", "courtyard", "daecheong"].includes(key) &&
          roomKey.split(" ").includes(key)) ||
        (key === "bathroom" && /\bbathrooms?\b/.test(roomKey))
      );
    });
    const room = exact || (named.length === 1 ? named[0] : undefined);
    const map = room ? matched : standalone;
    // Kitchen references are always one alternative-layout group per property.
    const name =
      room?.name || (key === "full kitchen" ? "Full kitchen" : reference.room);
    const group = map.get(name) || [];
    group.push(reference);
    map.set(name, group);
  }
  return { matched, standalone };
}

function imageDescription(reference: SpaceReference) {
  return reference.alt
    .replace(/\s*The supplied watermark is retained\.?/gi, "")
    .trim() || reference.title;
}

export function ReferenceImage({
  reference,
  className,
}: {
  reference: SpaceReference;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [reference.src]);
  return failed ? (
    <div
      className={"space-reference-unavailable " + className}
      role="img"
      aria-label={imageDescription(reference) + " — image unavailable"}
    >
      Image unavailable
    </div>
  ) : (
    <img
      className={className}
      src={reference.src}
      alt={imageDescription(reference)}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function SpaceReferenceTile({
  reference,
  enlarge,
}: {
  reference: SpaceReference;
  enlarge: () => void;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [reference.src]);
  if (failed) return null;
  return (
    <button
      type="button"
      className="space-reference-enlarge"
      data-testid="space-reference-enlarge"
      aria-label={"Enlarge " + imageDescription(reference)}
      aria-haspopup="dialog"
      onClick={enlarge}
    >
      <img
        className="space-reference-image"
        src={reference.src}
        alt={imageDescription(reference)}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </button>
  );
}

export function SpaceReferenceDialog({
  reference,
  spaceName,
  close,
}: {
  reference: SpaceReference;
  spaceName: string;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => {
      element?.close();
      from?.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="space-reference-dialog space-reference-dialog--bare"
      data-testid="space-reference-dialog"
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        close();
      }}
      onKeyDown={event => {
        if (event.key === "Tab") {
          event.preventDefault();
          dialog.current
            ?.querySelector<HTMLButtonElement>(".space-reference-close")
            ?.focus();
        }
      }}
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="space-reference-dialog-head">
        <h2 id={titleId}>
          {spaceName} · {reference.title}
        </h2>
        <button
          type="button"
          className="space-reference-close"
          aria-label="Close image"
          autoFocus
          onClick={close}
        >
          <X aria-hidden="true" />
        </button>
      </div>
      <ReferenceImage
        reference={reference}
        className="space-reference-full-image"
      />
    </dialog>
  );
}

export function SpaceReferenceGallery({
  spaceName,
  references,
}: {
  spaceName: string;
  references: SpaceReference[];
}) {
  const [selected, setSelected] = useState<SpaceReference | null>(null);
  if (!references.length) return null;
  return (
    <div
      className="space-reference-gallery space-reference-gallery--bare"
      data-testid="space-reference-gallery"
      data-space={spaceName}
      role="group"
      aria-label={spaceName + " images"}
    >
      <div
        className={
          "space-reference-grid space-reference-count-" +
          Math.min(references.length, 4)
        }
      >
        {references.map(reference => (
          <SpaceReferenceTile
            key={reference.src}
            reference={reference}
            enlarge={() => setSelected(reference)}
          />
        ))}
      </div>
      {selected && (
        <SpaceReferenceDialog
          reference={selected}
          spaceName={spaceName}
          close={() => setSelected(null)}
        />
      )}
    </div>
  );
}

export function OfficialBedroomPhotos({
  bedrooms = [],
}: {
  bedrooms?: OfficialBedroom[];
}) {
  const titleId = useId();
  const records = bedrooms.filter(
    record =>
      record?.roomName && (safeUrl(record.pageUrl) || safeUrl(record.imageUrl))
  );
  if (!records.length) return null;
  return (
    <section
      className="official-bedroom-photos"
      data-testid="official-bedroom-photos"
      aria-labelledby={titleId}
    >
      <h3 id={titleId}>Official bedroom photos</h3>
      <p className="official-bedroom-note">
        Opens in a new tab. Internet required.
      </p>
      <ul className="official-bedroom-list">
        {records.map((record, index) => (
          <li
            key={record.roomName + "-" + record.imageUrl + "-" + index}
            data-testid="official-bedroom-row"
          >
            <strong>{record.roomName}</strong>
            <div className="official-bedroom-links">
              {safeUrl(record.imageUrl) && (
                <a
                  href={record.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  data-testid="official-bedroom-image-link"
                  aria-label={
                    record.roomName +
                    ": open original official photo, full size, in a new tab"
                  }
                >
                  Open original photo · full size
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              {safeUrl(record.pageUrl) && (
                <a
                  href={record.pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="official-bedroom-page-link"
                  aria-label={
                    record.roomName + (record.galleryCaption ? ": official photo gallery, opens in a new tab" : ": official room page, opens in a new tab")
                  }
                >
                  {record.galleryCaption ? "Open official photo gallery" : "Official room page"}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
            {record.galleryCaption && <p className="official-bedroom-note">{record.galleryCaption}</p>}
            {record.roomPage && safeUrl(record.roomPage) && <a className="official-bedroom-room-fallback" href={record.roomPage} target="_blank" rel="noopener noreferrer">Official room details</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}
