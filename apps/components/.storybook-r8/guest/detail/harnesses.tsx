import { useEffect, useRef, useState } from "react";
import { ListingPhotoHero, ListingTabs, PhotoDialog, RoomCard, RoomPhotoTiles, MoreRoomPhotos, RoomPhotosDialog } from "@guest/components/R6Listing";
import { ClearChatDialog, ChatHeader, ChatComposer, ChatMessageBubble } from "@guest/components/R6Chat";
import { RoomPhotosEditor, RoomPhotoPermission } from "@guest/components/RoomPhotosEditor";
import { SpaceReferenceDialog, SpaceReferenceGallery } from "@guest/components/R6RoomReferences";
import type { CatalogStay, GalleryPhoto, SpaceReference } from "@guest/lib/r6Catalog";
import { apartment, bedroomPhoto, bedroomRoom, IsolatedUploads, savedMessages } from "./fixtures";

export function HeroWithTour({ s = apartment, photos = s.gallery }: { s?: CatalogStay; photos?: GalleryPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null);
  return <><ListingPhotoHero s={s} photos={photos} onEnlarge={setIndex} />{index !== null && <PhotoDialog s={s} photos={photos} index={index} close={() => setIndex(null)} />}</>;
}
export function TabsWithSelection({ s = apartment, initialTab = "overview" }: { s?: CatalogStay; initialTab?: string }) {
  const [tab, setTab] = useState(initialTab);
  return <div className="detail-main" onClick={event => {
    const link = (event.target as HTMLElement).closest("a");
    if (link) { event.preventDefault(); setTab(link.hash.split("/").pop() || "overview"); }
  }}><ListingTabs s={s} tab={tab} /></div>;
}
export function RoomWithTour() {
  const [index, setIndex] = useState<number | null>(null);
  const galleryIndex = apartment.gallery.indexOf(bedroomPhoto);
  return <div className="detail-main"><div className="room-descriptions stay-room-layout">
    <RoomCard s={apartment} room={bedroomRoom} photo={bedroomPhoto} galleryIndex={galleryIndex} onEnlarge={setIndex} />
  </div>{index !== null && <PhotoDialog s={apartment} photos={apartment.gallery} index={index} close={() => setIndex(null)} />}</div>;
}
export function TilesWithTour({ s = apartment, photos = s.gallery }: { s?: CatalogStay; photos?: GalleryPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null);
  return <><RoomPhotoTiles s={s} photos={photos} onEnlarge={setIndex} />{index !== null && <PhotoDialog s={s} photos={photos} index={index} close={() => setIndex(null)} />}</>;
}
export function OpenPhotoTour({ s = apartment, index = 0 }: { s?: CatalogStay; index?: number }) {
  const [open, setOpen] = useState(true);
  return open ? <PhotoDialog s={s} photos={s.gallery} index={index} close={() => setOpen(false)} /> : <HeroWithTour s={s} />;
}
export function OpenReferenceViewer({ spaceName, reference }: { spaceName: string; reference: SpaceReference }) {
  const [open, setOpen] = useState(true);
  return open ? <SpaceReferenceDialog spaceName={spaceName} reference={reference} close={() => setOpen(false)} /> : <SpaceReferenceGallery spaceName={spaceName} references={[reference]} />;
}
export function UploadDialog({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (initiallyOpen && !dialog.current?.open) dialog.current?.showModal(); }, [initiallyOpen]);
  return <IsolatedUploads>{storageId => <>
    <MoreRoomPhotos s={apartment} galleryUrl={apartment.officialGalleryUrl || apartment.officialUrl} onAdd={() => dialog.current?.showModal()} />
    <RoomPhotosDialog s={apartment} storageId={storageId} dialogRef={dialog} />
  </>}</IsolatedUploads>;
}
export function EditorWithStorage({ s = apartment, seed = false }: { s?: CatalogStay; seed?: boolean }) {
  const [open, setOpen] = useState(true);
  return <IsolatedUploads seed={seed}>{storageId => open
    ? <RoomPhotosEditor stayId={s.id} stayName={s.name} storageId={storageId} close={() => setOpen(false)} />
    : <MoreRoomPhotos s={s} galleryUrl={s.officialGalleryUrl || s.officialUrl} onAdd={() => setOpen(true)} />
  }</IsolatedUploads>;
}
export function PermissionToggle({ initialConsent = false }: { initialConsent?: boolean }) {
  const [consent, setConsent] = useState(initialConsent);
  return <div className="editor"><RoomPhotoPermission stayName={apartment.name} consent={consent} onChange={setConsent} /></div>;
}
export function ComposerWithState({ initialDraft = "", warning = "" }: { initialDraft?: string; warning?: string }) {
  const [draft, setDraft] = useState(initialDraft);
  const [sent, setSent] = useState<string[]>([]);
  return <section className="chat-card">
    {sent.map((text, index) => <ChatMessageBubble key={index} message={{ ...savedMessages[0]!, id: String(index), text }} />)}
    <ChatComposer s={apartment} draft={draft} onChange={setDraft} warning={warning} onSend={() => {
      if (draft.trim()) { setSent(current => [...current, draft.trim()]); setDraft(""); }
    }} />
  </section>;
}
export function ClearConfirmation({ initiallyOpen = true }: { initiallyOpen?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [hasContent, setHasContent] = useState(true);
  useEffect(() => { if (initiallyOpen && !dialog.current?.open) dialog.current?.showModal(); }, [initiallyOpen]);
  return <><ChatHeader s={apartment} hasContent={hasContent} onClear={() => dialog.current?.showModal()} />
    <ClearChatDialog s={apartment} dialogRef={dialog} onKeep={() => dialog.current?.close()} onClear={() => { setHasContent(false); dialog.current?.close(); }} />
  </>;
}
