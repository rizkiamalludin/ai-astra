"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowUp, Atom, ChevronDown, Command, Menu, MessageSquare, Plus, Settings2, Sparkles, X } from "lucide-react";

type Message = { id: string; role: "user" | "assistant"; content: string };\ntype Conversation = { id: string; title: string; updated_at: string };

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
  const [conversationId, setConversationId] = useState<string | null>(null);\n  const [conversations, setConversations] = useState<Conversation[]>([]);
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

  const loadConversations = useCallback(async () => {
    try {
      const response = await fetch("/api/conversations", { cache: "no-store" });
      if (!response.ok) {
        setConversations([]);
        return;
      }
      const data = await response.json();
      setConversations(Array.isArray(data.conversations) ? data.conversations : []);
    } catch {
      setConversations([]);
    }
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  async function openConversation(id: string) {
    setError("");
    try {
      const response = await fetch(`/api/conversations/${id}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Percakapan gagal dimuat.");

      setConversationId(id);
      setMessages(
        (data.messages as Array<{ id: string; role: "user" | "assistant"; content: string }>).map(
          (message) => ({
            id: message.id,
            role: message.role,
            content: message.content,
          }),
        ),
      );
      setSidebarOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Percakapan gagal dimuat.");
    }
  }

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
        body: JSON.stringify({\n          messages: next.map(({ role, content }) => ({ role, content })),\n          conversationId,\n        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Terjadi kesalahan.");
      if (typeof data.conversationId === "string") {\n        setConversationId(data.conversationId);\n      }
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
    setConversationId(null);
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
        <div className="side-label history-heading">RIWAYAT PERCAKAPAN</div>\n        <div className="history-list">\n          {conversations.length === 0 ? (\n            <p className="history-empty">Belum ada percakapan tersimpan.</p>\n          ) : conversations.map((conversation) => (\n            <button\n              className={`history-item ${conversationId === conversation.id ? "selected" : ""}`}\n              key={conversation.id}\n              onClick={() => void openConversation(conversation.id)}\n              title={conversation.title}\n            >\n              {conversation.title}\n            </button>\n          ))}\n        </div>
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