"use client";

import Link from "next/link";
import { useActionState } from "react";
import { sendContact } from "@/app/actions";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, null);
  if (state?.ok) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-line bg-ink-2 p-10 text-center">
        <p className="font-display text-5xl text-cyan">¡Recibido!</p>
        <p className="mt-3 text-sm text-muted">{state.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="label">Nombre</label>
          <input id="c-name" name="name" required className="field" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="c-contact" className="label">Celular o correo</label>
          <input id="c-contact" name="contact" required className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="c-message" className="label">Mensaje</label>
        <textarea id="c-message" name="message" required rows={6} className="field resize-none" />
      </div>
      {state && !state.ok && (
        <p role="alert" className="text-sm text-pink">{state.message}</p>
      )}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Enviando…" : "Enviar mensaje"}
      </button>
      <p className="text-xs text-muted">
        Usamos tus datos solo para responderte, según nuestra{" "}
        <Link href="/politica-de-datos" className="text-cream underline underline-offset-2 hover:text-yellow">
          Política de datos
        </Link>
        .
      </p>
    </form>
  );
}
