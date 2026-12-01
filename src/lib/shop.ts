/** Datos comerciales confirmados (PRODUCT.md). Un solo lugar para todo el sitio. */
export const PAYMENT_METHODS = ["Nequi", "transferencia", "contraentrega"] as const;

/** "Nequi, transferencia o contraentrega" */
export const PAYMENT_METHODS_TEXT = `${PAYMENT_METHODS.slice(0, -1).join(", ")} o ${PAYMENT_METHODS.at(-1)}`;
