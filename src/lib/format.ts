import type { Accent } from "./types";

const cop = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number) {
  return cop.format(value);
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const accentBg: Record<Accent, string> = {
  violet: "bg-violet",
  cyan: "bg-cyan",
  pink: "bg-pink",
  yellow: "bg-yellow",
};

export const accentText: Record<Accent, string> = {
  violet: "text-violet",
  cyan: "text-cyan",
  pink: "text-pink",
  yellow: "text-yellow",
};

/** Color de texto legible sobre cada acento. */
export const onAccent: Record<Accent, string> = {
  violet: "text-white",
  cyan: "text-ink",
  pink: "text-ink",
  yellow: "text-ink",
};
