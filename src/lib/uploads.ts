import "server-only";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { UPLOADS_DIR } from "./db";

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const MAX_BYTES = 8 * 1024 * 1024;

export const UPLOAD_NAME_RE = /^[a-z0-9]{20}\.(jpg|png|webp|avif)$/;

/** Guarda una imagen subida y devuelve su URL pública. */
export async function saveImage(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Formato no permitido. Usa JPG, PNG, WEBP o AVIF.");
  if (file.size > MAX_BYTES) throw new Error("La imagen pesa más de 8 MB.");
  const name = `${randomBytes(10).toString("hex")}.${ext}`;
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOADS_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${name}`;
}

export async function deleteImage(url: string) {
  const name = url.replace(/^\/api\/uploads\//, "");
  if (!UPLOAD_NAME_RE.test(name)) return;
  await fs.rm(path.join(/*turbopackIgnore: true*/ UPLOADS_DIR, name), { force: true });
}

/** Extrae los archivos de imagen no vacíos de un campo del formulario. */
export function filesFrom(formData: FormData, field: string): File[] {
  return formData
    .getAll(field)
    .filter((f): f is File => f instanceof File && f.size > 0);
}
