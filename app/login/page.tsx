"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/database/supabase/browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (authError) throw authError;
      setNotice("Tautan masuk telah dikirim jika alamat email dapat menerima pesan.");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Permintaan masuk gagal. Periksa konfigurasi Supabase.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <Link href="/" className="login-brand">ORION AI</Link>
        <h1>Masuk ke ORION</h1>
        <p>Gunakan email untuk menerima tautan masuk yang aman.</p>
        <form onSubmit={submit}>
          <label htmlFor="email">Alamat email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
          />
          <button type="submit" disabled={busy || !email.trim()}>
            {busy ? "Mengirim..." : "Kirim tautan masuk"}
          </button>
        </form>
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert">{error}</p>}
        <Link href="/">Kembali ke beranda</Link>
      </section>
    </main>
  );
}
