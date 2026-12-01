"use client";

import { useTransition } from "react";
import { setOrderStatus } from "@/app/admin/actions";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { STATUS_LABEL } from "./ui";

export function StatusSelect({ id, status }: { id: string; status: OrderStatus }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label="Estado del pedido"
      defaultValue={status}
      disabled={pending}
      onChange={(e) => {
        const value = e.target.value as OrderStatus;
        start(() => setOrderStatus(id, value));
      }}
      className="field w-auto py-2 text-xs font-bold uppercase"
    >
      {ORDER_STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  );
}
