import { useEffect, useId, useState, type ReactNode } from "react";
import { catalog, type CatalogStay, type GalleryPhoto, type SpaceReference } from "@guest/lib/r6Catalog";
import { addDay, DEFAULT_TRIP, today, type Trip } from "@guest/lib/r6Trip";
import { localChatStorageKey, type ChatMessage } from "@guest/components/R6Chat";

// Real current guest catalog. Only image paths are made root-relative for Storybook.
const localImage = (src: string) => src.startsWith("./media/") ? src.slice(1) : src;
export function fixtureStay(id: string): CatalogStay {
  const source = catalog.find(stay => stay.id === id);
  if (!source) throw new Error("Missing guest catalog fixture: " + id);
  return {
    ...source,
    photo: localImage(source.photo),
    gallery: source.gallery.map(photo => ({ ...photo, src: localImage(photo.src) })),
    spaceRefs: source.spaceRefs?.map(reference => ({ ...reference, src: localImage(reference.src) })),
  };
}
export const apartment = fixtureStay("stay2572");
export const hanok = fixtureStay("ragung");
export const hotel = fixtureStay("lotte-seoul");
export const nest = fixtureStay("nest-incheon");
export const walkerhill = fixtureStay("walkerhill");
export const twoPhotoStay = fixtureStay("josun-busan");
export const validTrip: Trip = { ...DEFAULT_TRIP, checkin: addDay(today()), checkout: addDay(addDay(addDay(today()))), children: 1 };
export const noDatesTrip: Trip = { ...DEFAULT_TRIP };
export const oneNightTrip: Trip = { ...validTrip, checkout: addDay(validTrip.checkin), children: 0 };
export const bedroomPhoto: GalleryPhoto = apartment.gallery.find(photo => photo.label === "Bedroom — front view")!;
export const bedroomRoom = apartment.rooms.find(room => room.name === "Bedroom 1")!;
export const kitchenReferences: SpaceReference[] = apartment.spaceRefs!.filter(reference => reference.room === "Full kitchen");
export const bathroomReference: SpaceReference = hotel.spaceRefs![0]!;
export const hanokReferences: SpaceReference[] = hanok.spaceRefs!;
export const savedMessages: ChatMessage[] = [
  { id: "fixture-1", text: "Hello, could we check in after 8 pm?", time: Date.UTC(2026, 11, 9, 10, 30) },
  { id: "fixture-2", text: "We are travelling with one child.\nThank you for your help.", time: Date.UTC(2026, 11, 9, 10, 32) },
];
const emptyMessages: ChatMessage[] = [];
export const draftMessage = "Hello, is luggage storage available before check-in?";

/** Every mounted composition gets its own key; never touches the real guest's chat. */
export function IsolatedChat({ messages = emptyMessages, draft = "", children }: {
  messages?: ChatMessage[]; draft?: string; children: (storageId: string) => ReactNode;
}) {
  const reactId = useId();
  const [storageId] = useState(() => "storybook-guest-detail-chat-" + reactId + "-" + crypto.randomUUID());
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const key = localChatStorageKey(storageId);
    localStorage.setItem(key, JSON.stringify(messages));
    localStorage.setItem(key + ".draft", draft);
    setReady(true);
    return () => { localStorage.removeItem(key); localStorage.removeItem(key + ".draft"); };
  }, [storageId, messages, draft]);
  return ready ? children(storageId) : null;
}

/** Upload storage is per mount and removed on exit. IDs do not alter catalog behavior. */
export function IsolatedUploads({ seed = false, children }: {
  seed?: boolean; children: (storageId: string) => ReactNode;
}) {
  const [storageId] = useState(() => "storybook-guest-detail-upload-" + crypto.randomUUID());
  const [ready, setReady] = useState(!seed);
  useEffect(() => {
    let active = true;
    let db: IDBDatabase | undefined;
    const database = "sd3781-r6-photos-" + encodeURIComponent(storageId);
    if (seed) {
      void (async () => {
        const blob = await fetch(bedroomPhoto.src).then(response => response.blob());
        if (!active) return;
        const request = indexedDB.open(database, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("roomphotos", { keyPath: "key" });
        request.onsuccess = () => {
          db = request.result;
          if (!active) { db.close(); indexedDB.deleteDatabase(database); return; }
          const transaction = db.transaction("roomphotos", "readwrite");
          transaction.objectStore("roomphotos").put({ key: "fixture-bedroom", title: "Bedroom 1", group: "Added locally", alt: bedroomPhoto.alt, blob });
          transaction.oncomplete = () => { db?.close(); if (active) setReady(true); };
        };
      })();
    }
    return () => { active = false; db?.close(); indexedDB.deleteDatabase(database); };
  }, [storageId, seed]);
  return ready ? children(storageId) : null;
}
