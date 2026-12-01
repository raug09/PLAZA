import "server-only";
import { readDb } from "./db";

export async function getSettings() {
  return (await readDb()).settings;
}

export async function getCategories() {
  const db = await readDb();
  return [...db.categories].sort((a, b) => a.order - b.order);
}

export async function getPublishedProducts() {
  const db = await readDb();
  return db.products
    .filter((p) => p.published)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getProductBySlug(slug: string) {
  const db = await readDb();
  return db.products.find((p) => p.slug === slug && p.published) ?? null;
}

export async function getPublishedPosts() {
  const db = await readDb();
  return db.posts
    .filter((p) => p.published)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getFaqs() {
  const db = await readDb();
  return [...db.faqs].sort((a, b) => a.order - b.order);
}
