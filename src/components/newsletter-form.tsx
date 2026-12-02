"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowUpRight } from "lucide-react";
import { subscribe } from "@/app/actions";
import { POLICY_PATH } from "@/lib/legal";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, null);

  if (state?.ok) {
    return (
      <p role="status" className="rounded-2xl bg-cyan/10 px-5 py-4 text-sm text-cyan">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <div className="flex items-center gap-2 rounded-full border border-line bg-ink p-1.5 pl-5 focus-within:border-violet">
        <label htmlFor="newsletter-email" className="sr-only">
          Tu correo
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Tu correo"
          className="h-11 min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-yellow text-ink transition hover:rotate-45 disabled:opacity-50"
          aria-label="Suscribirme"
        >
          <ArrowUpRight className="size-4" />
        </button>
      </div>
      <label className="flex cursor-pointer items-start gap-3 px-1 text-xs leading-relaxed text-muted">
        <input type="checkbox" name="consent" required className="mt-0.5 size-4 shrink-0 accent-violet" />
        <span>
          Acepto recibir noticias de PLAZA por correo y autorizo el tratamiento de mi correo según la{" "}
          <Link href={POLICY_PATH} className="text-cream underline underline-offset-2 hover:text-yellow">
            Política de Tratamiento de Datos
          </Link>
          . Puedo darme de baja cuando quiera.
        </span>
      </label>
      <p role="status" className="sr-only">
        {pending ? "Enviando tu suscripción…" : ""}
      </p>
      {state && !state.ok && (
        <p role="alert" className="px-1 text-xs text-pink">
          {state.message}
        </p>
      )}
    </form>
  );
}
