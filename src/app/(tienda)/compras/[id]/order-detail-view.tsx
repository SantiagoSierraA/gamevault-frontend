"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { gameHref } from "@/components/catalog/GameCard";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useOrder } from "@/hooks/use-orders";
import { getUserMessage } from "@/lib/errors";
import { formatDateTime, formatPrice, parseServerDateTime } from "@/lib/format";

function DateTime({ value }: { value: string }) {
  return <time dateTime={parseServerDateTime(value).toISOString()}>{formatDateTime(value)}</time>;
}

/** Detalle de un pedido propio con los precios congelados al momento de la compra. */
export function OrderDetailView() {
  const params = useParams<{ id: string }>();
  const orderCode = decodeURIComponent(params.id ?? "");
  const order = useOrder(orderCode);

  const back = (
    <nav aria-label="Ruta de navegación">
      <Link href="/compras" className="inline-flex items-center gap-1.5 text-sm text-fog-400 hover:text-fog-100">
        <ArrowLeftIcon className="size-4" />
        Mis compras
      </Link>
    </nav>
  );

  if (order.status === "loading" || order.status === "idle") {
    return <LoadingState label="Cargando pedido…" />;
  }

  if (order.status === "error" || !order.data) {
    const notFound = order.error?.status === 404;
    return (
      <div className="flex flex-col gap-6">
        {back}
        {notFound ? (
          <EmptyState
            headingLevel="h1"
            title="No encontramos este pedido"
            description="Revisa el código o busca el pedido en tu historial de compras."
            action={<ButtonLink href="/compras">Ver mis compras</ButtonLink>}
          />
        ) : (
          <ErrorState
            headingLevel="h1"
            title="No pudimos cargar el pedido"
            description={getUserMessage(order.error)}
            requestId={order.error?.requestId}
            onRetry={order.reload}
          />
        )}
      </div>
    );
  }

  const detail = order.data;
  const hasDiscount = Number(detail.discountTotal) > 0;

  return (
    <div className="flex flex-col gap-6">
      {back}
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Pedido <span className="font-mono">{detail.orderCode}</span>
          </h1>
          <OrderStatusBadge status={detail.status} />
        </div>
        <p className="text-sm text-fog-300">
          Pagado el <DateTime value={detail.paidAt} />
        </p>
      </header>

      <section aria-labelledby="juegos-pedido" className="surface flex flex-col">
        <h2 id="juegos-pedido" className="px-5 pt-5 text-lg font-semibold">
          Juegos comprados
        </h2>
        <ul className="divide-y divide-night-600/60">
          {detail.items.map((item) => (
            <li
              key={`${item.slugSnapshot}-${item.gameId}`}
              className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-col gap-0.5">
                {item.gameId !== null ? (
                  <Link href={gameHref(item.slugSnapshot)} className="font-semibold text-fog-50 hover:text-pulse-200">
                    {item.titleSnapshot}
                  </Link>
                ) : (
                  <span className="font-semibold text-fog-50">{item.titleSnapshot}</span>
                )}
                {item.discountPercent > 0 ? (
                  <span className="text-xs text-success-300">{item.discountPercent}% de descuento aplicado</span>
                ) : null}
              </div>
              <div className="flex items-baseline gap-2 text-sm">
                {item.discountPercent > 0 ? (
                  <span className="text-fog-400 line-through">
                    <span className="sr-only">Precio normal: </span>
                    {formatPrice(item.unitPrice)}
                  </span>
                ) : null}
                <span className="font-semibold text-fog-50">
                  <span className="sr-only">Precio pagado: </span>
                  {formatPrice(item.finalPrice)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="montos-pedido" className="surface flex flex-col gap-3 p-5">
          <h2 id="montos-pedido" className="text-lg font-semibold">
            Montos
          </h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-fog-300">Subtotal</dt>
              <dd className="text-fog-100">{formatPrice(detail.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fog-300">Descuentos</dt>
              <dd className={hasDiscount ? "text-success-300" : "text-fog-300"}>
                {hasDiscount ? `−${formatPrice(detail.discountTotal)}` : formatPrice(0)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-night-600/70 pt-2">
              <dt className="font-semibold text-fog-50">Total pagado</dt>
              <dd className="font-display text-xl font-bold text-fog-50">{formatPrice(detail.total)}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="boleta-pedido" className="surface flex flex-col gap-3 p-5">
          <h2 id="boleta-pedido" className="text-lg font-semibold">
            Boleta
          </h2>
          {detail.receiptSentAt ? (
            <p className="text-sm text-fog-200">
              Enviada a tu correo el <DateTime value={detail.receiptSentAt} />.
            </p>
          ) : (
            <p className="text-sm text-fog-300">
              La boleta se genera después de la compra y se enviará a tu correo. Vuelve a revisar en unos minutos.
            </p>
          )}
          <p className="text-xs text-fog-400">Compra simulada: no se realizó ningún cobro real.</p>
        </section>
      </div>
    </div>
  );
}
