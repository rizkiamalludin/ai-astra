"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowUp, Atom, ChevronDown, Command, Menu, MessageSquare, Plus, Search, Settings2, Sparkles, X } from "lucide-react";

type Message = { id: string; role: "user" | "assistant"; content: string };

function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
const starters = [
  { icon: "✳", title: "Jelaskan konsep sulit", detail: "Uraikan topik rumit dengan sederhana." },
  { icon: "⌘", title: "Bantu sebuah proyek", detail: "Ubah ide menjadi langkah yang nyata." },
  { icon: "↗", title: "Analisis dan riset", detail: "Petakan masalah dan temukan peluang." },
  { icon: "▤", title: "Tulis lebih terstruktur", detail: "Susun gagasan menjadi tulisan yang jelas." },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState<boolean | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const element = bottomRef.current;
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, busy]);

  async function send(text = input) {
    const value = text.trim();
    if (!value || busy) return;
    const next: Message[] = [...messages, { id: crypto.randomUUID(), role: "user", content: value }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Terjadi kesalahan.");
      setDemo(Boolean(data.demo));
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Permintaan gagal. Coba lagi.");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send();
  }

  function reset() {
    setMessages([]);
    setError("");
    setDemo(null);
    setSidebarOpen(false);
    inputRef.current?.focus();
  }

  return (
    <main className="shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="side-top">
          <a className="brand" href="#" onClick={(e) => { e.preventDefault(); reset(); }}>
            <span className="brand-mark"><Sparkles size={19} strokeWidth={1.8} /></span><span>ORION</span>
          </a>
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Tutup menu"><X size={18} /></button>
        </div>
        <button className="new-chat" onClick={reset}><Plus size={17} /> Percakapan baru <span>⌘ K</span></button>
        <div className="side-label">RUANG KERJA</div>
        <button className="nav-item active"><MessageSquare size={16} /> Chat <span className="nav-dot" /></button>
        <button className="nav-item" onClick={() => setError("Fitur pencarian percakapan akan tersedia setelah penyimpanan riwayat diaktifkan.")}><Search size={16} /> Cari percakapan</button>
        <div className="side-bottom">
          <div className="profile">
            <div className="avatar">A</div><div className="profile-copy"><strong>ORION Workspace</strong><small>Personal space</small></div><Settings2 size={16} className="profile-settings" />
          </div>
          <div className="side-version">ORION PREVIEW <span>v0.1</span></div>
        </div>
      </aside>
      {sidebarOpen && <button className="scrim" aria-label="Tutup menu" onClick={() => setSidebarOpen(false)} />}
      <section className="main-panel">
        <header className="topbar">
          <div className="top-left"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Buka menu"><Menu size={19} /></button><span className="workspace-label">Workspace</span><span className="crumb">/</span><span className="current-page">New chat</span><ChevronDown size={14} className="muted-icon" /></div>
          <div className="top-right"><span className="status-indicator" /> <span>ORION AI</span><button className="top-avatar" aria-label="Profil">A</button></div>
        </header>
        <div className={`conversation ${messages.length ? "has-messages" : ""}`}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="eyebrow"><span className="eyebrow-line" /> INTELLIGENCE, IN MOTION <span className="eyebrow-line" /></div>
              <div className="hero-symbol"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><Atom size={35} strokeWidth={1.1} /></div>
              <h1>Ide besar dimulai<br /><span>dari satu pertanyaan.</span></h1>
              <p className="welcome-copy">Ruang berpikir untuk mengeksplorasi ide, memahami hal baru,<br className="desktop-break" /> dan mengubah rasa ingin tahu menjadi sesuatu yang nyata.</p>
              <div className="starter-grid">{starters.map((item) => <button className="starter-card" key={item.title} onClick={() => { setInput(item.title + ": "); inputRef.current?.focus(); }}><span className="starter-icon">{item.icon}</span><span className="starter-text"><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowUp size={15} className="starter-arrow" /></button>)}</div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message) => <article className={`message message-${message.role}`} key={message.id}><div className={`message-avatar ${message.role}`}>{message.role === "assistant" ? <Sparkles size={16} /> : "K"}</div><div className="message-body"><div className="message-author">{message.role === "assistant" ? "ORION" : "You"} <span>{message.role === "assistant" ? "AI ASSISTANT" : "MESSAGE"}</span></div><p>{message.content}</p></div></article>)}
              {busy && <article className="message message-assistant"><div className="message-avatar assistant"><Sparkles size={16} /></div><div className="message-body"><div className="message-author">ORION <span>THINKING</span></div><div className="typing"><i /><i /><i /></div></div></article>}
              <div ref={bottomRef} />
            </div>
          )}
        </div>
        <div className="composer-wrap">
          {error && <div className="error-message">{error}</div>}
          {demo && <div className="demo-note">Mode demo · Hubungkan Core Engine untuk mengaktifkan ORION AI.</div>}
          <form className="composer" onSubmit={submit}>
            <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} placeholder="Tanyakan apa saja kepada ORION..." rows={1} maxLength={12000} aria-label="Tulis pesan" />
            <div className="composer-bottom"><span className="composer-hint"><Command size={12} /> Enter untuk kirim <span className="hint-divider">·</span> Shift + Enter untuk baris baru</span><button className="send-button" type="submit" disabled={!input.trim() || busy} aria-label="Kirim pesan">{busy ? <span className="button-loader" /> : <ArrowUp size={18} />}</button></div>
          </form>
          <p className="disclaimer">ORION AI dapat membuat kesalahan. Periksa kembali informasi penting.</p>
        </div>
      </section>
    </main>
  );
}