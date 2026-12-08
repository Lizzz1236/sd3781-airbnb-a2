import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUp, ArrowRight, MessageCircle } from "lucide-react";
import { detailLink, type CatalogStay } from "../lib/r6Catalog";
import { tripLabel, type Trip } from "../lib/r6Trip";
import { PropertyImage } from "./R6Listing";
export type ChatMessage = { text: string; time: number; id: string };
export const localChatStorageKey = (id: string) =>
  id === "stay2572"
    ? "sd3781.stay2572.local-messages.v1"
    : "sd3781.r6." + encodeURIComponent(id) + ".local-messages.v1";
function load(id: string): ChatMessage[] {
  try {
    const a = JSON.parse(localStorage.getItem(localChatStorageKey(id)) || "[]");
    return Array.isArray(a)
      ? a
          .filter(
            x =>
              x &&
              typeof x.text === "string" &&
              Number.isFinite(x.time) &&
              typeof x.id === "string"
          )
          .slice(-100)
      : [];
  } catch {
    return [];
  }
}
function draftLoad(id: string) {
  try {
    return localStorage.getItem(localChatStorageKey(id) + ".draft") || "";
  } catch {
    return "";
  }
}
function store(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
}
export function ChatPropertyContext({ s, trip }: { s: CatalogStay; trip: Trip }) {
  return (
    <aside className="chat-side">
      <span className="eyebrow">YOUR SELECTED STAY</span>
      <PropertyImage src={s.photo} alt={s.photoAlt} className="side-photo" />
      <h2>{s.name}</h2>
      <p>{s.city} · {s.country}</p>
      <p className="small">{tripLabel(trip)}</p>
      <a className="under" href={detailLink(s)}>View listing <ArrowRight size={15} /></a>
    </aside>
  );
}
export function ChatHeader({ s, hasContent, onClear }: {
  s: CatalogStay; hasContent: boolean; onClear: () => void;
}) {
  return (
    <header className="chat-head">
      <span className="operator-icon"><MessageCircle /></span>
      <div>
        <span className="eyebrow">LOCAL CHAT</span>
        <h1 id="chat-name">{s.operator || s.name}</h1>
        <small>{s.name}</small>
      </div>
      {hasContent ? <button className="quiet clear-chat" onClick={onClear}>Clear chat</button> : null}
    </header>
  );
}
export function ChatTripContext({ trip }: { trip: Trip }) {
  return <div className="chat-context">{tripLabel(trip)} <a href="#home">Edit trip</a></div>;
}
export function ChatConversationInfo({ s }: { s: CatalogStay }) {
  return (
    <div className="chat-info">
      <strong>About this conversation</strong>
      <p>{s.hostNote?.replace("Use the Airbnb listing's Message host link for guest enquiries. ", "") ||
        "Property-specific host information is awaiting source verification."}</p>
    </div>
  );
}
export function ChatMessageBubble({ message }: { message: ChatMessage }) {
  return (
    <div className="bubble-line mine">
      <div>
        <div className="bubble msg" dir="auto">{message.text}</div>
        <div className="stamp">
          You · saved on this device ·{" "}
          {new Date(message.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}
export function ChatLog({ s, messages, logRef }: {
  s: CatalogStay; messages: ChatMessage[]; logRef?: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={logRef} className="chat-log" role="log" aria-live="polite" aria-label="Conversation messages">
      <ChatConversationInfo s={s} />
      {messages.map(message => <ChatMessageBubble key={message.id} message={message} />)}
    </div>
  );
}
export function ChatComposer({ s, draft, onChange, onSend, warning = "", inputRef }: {
  s: CatalogStay; draft: string; onChange: (value: string) => void; onSend: () => void;
  warning?: string; inputRef?: RefObject<HTMLTextAreaElement | null>;
}) {
  const composing = useRef(false);
  return (
    <form className="composer" onSubmit={e => { e.preventDefault(); onSend(); }}>
      <label htmlFor="host-message" className="sr">Your message</label>
      <div className="input-wrap">
        <textarea id="host-message" ref={inputRef} rows={2} maxLength={2000} value={draft}
          placeholder={"Practice a message to " + (s.operator || s.name) + "…"}
          onChange={e => onChange(e.target.value)}
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={() => { composing.current = false; }}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey && !composing.current &&
              !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) {
              e.preventDefault(); onSend();
            }
          }} />
        <button type="submit" className="send" aria-label="Save message locally" disabled={!draft.trim()}>
          <ArrowUp size={18} /><span>Send locally</span>
        </button>
      </div>
      <p className="chat-note">Saved on this device only.</p>
      {warning && <p role="status">{warning}</p>}
    </form>
  );
}
export function ClearChatDialog({ s, dialogRef, onKeep, onClear }: {
  s: CatalogStay; dialogRef: RefObject<HTMLDialogElement | null>; onKeep: () => void; onClear: () => void;
}) {
  return (
    <dialog ref={dialogRef} className="confirm-dialog">
      <h2>Clear this property's local chat?</h2>
      <p>Only the messages and draft for {s.name} will be removed.</p>
      <div className="action-row">
        <button className="outline" onClick={onKeep}>Keep messages</button>
        <button className="primary" onClick={onClear}>Clear messages</button>
      </div>
    </dialog>
  );
}
export function PropertyChat({ s, trip, storageId = s.id }: {
  s: CatalogStay; trip: Trip; storageId?: string;
}) {
  const [messages, setMessages] = useState(() => load(storageId)),
    [draft, setDraft] = useState(() => draftLoad(storageId)),
    [warning, setWarning] = useState("");
  const log = useRef<HTMLDivElement>(null),
    input = useRef<HTMLTextAreaElement>(null),
    reset = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  const change = (v: string) => {
    setDraft(v);
    if (!store(localChatStorageKey(storageId) + ".draft", v))
      setWarning("Browser storage is unavailable. This chat lasts only while this page is open.");
  };
  function send() {
    const text = draft.trim();
    if (!text) return;
    const next = [...messages, { text, time: Date.now(), id: Date.now() + "-" + Math.random() }].slice(-100);
    setMessages(next);
    if (!store(localChatStorageKey(storageId), JSON.stringify(next)))
      setWarning("Browser storage is unavailable. This chat lasts only while this page is open.");
    change("");
    input.current?.focus();
  }
  return (
    <div className="chat-layout">
      <ChatPropertyContext s={s} trip={trip} />
      <section className="chat-card" aria-labelledby="chat-name">
        <ChatHeader s={s} hasContent={messages.length > 0 || !!draft} onClear={() => reset.current?.showModal()} />
        <ChatTripContext trip={trip} />
        <ChatLog s={s} messages={messages} logRef={log} />
        <ChatComposer s={s} draft={draft} onChange={change} onSend={send} warning={warning} inputRef={input} />
      </section>
      <ClearChatDialog s={s} dialogRef={reset} onKeep={() => reset.current?.close()} onClear={() => {
        setMessages([]);
        try {
          localStorage.removeItem(localChatStorageKey(storageId));
          localStorage.removeItem(localChatStorageKey(storageId) + ".draft");
        } catch {}
        setDraft("");
        reset.current?.close();
        input.current?.focus();
      }} />
    </div>
  );
}
