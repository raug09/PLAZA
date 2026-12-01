"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/app/actions";

/**
 * Botón que ejecuta la acción del enlace (confirmar o dar de baja). Se pide un
 * clic en lugar de actuar al abrir la página, porque los filtros de correo
 * abren los enlaces automáticamente para revisarlos.
 */
export function TokenAction({
  action,
  label,
  pendingLabel,
}: {
  action: () => Promise<FormState>;
  label: string;
  pendingLabel: string;
}) {
  const [state, run, pending] = useActionState(action, null);
  if (state) {
    return (
      <div role="status" className="mt-8">
        <p className={`text-lg ${state.ok ? "text-cyan" : "text-pink"}`}>{state.message}</p>
        <Link href="/" className="btn-ghost mt-8">
          Volver a PLAZA
        </Link>
      </div>
    );
  }
  return (
    <form action={run} className="mt-8">
      <button type="submit" disabled={pending} className="btn-primary py-4">
        {pending ? pendingLabel : label}
      </button>
    </form>
  );
}
