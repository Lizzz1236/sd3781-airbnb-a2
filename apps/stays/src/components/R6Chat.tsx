import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowRight, MessageCircle } from "lucide-react";
import { detailLink, type CatalogStay } from "../lib/r6Catalog";
import { tripLabel, type Trip } from "../lib/r6Trip";
import { PropertyImage } from "./R6Listing";
type Msg = { text: string; time: number; id: string };
const key = (id: string) =>
  id === "stay2572"
    ? "sd3781.stay2572.local-messages.v1"
    : "sd3781.r6." + encodeURIComponent(id) + ".local-messages.v1";
function load(id: string): Msg[] {
  try {
    const a = JSON.parse(localStorage.getItem(key(id)) || "[]");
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
    return localStorage.getItem(key(id) + ".draft") || "";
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
export function PropertyChat({ s, trip }: { s: CatalogStay; trip: Trip }) {
  const [messages, setMessages] = useState(() => load(s.id)),
    [draft, setDraft] = useState(() => draftLoad(s.id)),
    [warning, setWarning] = useState("");
  const log = useRef<HTMLDivElement>(null),
    input = useRef<HTMLTextAreaElement>(null),
    reset = useRef<HTMLDialogElement>(null),
    composing = useRef(false);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  const change = (v: string) => {
    setDraft(v);
    if (!store(key(s.id) + ".draft", v))
      setWarning(
        "Browser storage is unavailable. This chat lasts only while this page is open."
      );
  };
  function send() {
    const text = draft.trim();
    if (!text) return;
    const next = [
      ...messages,
      { text, time: Date.now(), id: Date.now() + "-" + Math.random() },
    ].slice(-100);
    setMessages(next);
    if (!store(key(s.id), JSON.stringify(next)))
      setWarning(
        "Browser storage is unavailable. This chat lasts only while this page is open."
      );
    change("");
    input.current?.focus();
  }
  return (
    <div className="chat-layout">
      <aside className="chat-side">
        <span className="eyebrow">YOUR SELECTED STAY</span>
        <PropertyImage src={s.photo} alt={s.photoAlt} className="side-photo" />
        <h2>{s.name}</h2>
        <p>
          {s.city} · {s.country}
        </p>
        <p className="small">{tripLabel(trip)}</p>
        <a className="under" href={detailLink(s)}>
          View listing <ArrowRight size={15} />
        </a>
      </aside>
      <section className="chat-card" aria-labelledby="chat-name">
        <header className="chat-head">
          <span className="operator-icon">
            <MessageCircle />
          </span>
          <div>
            <span className="eyebrow">LOCAL CHAT</span>
            <h1 id="chat-name">{s.operator || s.name}</h1>
            <small>{s.name}</small>
          </div>
          {messages.length > 0 || draft ? (
            <button
              className="quiet clear-chat"
              onClick={() => reset.current?.showModal()}
            >
              Clear chat
            </button>
          ) : null}
        </header>
        <div className="chat-context">
          {tripLabel(trip)} <a href="#home">Edit trip</a>
        </div>
        <div
          ref={log}
          className="chat-log"
          role="log"
          aria-live="polite"
          aria-label="Conversation messages"
        >
          <div className="chat-info">
            <strong>About this conversation</strong>
            <p>
              {s.hostNote?.replace("Use the Airbnb listing's Message host link for guest enquiries. ", "") ||
                "Property-specific host information is awaiting source verification."}
            </p>
          </div>
          {messages.map(m => (
            <div key={m.id} className="bubble-line mine">
              <div>
                <div className="bubble msg" dir="auto">
                  {m.text}
                </div>
                <div className="stamp">
                  You · saved on this device ·{" "}
                  {new Date(m.time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
        <form
          className="composer"
          onSubmit={e => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor="host-message" className="sr">
            Your message
          </label>
          <div className="input-wrap">
            <textarea
              id="host-message"
              ref={input}
              rows={2}
              maxLength={2000}
              value={draft}
              placeholder={
                "Practice a message to " + (s.operator || s.name) + "…"
              }
              onChange={e => change(e.target.value)}
              onCompositionStart={() => {
                composing.current = true;
              }}
              onCompositionEnd={() => {
                composing.current = false;
              }}
              onKeyDown={e => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !composing.current &&
                  !e.nativeEvent.isComposing &&
                  e.nativeEvent.keyCode !== 229
                ) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <button
              type="submit"
              className="send"
              aria-label="Save message locally"
              disabled={!draft.trim()}
            >
              <ArrowUp size={18} />
              <span>Send locally</span>
            </button>
          </div>
          <p className="chat-note">
            Saved on this device only.
          </p>
          {warning && <p role="status">{warning}</p>}
        </form>
      </section>
      <dialog ref={reset} className="confirm-dialog">
        <h2>Clear this property's local chat?</h2>
        <p>Only the messages and draft for {s.name} will be removed.</p>
        <div className="action-row">
          <button className="outline" onClick={() => reset.current?.close()}>
            Keep messages
          </button>
          <button
            className="primary"
            onClick={() => {
              setMessages([]);
              try {
                localStorage.removeItem(key(s.id));
                localStorage.removeItem(key(s.id) + ".draft");
              } catch {}
              setDraft("");
              reset.current?.close();
              input.current?.focus();
            }}
          >
            Clear messages
          </button>
        </div>
      </dialog>
    </div>
  );
}
