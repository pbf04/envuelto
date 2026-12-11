"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function RegistroForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setError("Necesitamos que aceptes la política de privacidad para crear tu cuenta.");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=/bienvenida`,
        data: { consentimiento_privacidad: new Date().toISOString(), version_privacidad: "2026-12" },
      },
    });
    setLoading(false);
    if (error) {
      setError(
        error.message.toLowerCase().includes("already")
          ? "Ya existe una cuenta con ese correo. Prueba a entrar."
          : "No hemos podido crear la cuenta. Revisa los datos e inténtalo otra vez.",
      );
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="alert alert-ok" role="status">
        <strong>¡Casi está!</strong> Te hemos enviado un correo a <strong>{email}</strong>. Abre el enlace para confirmarlo y
        empezar a charlar con el librero. Si no lo ves, mira en spam.
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="email">Correo electrónico</label>
        <input id="email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          className="input"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="small muted" style={{ margin: "6px 0 0" }}>
          Mínimo 8 caracteres.
        </p>
      </div>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        <span>
          He leído y acepto la <Link href="/privacidad" target="_blank">política de privacidad</Link> y el tratamiento de mis datos para
          recibir mis citas por correo.
        </span>
      </label>
      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={loading || !consent}>
        {loading ? "Creando cuenta…" : "Crear cuenta"}
      </button>
    </form>
  );
}
