import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import { seed } from "./seed";
import type { Database, Subscriber } from "./types";

/**
 * Almacenamiento en un archivo JSON (data/db.json).
 *
 * Es suficiente para una tienda pequeña en un servidor Node con disco
 * persistente (VPS, Railway, Render con disco). Si se despliega en una
 * plataforma serverless (p. ej. Vercel) hay que cambiar este módulo por una
 * base de datos (Supabase/Postgres); el resto del código solo usa read/update.
 */
export const DATA_DIR =
  process.env.PLAZA_DATA_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
const DB_FILE = path.join(/*turbopackIgnore: true*/ DATA_DIR, "db.json");
export const UPLOADS_DIR = path.join(/*turbopackIgnore: true*/ DATA_DIR, "uploads");

// Estado compartido por todo el proceso (aunque el módulo se cargue en varios bundles).
const state = ((globalThis as { __plazaDb?: { queue: Promise<unknown>; init?: Promise<void> } })
  .__plazaDb ??= { queue: Promise.resolve() });

async function ensureFile() {
  state.init ??= (async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      // "wx": solo crea el archivo si no existe, nunca sobrescribe datos reales.
      await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), { flag: "wx" });
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
    }
  })().catch((err) => {
    state.init = undefined;
    throw err;
  });
  return state.init;
}

async function load(): Promise<Database> {
  await ensureFile();
  let raw: string;
  try {
    raw = await fs.readFile(DB_FILE, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    // El archivo desapareció con el servidor en marcha: recrearlo desde los datos de ejemplo.
    state.init = undefined;
    await ensureFile();
    raw = await fs.readFile(DB_FILE, "utf8");
  }
  return normalize(JSON.parse(raw));
}

/** Completa campos nuevos en datos guardados por versiones anteriores del sitio. */
function normalize(data: Partial<Database>): Database {
  const base = structuredClone(seed);
  const db = { ...base, ...data } as Database;
  db.settings = { ...base.settings, ...data.settings };
  db.campaigns ??= [];
  db.subscribers = (db.subscribers ?? []).map((s) => {
    const legacy = s as Partial<Subscriber> & { email: string; createdAt: string };
    return {
      ...legacy,
      id: legacy.id ?? newId("sub"),
      // Suscripciones antiguas no tienen autorización registrada: quedan pendientes de confirmar.
      status: legacy.status ?? "pendiente",
      consent: legacy.consent ?? { at: legacy.createdAt, policyVersion: "sin-registro", source: "anterior" },
    } as Subscriber;
  });
  return db;
}

async function save(db: Database) {
  const tmp = `${DB_FILE}.${process.pid}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, DB_FILE);
}

/** Lectura para páginas: fuerza render dinámico para ver siempre datos frescos. */
export async function readDb(): Promise<Database> {
  await connection();
  await state.queue;
  return load();
}

/** Lectura para server actions y rutas (sin marcar la página como dinámica). */
export async function readDbRaw(): Promise<Database> {
  await state.queue;
  return load();
}

/** Modifica la base de datos de forma serializada (una escritura a la vez). */
export function updateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = state.queue.then(async () => {
    const db = await load();
    const result = await fn(db);
    await save(db);
    return result;
  });
  state.queue = run.catch(() => undefined);
  return run;
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
