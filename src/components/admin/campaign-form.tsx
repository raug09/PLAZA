"use client";

import { startTransition, useActionState, useState } from "react";
import { saveCampaign, type CampaignState } from "@/app/admin/actions";
import type { Campaign } from "@/lib/types";

export function CampaignForm({
  campaign,
  confirmedCount,
  defaultTestEmail,
  canSend,
}: {
  campaign?: Campaign;
  confirmedCount: number;
  defaultTestEmail: string;
  canSend: boolean;
}) {
  const [state, action, pending] = useActionState<CampaignState, FormData>(saveCampaign, null);
  const [intent, setIntent] = useState<"save" | "test" | "send">("save");
  const id = state?.id ?? campaign?.id;
  const sent = campaign?.status === "enviado" || (intent === "send" && state?.ok);

  return (
    <form
      onSubmit={(e) => {
        // Envío manual: así el formulario no se vacía después de guardar.
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const chosen = (submitter?.value as "save" | "test" | "send") ?? "save";
        if (
          chosen === "send" &&
          !confirm(
            `¿Enviar este boletín a ${confirmedCount} ${confirmedCount === 1 ? "persona" : "personas"}? No se puede deshacer.`,
          )
        ) {
          return;
        }
        setIntent(chosen);
        const fd = new FormData(e.currentTarget);
        fd.set("intent", chosen);
        startTransition(() => action(fd));
      }}
      className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6"
    >
      {id && <input type="hidden" name="id" value={id} />}
      <div>
        <label htmlFor="subject" className="label">Asunto *</label>
        <input id="subject" name="subject" required maxLength={150} defaultValue={campaign?.subject} disabled={sent} className="field" placeholder="Nueva colección de tufting 🐊" />
      </div>
      <div>
        <label htmlFor="preheader" className="label">Texto de vista previa</label>
        <input id="preheader" name="preheader" maxLength={150} defaultValue={campaign?.preheader} disabled={sent} className="field" placeholder="Lo que se lee junto al asunto en la bandeja de entrada" />
      </div>
      <div>
        <label htmlFor="body" className="label">Contenido *</label>
        <textarea id="body" name="body" required rows={12} defaultValue={campaign?.body} disabled={sent} className="field leading-relaxed" placeholder="Deja una línea en blanco entre párrafos." />
        <p className="mt-1.5 text-xs text-muted">
          Cada correo incluye automáticamente el logo, un botón a la tienda, quién lo envía, por qué lo recibe y el
          enlace para darse de baja.
        </p>
      </div>

      {!sent && (
        <div className="grid gap-3 rounded-2xl bg-ink-3 p-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label htmlFor="testEmail" className="label">Enviar una prueba a</label>
            <input id="testEmail" name="testEmail" type="email" defaultValue={defaultTestEmail} className="field" />
          </div>
          <button type="submit" name="intent" value="test" disabled={pending || !canSend} className="btn-ghost py-3">
            Enviar prueba
          </button>
        </div>
      )}

      {state && (
        <p role="status" className={`text-sm ${state.ok ? "text-cyan" : "text-pink"}`}>
          {state.message}
        </p>
      )}

      {!sent && (
        <div className="flex flex-wrap gap-3">
          <button type="submit" name="intent" value="save" disabled={pending} className="btn-ghost">
            Guardar borrador
          </button>
          <button
            type="submit"
            name="intent"
            value="send"
            disabled={pending || !canSend || confirmedCount === 0}
            className="btn-primary"
          >
            {pending && intent === "send" ? "Enviando…" : `Enviar a ${confirmedCount} ${confirmedCount === 1 ? "persona" : "personas"}`}
          </button>
        </div>
      )}
    </form>
  );
}
