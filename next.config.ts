import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Los datos viven en data/db.json y cambian desde el panel, así que las
  // páginas se renderizan en cada visita (modelo de caché clásico).
  cacheComponents: false,
  experimental: {
    serverActions: {
      // Permite subir varias fotos de producto en un mismo envío.
      bodySizeLimit: "40mb",
    },
  },
  images: {
    localPatterns: [{ pathname: "/brand/**", search: "" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
