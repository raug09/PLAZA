"use client";

import { useActionState } from "react";
import { ArrowUpRight } from "lucide-react";
import { subscribe } from "@/app/actions";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, null);
  return (
    <form action={action} className="space-y-2">
      <div className="flex items-center gap-2 rounded-full border border-line bg-ink p-1.5 pl-5 focus-within:border-violet">
        <label htmlFor="newsletter-email" className="sr-only">
          Tu correo
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="TU CORREO"
          className="min-w-0 flex-1 bg-transparent text-xs tracking-[0.15em] placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-yellow text-ink transition hover:rotate-45 disabled:opacity-50"
          aria-label="Suscribirme"
        >
          <ArrowUpRight className="size-4" />
        </button>
      </div>
      {state && (
        <p role="status" className={`pl-5 text-xs ${state.ok ? "text-cyan" : "text-pink"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
