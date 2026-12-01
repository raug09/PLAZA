"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { placeOrder } from "@/app/actions";
import { useCart } from "@/components/cart/cart-context";
import { ProductImage } from "@/components/product-image";
import {
  LIMITS,
  cleanCustomer,
  validateCustomer,
  type CustomerField,
  type CustomerInput,
  type FieldErrors,
} from "@/lib/checkout-validation";
import { formatPrice } from "@/lib/format";
import { PAYMENT_METHODS_TEXT } from "@/lib/shop";
import { Receipt, loadReceipt, saveReceipt, type StoredReceipt } from "./receipt";

const EMPTY: CustomerInput = { name: "", phone: "", city: "", address: "", notes: "" };
const FIELD_ORDER: CustomerField[] = ["name", "phone", "city"];

function newRequestId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function Checkout({ shippingNote }: { shippingNote: string }) {
  const { lines, subtotal, setQty, remove, clear, ready } = useCart();
  const [values, setValues] = useState<CustomerInput>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [receipt, setReceipt] = useState<StoredReceipt | null>(null);
  const [justPlaced, setJustPlaced] = useState(false);
  const [receiptLoaded, setReceiptLoaded] = useState(false);
  const submitting = useRef(false);

  // Un identificador por intento: si el mismo envío llega dos veces, el servidor
  // devuelve el pedido ya creado. Cambia cuando cambia el contenido del carrito.
  const cartKey = lines.map((l) => `${l.productId}:${l.qty}`).join("|");
  const requestId = useMemo(() => newRequestId(), [cartKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leer el último pedido guardado
    setReceipt(loadReceipt());
    setReceiptLoaded(true);
  }, []);

  if (!ready || !receiptLoaded) {
    return <div className="mt-10 h-96 animate-pulse rounded-3xl bg-ink-2" aria-busy="true" aria-label="Cargando tu pedido" />;
  }

  // El recibo se muestra mientras no haya un carrito nuevo en curso.
  if (receipt && lines.length === 0) {
    return (
      <Receipt
        receipt={receipt}
        autoOpen={justPlaced}
        onNewOrder={() => {
          saveReceipt(null);
          setReceipt(null);
        }}
      />
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mt-10 rounded-3xl border border-dashed border-line py-24 text-center">
        <p className="font-display text-5xl text-violet">Tu carrito está vacío</p>
        <Link href="/tienda" className="btn-primary mt-6">
          Ir a la tienda
        </Link>
      </div>
    );
  }

  function update(field: keyof CustomerInput, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (field in fieldErrors) setFieldErrors((e) => ({ ...e, [field]: undefined }));
  }

  function focusFirstError(errors: FieldErrors) {
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) document.getElementById(`checkout-${first}`)?.focus();
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    setFormError(null);

    const customer = cleanCustomer(values);
    const errors = validateCustomer(customer);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      focusFirstError(errors);
      return;
    }

    submitting.current = true;
    startTransition(async () => {
      try {
        const res = await placeOrder({
          requestId,
          items: lines.map((l) => ({ productId: l.productId, qty: l.qty })),
          customer,
        });
        if (!res.ok) {
          setFormError(res.error);
          if (res.fields) {
            setFieldErrors(res.fields);
            focusFirstError(res.fields);
          }
          return;
        }
        const stored: StoredReceipt = {
          code: res.code,
          url: res.url,
          items: res.items,
          subtotal: res.subtotal,
          createdAt: res.createdAt,
        };
        saveReceipt(stored);
        setReceipt(stored);
        setJustPlaced(true);
        clear();
        window.scrollTo({ top: 0 });
      } catch {
        setFormError("No pudimos conectarnos. Revisa tu conexión a internet e intenta de nuevo; tus datos siguen aquí.");
      } finally {
        submitting.current = false;
      }
    });
  }

  return (
    <>
    <p className="mt-4 max-w-xl text-sm text-muted">
      Llena tus datos y te llevamos a WhatsApp con el resumen listo para enviar. Allí confirmamos
      disponibilidad, valor del envío y forma de pago.
    </p>
    <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6 md:p-8">
        <h2 className="font-display text-3xl">Tus datos</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="name"
            label="Nombre"
            required
            value={values.name}
            error={fieldErrors.name}
            onChange={(v) => update("name", v)}
            input={{ autoComplete: "name", maxLength: LIMITS.name }}
          />
          <Field
            id="phone"
            label="Celular"
            required
            hint="Ej: 300 123 4567. Te escribimos a este número."
            value={values.phone}
            error={fieldErrors.phone}
            onChange={(v) => update("phone", v)}
            input={{ type: "tel", inputMode: "tel", autoComplete: "tel-national", maxLength: LIMITS.phone }}
          />
          <Field
            id="city"
            label="Ciudad / municipio"
            required
            value={values.city}
            error={fieldErrors.city}
            onChange={(v) => update("city", v)}
            input={{ autoComplete: "address-level2", maxLength: LIMITS.city }}
          />
          <Field
            id="address"
            label="Dirección"
            value={values.address}
            onChange={(v) => update("address", v)}
            input={{ autoComplete: "street-address", maxLength: LIMITS.address }}
          />
        </div>
        <div>
          <label htmlFor="checkout-notes" className="label">
            Notas (colores, tallas, si es un regalo…)
          </label>
          <textarea
            id="checkout-notes"
            rows={3}
            maxLength={LIMITS.notes}
            value={values.notes}
            onChange={(e) => update("notes", e.target.value)}
            className="field resize-none"
          />
        </div>
        {formError && (
          <p role="alert" className="rounded-2xl bg-pink/15 px-4 py-3 text-sm text-pink">
            {formError}
          </p>
        )}
        <button type="submit" disabled={pending} aria-busy={pending} className="btn-primary w-full py-4">
          {pending ? "Registrando tu pedido…" : "Enviar pedido por WhatsApp"}
        </button>
        <p className="text-xs text-muted">
          <strong className="font-semibold text-cream">Pagas al confirmar:</strong> {PAYMENT_METHODS_TEXT}.{" "}
          {shippingNote}
        </p>
        <p className="text-xs text-muted">
          Al enviar tu pedido usamos tus datos solo para gestionarlo, según nuestra{" "}
          <Link href="/politica-de-datos" className="text-cream underline underline-offset-2 hover:text-yellow">
            Política de datos
          </Link>
          .
        </p>
      </form>

      <aside className="order-first h-fit rounded-3xl border border-line p-6 md:p-8 lg:sticky lg:top-28 lg:order-none">
        <h2 className="font-display text-3xl">Resumen</h2>
        <ul className="mt-4 divide-y divide-line">
          {lines.map((l) => (
            <li key={l.productId} className="flex items-center gap-4 py-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl">
                <ProductImage src={l.image} alt={l.name} sizes="64px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-bold break-words uppercase">{l.name}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-line">
                    <button type="button" className="grid size-8 place-items-center text-muted hover:text-cream pointer-coarse:size-11" onClick={() => setQty(l.productId, l.qty - 1)} aria-label={`Restar uno de ${l.name}`}>
                      <Minus className="size-3" />
                    </button>
                    <span className="w-6 text-center text-xs tabular-nums">{l.qty}</span>
                    <button type="button" className="grid size-8 place-items-center text-muted hover:text-cream pointer-coarse:size-11" onClick={() => setQty(l.productId, l.qty + 1)} aria-label={`Sumar uno de ${l.name}`}>
                      <Plus className="size-3" />
                    </button>
                  </div>
                  <button type="button" onClick={() => remove(l.productId)} className="grid size-8 place-items-center rounded-full text-muted hover:text-pink pointer-coarse:size-11" aria-label={`Quitar ${l.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <span className="text-sm font-semibold tabular-nums">{formatPrice(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between text-muted">
            <span>Envío</span>
            <span>Se confirma por WhatsApp</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Total sin envío</span>
            <span className="text-yellow tabular-nums">{formatPrice(subtotal)}</span>
          </div>
        </div>
      </aside>
    </div>
    </>
  );
}

function Field({
  id,
  label,
  required,
  hint,
  value,
  error,
  onChange,
  input,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  input?: React.InputHTMLAttributes<HTMLInputElement>;
}) {
  const fullId = `checkout-${id}`;
  const describedBy = [error && `${fullId}-error`, hint && `${fullId}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={fullId} className="label">
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      <input
        id={fullId}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        aria-required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`field ${error ? "border-pink focus:border-pink focus:ring-pink/30" : ""}`}
        {...input}
      />
      {error && (
        <p id={`${fullId}-error`} className="mt-1.5 text-xs text-pink">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${fullId}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
