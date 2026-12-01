"use client";

import { useState } from "react";
import type { Accent } from "@/lib/types";
import { ProductImage } from "./product-image";

export function ProductGallery({
  images,
  name,
  accent,
  badge,
}: {
  images: string[];
  name: string;
  accent?: Accent;
  badge?: string;
}) {
  const [current, setCurrent] = useState(0);
  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-line">
        <ProductImage
          src={images[current]}
          alt={name}
          label={name}
          accent={accent}
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
        />
        {badge && (
          <span className="absolute top-4 left-4 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-bold tracking-widest text-yellow uppercase backdrop-blur">
            {badge}
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setCurrent(i)}
              className={`relative size-20 overflow-hidden rounded-2xl border-2 transition ${
                i === current ? "border-yellow" : "border-transparent opacity-60 hover:opacity-100"
              }`}
              aria-label={`Ver foto ${i + 1} de ${name}`}
              aria-pressed={i === current}
            >
              <ProductImage src={src} alt="" sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
