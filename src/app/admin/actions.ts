"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { newId, readDbRaw, updateDb } from "@/lib/db";
import { sendBatch, sendEmail } from "@/lib/email";
import { campaignEmail, siteUrl } from "@/lib/newsletter";
import { slugify } from "@/lib/format";
import { deleteImage, filesFrom, saveImage } from "@/lib/uploads";
import { ORDER_STATUSES, type Accent, type OrderStatus } from "@/lib/types";

export type ActionState = { ok: boolean; message: string } | null;

const str = (fd: FormData, key: string, max = 500) => String(fd.get(key) ?? "").trim().slice(0, max);
const num = (fd: FormData, key: string) => {
  const raw = str(fd, key).replace(/[^\d]/g, "");
  return raw ? Number(raw) : NaN;
};
const ACCENTS: Accent[] = ["violet", "cyan", "pink", "yellow"];

function refresh() {
  revalidatePath("/", "layout");
}

function uniqueSlug(base: string, taken: string[]) {
  const root = slugify(base) || "item";
  let slug = root;
  for (let i = 2; taken.includes(slug); i++) slug = `${root}-${i}`;
  return slug;
}

/* ---------------------------- Sesión ---------------------------- */

export async function login(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const password = str(fd, "password", 200);
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: false, message: "Contraseña incorrecta." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* --------------------------- Productos --------------------------- */

export async function saveProduct(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name", 120);
  const price = num(fd, "price");
  const compareAt = num(fd, "compareAtPrice");
  const stockMode = str(fd, "stockMode");
  const stock = num(fd, "stock");
  const categoryId = str(fd, "categoryId");

  if (!name) return { ok: false, message: "El nombre es obligatorio." };
  if (!Number.isFinite(price) || price <= 0) return { ok: false, message: "Escribe un precio válido." };
  if (stockMode !== "pedido" && (!Number.isFinite(stock) || stock < 0)) {
    return { ok: false, message: "Escribe cuántas unidades hay (0 = agotado)." };
  }

  let uploaded: string[] = [];
  try {
    uploaded = await Promise.all(filesFrom(fd, "newImages").map(saveImage));
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
  const keep = fd.getAll("keepImages").map(String);

  let removed: string[] = [];
  const savedId = await updateDb((db) => {
    if (!db.categories.some((c) => c.id === categoryId)) throw new Error("Categoría inválida");
    const existing = id ? db.products.find((p) => p.id === id) : undefined;
    const now = new Date().toISOString();
    const images = [...(existing?.images.filter((img) => keep.includes(img)) ?? []), ...uploaded];
    // respetar el orden que viene del formulario para las imágenes existentes
    images.sort((a, b) => {
      const ia = keep.indexOf(a);
      const ib = keep.indexOf(b);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
    removed = existing?.images.filter((img) => !keep.includes(img)) ?? [];

    const data = {
      name,
      categoryId,
      price,
      compareAtPrice: Number.isFinite(compareAt) && compareAt > price ? compareAt : undefined,
      shortDescription: str(fd, "shortDescription", 240),
      description: str(fd, "description", 5000),
      materials: str(fd, "materials", 240),
      badge: str(fd, "badge", 40) || undefined,
      stock: stockMode === "pedido" ? null : stock,
      featured: fd.get("featured") === "on",
      published: fd.get("published") === "on",
      images,
      updatedAt: now,
    };

    if (existing) {
      Object.assign(existing, data);
      return existing.id;
    }
    const product = {
      id: newId("prd"),
      slug: uniqueSlug(name, db.products.map((p) => p.slug)),
      createdAt: now,
      ...data,
    };
    db.products.unshift(product);
    return product.id;
  });

  await Promise.all(removed.map(deleteImage));
  refresh();
  if (!id) redirect(`/admin/productos/${savedId}?nuevo=1`);
  return { ok: true, message: "Producto guardado ✔" };
}

export async function toggleProduct(id: string, field: "published" | "featured") {
  await requireAdmin();
  await updateDb((db) => {
    const p = db.products.find((x) => x.id === id);
    if (p) p[field] = !p[field];
  });
  refresh();
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  const images = await updateDb((db) => {
    const p = db.products.find((x) => x.id === id);
    db.products = db.products.filter((x) => x.id !== id);
    return p?.images ?? [];
  });
  await Promise.all(images.map(deleteImage));
  refresh();
  redirect("/admin/productos");
}

/* ---------------------------- Pedidos ---------------------------- */

export async function setOrderStatus(id: string, status: OrderStatus) {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status)) return;
  await updateDb((db) => {
    const o = db.orders.find((x) => x.id === id);
    if (!o) return;
    const before = o.status;
    o.status = status;
    // Descontar stock al confirmar; devolverlo si se cancela un pedido confirmado.
    const counted = (s: OrderStatus) => s !== "nuevo" && s !== "cancelado";
    const delta = counted(status) && !counted(before) ? -1 : !counted(status) && counted(before) ? 1 : 0;
    if (delta) {
      for (const item of o.items) {
        const p = db.products.find((x) => x.id === item.productId);
        if (p && p.stock !== null) p.stock = Math.max(0, p.stock + delta * item.qty);
      }
    }
  });
  refresh();
}

export async function deleteOrder(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.orders = db.orders.filter((x) => x.id !== id);
  });
  refresh();
}

/* -------------------------- Colecciones -------------------------- */

export async function saveCategory(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name", 60);
  const accent = str(fd, "accent") as Accent;
  if (!name) return { ok: false, message: "El nombre es obligatorio." };
  if (!ACCENTS.includes(accent)) return { ok: false, message: "Elige un color." };

  let image: string | undefined;
  try {
    const [file] = filesFrom(fd, "image");
    if (file) image = await saveImage(file);
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }

  let old: string | undefined;
  await updateDb((db) => {
    const existing = db.categories.find((c) => c.id === id);
    const removeImage = fd.get("removeImage") === "on";
    if (existing) {
      if (image || removeImage) old = existing.image;
      existing.name = name;
      existing.description = str(fd, "description", 400);
      existing.accent = accent;
      existing.image = image ?? (removeImage ? undefined : existing.image);
    } else {
      db.categories.push({
        id: newId("cat"),
        slug: uniqueSlug(name, db.categories.map((c) => c.slug)),
        name,
        description: str(fd, "description", 400),
        accent,
        image,
        order: Math.max(0, ...db.categories.map((c) => c.order)) + 1,
      });
    }
  });
  if (old) await deleteImage(old);
  refresh();
  return { ok: true, message: id ? "Colección actualizada ✔" : "Colección creada ✔" };
}

export async function moveCategory(id: string, dir: -1 | 1) {
  await requireAdmin();
  await updateDb((db) => {
    const list = [...db.categories].sort((a, b) => a.order - b.order);
    const i = list.findIndex((c) => c.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i].order, list[j].order] = [list[j].order, list[i].order];
  });
  refresh();
}

export async function deleteCategory(id: string): Promise<ActionState> {
  await requireAdmin();
  const result = await updateDb((db) => {
    if (db.products.some((p) => p.categoryId === id)) return "in-use";
    const c = db.categories.find((x) => x.id === id);
    db.categories = db.categories.filter((x) => x.id !== id);
    return c?.image ?? "";
  });
  if (result === "in-use") {
    return { ok: false, message: "Esta colección tiene productos. Muévelos a otra antes de borrarla." };
  }
  if (result) await deleteImage(result);
  refresh();
  return { ok: true, message: "Colección eliminada" };
}

/* ------------------------------ Blog ------------------------------ */

export async function savePost(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const title = str(fd, "title", 160);
  if (!title) return { ok: false, message: "El título es obligatorio." };

  let cover: string | undefined;
  try {
    const [file] = filesFrom(fd, "cover");
    if (file) cover = await saveImage(file);
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }

  let old: string | undefined;
  const savedId = await updateDb((db) => {
    const existing = db.posts.find((p) => p.id === id);
    const removeCover = fd.get("removeCover") === "on";
    const data = {
      title,
      excerpt: str(fd, "excerpt", 300),
      content: str(fd, "content", 30000),
      published: fd.get("published") === "on",
    };
    if (existing) {
      if (cover || removeCover) old = existing.cover;
      Object.assign(existing, data, { cover: cover ?? (removeCover ? undefined : existing.cover) });
      return existing.id;
    }
    const post = {
      id: newId("post"),
      slug: uniqueSlug(title, db.posts.map((p) => p.slug)),
      createdAt: new Date().toISOString(),
      cover,
      ...data,
    };
    db.posts.unshift(post);
    return post.id;
  });
  if (old) await deleteImage(old);
  refresh();
  if (!id) redirect(`/admin/blog/${savedId}`);
  return { ok: true, message: "Entrada guardada ✔" };
}

export async function deletePost(id: string) {
  await requireAdmin();
  const cover = await updateDb((db) => {
    const p = db.posts.find((x) => x.id === id);
    db.posts = db.posts.filter((x) => x.id !== id);
    return p?.cover;
  });
  if (cover) await deleteImage(cover);
  refresh();
  redirect("/admin/blog");
}

/* ------------------------------ FAQ ------------------------------ */

export async function saveFaq(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const question = str(fd, "question", 200);
  const answer = str(fd, "answer", 2000);
  if (!question || !answer) return { ok: false, message: "Escribe la pregunta y la respuesta." };
  await updateDb((db) => {
    const existing = db.faqs.find((f) => f.id === id);
    if (existing) Object.assign(existing, { question, answer });
    else
      db.faqs.push({
        id: newId("faq"),
        question,
        answer,
        order: Math.max(0, ...db.faqs.map((f) => f.order)) + 1,
      });
  });
  refresh();
  return { ok: true, message: id ? "Pregunta actualizada ✔" : "Pregunta agregada ✔" };
}

export async function deleteFaq(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.faqs = db.faqs.filter((f) => f.id !== id);
  });
  refresh();
}

export async function moveFaq(id: string, dir: -1 | 1) {
  await requireAdmin();
  await updateDb((db) => {
    const list = [...db.faqs].sort((a, b) => a.order - b.order);
    const i = list.findIndex((f) => f.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i].order, list[j].order] = [list[j].order, list[i].order];
  });
  refresh();
}

/* ---------------------------- Mensajes ---------------------------- */

export async function toggleMessageRead(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    const m = db.messages.find((x) => x.id === id);
    if (m) m.read = !m.read;
  });
  refresh();
}

export async function deleteMessage(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.messages = db.messages.filter((x) => x.id !== id);
  });
  refresh();
}

/** Supresión total de un suscriptor (derecho de supresión, Ley 1581). */
export async function deleteSubscriber(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.subscribers = db.subscribers.filter((s) => s.id !== id);
  });
  refresh();
}

/* ---------------------------- Boletín ---------------------------- */

export type CampaignState = (ActionState & { id?: string }) | null;

function campaignFields(fd: FormData) {
  return {
    subject: str(fd, "subject", 150),
    preheader: str(fd, "preheader", 150),
    body: str(fd, "body", 20000),
  };
}

/** Guarda el borrador y devuelve su id. */
async function upsertDraft(fd: FormData): Promise<{ id?: string; error?: string }> {
  const data = campaignFields(fd);
  if (!data.subject) return { error: "Escribe el asunto del correo." };
  if (data.body.length < 10) return { error: "Escribe el contenido del boletín." };
  const id = str(fd, "id");
  return updateDb((db) => {
    const now = new Date().toISOString();
    const existing = db.campaigns.find((c) => c.id === id);
    if (existing) {
      if (existing.status !== "borrador") return { error: "Este boletín ya se envió y no se puede editar." };
      Object.assign(existing, data, { updatedAt: now });
      return { id: existing.id };
    }
    const campaign = { id: newId("bol"), ...data, status: "borrador" as const, createdAt: now, updatedAt: now };
    db.campaigns.unshift(campaign);
    return { id: campaign.id };
  });
}

export async function saveCampaign(_prev: CampaignState, fd: FormData): Promise<CampaignState> {
  await requireAdmin();
  const intent = str(fd, "intent");
  const saved = await upsertDraft(fd);
  if (saved.error || !saved.id) return { ok: false, message: saved.error ?? "No se pudo guardar." };
  refresh();

  if (intent === "test") {
    const to = str(fd, "testEmail", 120).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) {
      return { ok: false, message: "Escribe un correo válido para la prueba.", id: saved.id };
    }
    const db = await readDbRaw();
    const res = await sendEmail(campaignEmail(db.settings, await siteUrl(), to, campaignFields(fd)));
    return res.ok
      ? { ok: true, message: `Prueba enviada a ${to} ✔ Revísala antes de enviar a todos.`, id: saved.id }
      : { ok: false, message: res.error, id: saved.id };
  }

  if (intent === "send") {
    // Marcar como enviado ANTES de enviar: dos clics nunca envían dos veces.
    const claim = await updateDb((db) => {
      const c = db.campaigns.find((x) => x.id === saved.id);
      if (!c || c.status !== "borrador") return null;
      const recipients = db.subscribers.filter((x) => x.status === "confirmado").map((x) => x.email);
      if (recipients.length === 0) return { recipients, campaign: c, settings: db.settings };
      c.status = "enviado";
      c.sentAt = new Date().toISOString();
      c.recipients = recipients.length;
      return { recipients, campaign: { ...c }, settings: db.settings };
    });
    if (!claim) return { ok: false, message: "Este boletín ya se envió.", id: saved.id };
    if (claim.recipients.length === 0) {
      return { ok: false, message: "Aún no hay suscriptores confirmados. El borrador quedó guardado.", id: saved.id };
    }
    const base = await siteUrl();
    const result = await sendBatch(claim.recipients.map((to) => campaignEmail(claim.settings, base, to, claim.campaign)));
    await updateDb((db) => {
      const c = db.campaigns.find((x) => x.id === saved.id);
      if (!c) return;
      if (result.sent === 0) {
        // Nada salió: vuelve a borrador para reintentar.
        c.status = "borrador";
        c.sentAt = undefined;
        c.recipients = undefined;
      } else {
        c.failed = result.failed;
      }
    });
    refresh();
    if (result.sent === 0) return { ok: false, message: result.error ?? "No se pudo enviar.", id: saved.id };
    return {
      ok: true,
      message: result.failed
        ? `Enviado a ${result.sent} personas; ${result.failed} fallaron (${result.error}).`
        : `¡Boletín enviado a ${result.sent} ${result.sent === 1 ? "persona" : "personas"}! ✔`,
      id: saved.id,
    };
  }

  return { ok: true, message: "Borrador guardado ✔", id: saved.id };
}

export async function deleteCampaign(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.campaigns = db.campaigns.filter((c) => c.id !== id || c.status !== "borrador");
  });
  refresh();
  redirect("/admin/boletin");
}

/* ---------------------------- Ajustes ---------------------------- */

export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const whatsapp = str(fd, "whatsapp", 20).replace(/\D/g, "");
  if (whatsapp.length < 10) {
    return { ok: false, message: "El WhatsApp debe incluir el indicativo, ej: 573001234567." };
  }
  await updateDb((db) => {
    db.settings = {
      whatsapp,
      instagram: str(fd, "instagram", 200),
      tiktok: str(fd, "tiktok", 200),
      email: str(fd, "email", 120),
      location: str(fd, "location", 80) || "Guarne, Antioquia",
      heroTitle: str(fd, "heroTitle", 120) || db.settings.heroTitle,
      heroSubtitle: str(fd, "heroSubtitle", 400),
      shippingNote: str(fd, "shippingNote", 300),
      announcement: str(fd, "announcement", 160),
      legalName: str(fd, "legalName", 120),
      legalId: str(fd, "legalId", 60),
      legalAddress: str(fd, "legalAddress", 160),
      privacyEmail: str(fd, "privacyEmail", 120),
    };
  });
  refresh();
  return { ok: true, message: "Ajustes guardados ✔" };
}
