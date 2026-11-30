"use client";

import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { CheckCircleIcon, GridIcon } from "@/components/ui/icons";
import { formatDateTime, formatPrice, parseServerDateTime, pluralize } from "@/lib/format";
import { orderHref } from "@/lib/navigation";
import type { OrderDetail } from "@/types/order";

/** Compra exitosa: confirmación con los datos que devolvió el servidor (o el escenario mock). */
export function OrderConfirmation({ order }: { order: OrderDetail }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section aria-labelledby="compra-confirmada" className="surface mx-auto flex w-full max-w-2xl flex-col gap-6 p-6 sm:p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-success-500/15">
          <CheckCircleIcon className="size-8 text-success-300" />
        </div>
        <h2 id="compra-confirmada" ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none sm:text-3xl">
          ¡Compra confirmada!
        </h2>
        <p className="text-fog-300">
          {pluralize(order.items.length, "juego se agregó", "juegos se agregaron")} a tu biblioteca.
        </p>
      </div>

      <dl className="grid gap-3 rounded-xl border border-night-600/70 bg-night-850 p-4 text-sm sm:grid-cols-2">
        <div className="flex flex-col gap-0.5">
          <dt className="text-fog-400">Código de pedido</dt>
          <dd className="font-mono font-semibold text-fog-50">{order.orderCode}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-fog-400">Fecha</dt>
          <dd className="text-fog-100">
            <time dateTime={parseServerDateTime(order.paidAt).toISOString()}>{formatDateTime(order.paidAt)}</time>
          </dd>
        </div>
      </dl>

      <ul className="divide-y divide-night-600/60" aria-label="Juegos comprados">
        {order.items.map((item) => (
          <li key={`${item.slugSnapshot}-${item.gameId}`} className="flex justify-between gap-4 py-3 text-sm">
            <span className="text-fog-100">{item.titleSnapshot}</span>
            <span className="font-semibold text-fog-50">{formatPrice(item.finalPrice)}</span>
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-2 border-t border-night-600/70 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-fog-300">Subtotal</dt>
          <dd className="text-fog-100">{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-fog-300">Descuentos</dt>
          <dd className="text-success-300">−{formatPrice(order.discountTotal)}</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-base font-semibold text-fog-50">Total pagado</dt>
          <dd className="font-display text-2xl font-bold text-fog-50">{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <p className="text-xs text-fog-400">
        Compra simulada, sin cobro real. La boleta se genera después de la confirmación y se envía a tu correo.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href={orderHref(order.orderCode)}>Ver detalle del pedido</ButtonLink>
        <ButtonLink href="/catalogo" variant="secondary">
          <GridIcon className="size-4" />
          Seguir explorando
        </ButtonLink>
      </div>
    </section>
  );
}
