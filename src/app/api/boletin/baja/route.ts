import { unsubscribeByToken } from "@/app/actions";

/**
 * Baja en un clic (RFC 8058). Gmail, Outlook y otros clientes llaman este
 * endpoint con POST cuando la persona presiona "Cancelar suscripción" junto al
 * remitente. Los enlaces del cuerpo del correo van a la página /boletin/baja.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const res = await unsubscribeByToken(url.searchParams.get("e") ?? "", url.searchParams.get("t") ?? "");
  return new Response(res?.message ?? "", { status: res?.ok ? 200 : 400 });
}
