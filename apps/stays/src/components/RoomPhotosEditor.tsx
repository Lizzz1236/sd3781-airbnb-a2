import { useEffect, useState } from "react";
import type { Photo } from "../lib/photo";
const STORE = "roomphotos";
const database = (id: string) =>
  id === "stay2572"
    ? "sd3781-stay2572-owner-photos-v1"
    : "sd3781-r6-photos-" + encodeURIComponent(id);
const eventName = (id: string) => "sd-roomphotos-changed-" + id;
type Row = {
  key: string;
  title: string;
  group: string;
  alt: string;
  blob: Blob;
};
export type UploadedPhoto = Photo & { src: string };
function withDb<T>(
  id: string,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return new Promise((resolve, reject) => {
    const rq = indexedDB.open(database(id), 1);
    rq.onupgradeneeded = () => {
      rq.result.createObjectStore(STORE, { keyPath: "key" });
    };
    rq.onerror = () => reject(rq.error);
    rq.onsuccess = () => {
      const db = rq.result,
        tx = db.transaction(STORE, mode),
        op = run(tx.objectStore(STORE));
      tx.oncomplete = () => {
        db.close();
        resolve(op.result);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export function useRoomUploads(stayId = "stay2572") {
  const [list, set] = useState<UploadedPhoto[]>([]);
  useEffect(() => {
    let active = true,
      links: string[] = [],
      version = 0;
    set([]);
    async function load() {
      const v = ++version;
      try {
        const rows = await withDb<Row[]>(stayId, "readonly", s => s.getAll());
        if (!active || v !== version) return;
        const old = links;
        links = [];
        set(
          rows.map(({ blob, ...x }) => {
            const src = URL.createObjectURL(blob);
            links.push(src);
            return { ...x, src };
          })
        );
        old.forEach(u => URL.revokeObjectURL(u));
      } catch {}
    }
    load();
    window.addEventListener(eventName(stayId), load);
    return () => {
      active = false;
      window.removeEventListener(eventName(stayId), load);
      links.forEach(u => URL.revokeObjectURL(u));
    };
  }, [stayId]);
  return list;
}
const sections = [
  "Living area",
  "Kitchen",
  "Bathroom",
  "Toilet",
  "Bedroom 1",
  "Bedroom 2",
  "Dining area",
  "Exterior",
  "Other space",
];
export function RoomPhotosEditor({
  close,
  stayId = "stay2572",
  stayName = "STAY 2572",
  storageId = stayId,
}: {
  close: () => void;
  stayId?: string;
  stayName?: string;
  storageId?: string;
}) {
  const [room, setRoom] = useState("Bedroom 1"),
    [file, setFile] = useState<File | null>(null),
    [consent, setConsent] = useState(false),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false),
    [epoch, setEpoch] = useState(0);
  const availableSections = sections.filter(
    section => stayId === "stay2572" || section !== "Kitchen"
  );
  const uploads = useRoomUploads(storageId);
  useEffect(() => {
    if (stayId !== "stay2572")
      setRoom(current => (current === "Kitchen" ? "Bedroom 1" : current));
  }, [stayId]);
  async function save() {
    if (!consent || !file || !availableSections.includes(room)) return;
    setBusy(true);
    setMsg("");
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 8 * 1024 * 1024
      )
        throw Error("Choose a JPG, PNG or WebP file of 8 MB or less.");
      if (uploads.length >= 24)
        throw Error("Limit: 24 photos per property on this device.");
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw Error("The photo could not be opened.");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(
          b => (b ? res(b) : rej(Error("Could not read this image."))),
          "image/jpeg",
          0.83
        )
      );
      const key =
        "upload-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      await withDb(storageId, "readwrite", s =>
        s.put({
          key,
          title: room,
          group: "Added locally",
          alt: room + " at " + stayName + ", supplied for this project.",
          blob,
        })
      );
      window.dispatchEvent(new Event(eventName(storageId)));
      setMsg(room + " added to " + stayName + " on this device.");
      setFile(null);
      setEpoch(e => e + 1);
      setConsent(false);
    } catch (e) {
      setMsg(
        e instanceof Error
          ? e.message
          : "Storage is unavailable. Try a normal browser window."
      );
    } finally {
      setBusy(false);
    }
  }
  async function remove(key: string) {
    try {
      await withDb(storageId, "readwrite", s => s.delete(key));
      window.dispatchEvent(new Event(eventName(storageId)));
      setMsg("Photo removed from this device.");
    } catch {
      setMsg("Could not remove this photo.");
    }
  }
  return (
    <div className="editor">
      <h2>Add room photos</h2>
      <p>
        For <strong>{stayName}</strong> only. Saved in this browser, not on a
        server or in preview exports. Avoid people, IDs and personal documents.
      </p>
      <label>
        Room or space
        <select
          data-testid="room-photo-space-select"
          value={room}
          onChange={e => setRoom(e.target.value)}
        >
          {availableSections.map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label>
        Image (JPG, PNG or WebP · up to 8 MB)
        <input
          key={epoch}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={e => {
            setFile(e.target.files?.[0] || null);
            setMsg("");
          }}
        />
      </label>
      <RoomPhotoPermission stayName={stayName} consent={consent} onChange={setConsent} />
      <div className="action-row">
        <button
          className="primary"
          disabled={!file || !consent || busy}
          onClick={save}
        >
          {busy ? "Adding…" : "Add photo"}
        </button>
        <button className="outline" onClick={close}>
          Done
        </button>
      </div>
      {msg && <p role="status">{msg}</p>}
      {uploads.length > 0 && (
        <>
          <h3>On this device · {stayName}</h3>
          {uploads.map(x => (
            <div className="upload-row" key={x.key}>
              <img src={x.src} alt={x.alt} />
              <span>{x.title}</span>
              <button className="quiet" onClick={() => remove(x.key)}>
                Remove
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export function RoomPhotoPermission({ stayName, consent, onChange }: { stayName: string; consent: boolean; onChange: (value: boolean) => void }) {
  return (
      <label className="check-access">
        <input
          type="checkbox"
          checked={consent}
          onChange={e => onChange(e.target.checked)}
        />
        This photo shows {stayName}, has no personal documents, and I have
        permission to use it.
      </label>
  );
}
