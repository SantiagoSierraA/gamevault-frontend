"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Pagination } from "@/components/catalog/Pagination";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { ButtonLink } from "@/components/ui/Button";
import { ChevronRightIcon, GridIcon, InboxIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useOrders } from "@/hooks/use-orders";
import { getUserMessage } from "@/lib/errors";
import { orderHref } from "@/lib/navigation";
import { formatDateTime, formatPrice, parseServerDateTime, pluralize } from "@/lib/format";

const ORDERS_PAGE_SIZE = 10;

/** Historial de compras propio, del más nuevo al más antiguo, paginado por el servidor. */
export function OrdersView() {
  const searchParams = useSearchParams();
  const rawPage = Number(searchParams.get("pagina"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const orders = useOrders(page, ORDERS_PAGE_SIZE);
  const data = orders.data;

  let content;
  if (orders.status === "loading" || orders.status === "idle") {
    content = <LoadingState label="Cargando tus compras…" />;
  } else if (orders.status === "error") {
    content = (
      <ErrorState
        title="No pudimos cargar tus compras"
        description={getUserMessage(orders.error)}
        requestId={orders.error?.requestId}
        onRetry={orders.reload}
      />
    );
  } else if (!data || data.total === 0) {
    content = (
      <EmptyState
        icon={<InboxIcon className="size-7 text-pulse-300" />}
        title="Aún no tienes compras"
        description="Cuando confirmes una compra aparecerá aquí con su detalle."
        action={
          <ButtonLink href="/catalogo">
            <GridIcon className="size-4" />
            Explorar catálogo
          </ButtonLink>
        }
      />
    );
  } else if (data.items.length === 0) {
    content = (
      <EmptyState
        title="Esta página no tiene compras"
        description={`Tu historial tiene ${pluralize(data.pages, "página", "páginas")}.`}
        action={<ButtonLink href="/compras">Ir a la primera página</ButtonLink>}
      />
    );
  } else {
    content = (
      <>
        <p className="text-sm text-fog-300" aria-live="polite">
          {pluralize(data.total, "compra", "compras")}
        </p>
        <ul className="flex flex-col gap-3">
          {data.items.map((order) => (
            <li key={order.orderCode}>
              <article className="surface relative flex flex-col gap-3 p-5 transition-colors hover:border-volt-400/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-pulse-300 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-1">
                  <h2 className="font-mono text-base font-semibold text-fog-50">
                    <Link
                      href={orderHref(order.orderCode)}
                      aria-label={`Pedido ${order.orderCode}`}
                      className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                    >
                      {order.orderCode}
                    </Link>
                  </h2>
                  <p className="text-sm text-fog-300">
                    <time dateTime={parseServerDateTime(order.paidAt).toISOString()}>{formatDateTime(order.paidAt)}</time>
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <OrderStatusBadge status={order.status} />
                  <p className="font-display text-lg font-bold text-fog-50">
                    <span className="sr-only">Total: </span>
                    {formatPrice(order.total)}
                  </p>
                  <ChevronRightIcon className="hidden size-5 text-fog-400 sm:block" />
                </div>
              </article>
            </li>
          ))}
        </ul>
        <Pagination page={data.page} pages={data.pages} hrefForPage={(target) => (target > 1 ? `/compras?pagina=${target}` : "/compras")} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold sm:text-4xl">Mis compras</h1>
        <p className="text-fog-300">Historial de tus pedidos, del más reciente al más antiguo.</p>
      </header>
      {content}
    </div>
  );
}
