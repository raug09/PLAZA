import Image from "next/image";
import { accentBg } from "@/lib/format";
import type { Accent } from "@/lib/types";

/**
 * Muestra la foto del producto o, si aún no tiene, un bloque de color con el
 * cocodrilo de PLAZA.
 */
export function ProductImage({
  src,
  alt,
  accent = "violet",
  sizes = "(min-width: 1024px) 25vw, 50vw",
  priority,
  className = "",
}: {
  src?: string;
  alt: string;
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
  return (
    <div
      className={`grain absolute inset-0 flex items-center justify-center overflow-hidden ${accentBg[accent]} ${className}`}
      aria-label={alt}
      role="img"
    >
      <Image
        src="/brand/croc.png"
        alt=""
        width={400}
        height={237}
        className="w-1/2 -rotate-6 opacity-85 brightness-0"
      />
    </div>
  );
}
