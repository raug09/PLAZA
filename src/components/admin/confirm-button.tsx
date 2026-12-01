"use client";

import { useFormStatus } from "react-dom";

/** Botón de envío que pide confirmación antes de una acción destructiva. */
export function ConfirmButton({
  message,
  children,
  className = "btn border border-pink/50 text-pink hover:bg-pink hover:text-ink",
  ariaLabel,
}: {
  message: string;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={ariaLabel}
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
