import Image from "next/image";
import { accentBg, onAccent } from "@/lib/format";
import type { Accent } from "@/lib/types";

/** Número estable a partir de un texto: cada pieza tiene siempre el mismo letrero. */
function seedOf(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

const TILTS = ["-4deg", "-2deg", "2deg", "3deg", "-3deg", "1deg"];
// Solo esquinas inferiores: arriba van las insignias ("Nuevo", "Agotado").
const CORNERS = [
  "right-[6%] bottom-[6%] rotate-[-10deg]",
  "left-[6%] bottom-[6%] -scale-x-100 rotate-[8deg]",
  "right-[8%] bottom-[5%] rotate-[6deg]",
  "left-[8%] bottom-[5%] -scale-x-100 rotate-[-12deg]",
];

/**
 * Foto del producto o, mientras no tenga, su "letrero de puesto": el nombre de
 * la pieza escrito a mano (KidDos) sobre el color de su técnica, con el
 * cocodrilo como firma en una esquina. Sin `label` (miniaturas, portadas) se
 * muestra solo el cocodrilo.
 */
export function ProductImage({
  src,
  alt,
  label,
  accent = "violet",
  sizes = "(min-width: 1024px) 25vw, 50vw",
  priority,
  className = "",
}: {
  src?: string;
  alt: string;
  /** Texto del letrero cuando no hay foto (normalmente el nombre del producto). */
  label?: string;
  accent?: Accent;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={src.startsWith("/api/")}
        className={`object-cover ${className}`}
      />
    );
  }

  if (!label) {
    return (
      <div
        className={`grain absolute inset-0 flex items-center justify-center overflow-hidden ${accentBg[accent]} ${className}`}
        aria-label={alt || undefined}
        role={alt ? "img" : undefined}
      >
        <Image src="/brand/croc.png" alt="" width={400} height={237} className="w-1/2 -rotate-6 opacity-85 brightness-0" />
      </div>
    );
  }

  const seed = seedOf(label);
  return (
    <div
      className={`@container grain absolute inset-0 overflow-hidden ${accentBg[accent]} ${className}`}
      aria-label={alt || undefined}
      role={alt ? "img" : undefined}
    >
      <Image
        src="/brand/croc.png"
        alt=""
        width={400}
        height={237}
        className={`absolute w-[28%] opacity-80 brightness-0 ${CORNERS[seed % CORNERS.length]}`}
      />
      <div className="absolute inset-0 flex items-center justify-center px-[9cqi] py-[14cqi]">
        <span
          aria-hidden
          style={{ rotate: TILTS[seed % TILTS.length] }}
          className={`text-center font-display text-[clamp(1.1rem,14cqi,6.5rem)] leading-[0.88] break-words uppercase ${onAccent[accent]}`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
