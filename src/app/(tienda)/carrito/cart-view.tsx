"use client";

import { useRef, useState } from "react";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CartSummary } from "@/components/cart/CartSummary";
import { CheckoutReview } from "@/components/checkout/CheckoutReview";
import { OrderConfirmation } from "@/components/checkout/OrderConfirmation";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CartIcon, GridIcon, TrashIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useCart } from "@/hooks/use-cart";
import { useCheckout } from "@/hooks/use-checkout";
import { useSession } from "@/hooks/use-session";
import { getUserMessage } from "@/lib/errors";
import { loginHref } from "@/lib/navigation";
import type { CartItem } from "@/types/cart";

/**
 * Carrito de invitado o de cuenta: revisar juegos, quitarlos, vaciar y ver los totales del servidor.
 * Con sesión, continúa a la revisión y confirmación simulada de la compra.
 */
export function CartView() {
  const { status, cart, error, pendingIds, removeItem, clear, refresh } = useCart();
  const { status: sessionStatus, user } = useSession();
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [reviewing, setReviewing] = useState(false);
  const checkout = useCheckout();
  const authenticated = sessionStatus === "authenticated" && user !== null;

  const remove = async (item: CartItem) => {
    setActionError(null);
    setNotice(null);
    try {
      await removeItem(item.gameId);
      setNotice(`Quitaste ${item.title} del carrito.`);
      // El botón presionado desaparece: el foco vuelve al encabezado de la página.
      headingRef.current?.focus();
    } catch (caught) {
      setActionError(getUserMessage(caught));
    }
  };

  const confirmEmpty = async () => {
    setActionError(null);
    setClearing(true);
    try {
      await clear();
      setNotice("Vaciaste el carrito.");
      setConfirmClear(false);
      headingRef.current?.focus();
    } catch (caught) {
      setActionError(getUserMessage(caught));
      setConfirmClear(false);
    } finally {
      setClearing(false);
    }
  };

  const busy = clearing || pendingIds.size > 0;

  let content;
  if (checkout.status === "done" && checkout.order) {
    content = <OrderConfirmation order={checkout.order} />;
  } else if (reviewing && authenticated && cart.items.length > 0) {
    content = (
      <CheckoutReview
        cart={cart}
        processing={checkout.status === "processing"}
        error={checkout.error}
        retrySafe={checkout.retrySafe}
        onConfirm={() => void checkout.confirm(cart)}
        onBack={() => {
          checkout.reset();
          setReviewing(false);
        }}
      />
    );
  } else if (status === "loading") {
    content = <LoadingState label="Cargando tu carrito…" />;
  } else if (status === "error") {
    content = (
      <ErrorState
        title="No pudimos cargar tu carrito"
        description={getUserMessage(error)}
        requestId={error?.requestId}
        onRetry={() => void refresh()}
      />
    );
  } else if (cart.items.length === 0) {
    content = (
      <EmptyState
        icon={<CartIcon className="size-7 text-pulse-300" />}
        title="Tu carrito está vacío"
        description="Explora el catálogo y agrega los juegos que quieras comprar."
        action={
          <ButtonLink href="/catalogo">
            <GridIcon className="size-4" />
            Ir al catálogo
          </ButtonLink>
        }
      />
    );
  } else {
    content = (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
        <section aria-labelledby="juegos-carrito" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="juegos-carrito" className="text-lg font-semibold">
              Juegos en tu carrito
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClear(true)}
              disabled={busy}
              icon={<TrashIcon className="size-4" />}
            >
              Vaciar carrito
            </Button>
          </div>
          <ul className="surface divide-y divide-night-600/60">
            {cart.items.map((item) => (
              <li key={item.gameId}>
                <CartItemRow
                  item={item}
                  removing={pendingIds.has(item.gameId)}
                  disabled={clearing}
                  onRemove={remove}
                />
              </li>
            ))}
          </ul>
        </section>

        <CartSummary cart={cart}>
          {authenticated ? (
            <Button size="lg" fullWidth disabled={busy} onClick={() => setReviewing(true)}>
              Continuar con la compra
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <ButtonLink href={loginHref("/carrito")} fullWidth size="lg">
                Iniciar sesión para comprar
              </ButtonLink>
              <p className="text-xs text-fog-400">
                Tu carrito se conserva: al iniciar sesión se suma al de tu cuenta.
              </p>
            </div>
          )}
        </CartSummary>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
      <header className="flex flex-col gap-1">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold outline-none sm:text-4xl">
          Tu carrito
        </h1>
        <p className="text-fog-300">
          {user ? "Carrito de tu cuenta." : "Carrito de invitado: se guarda en este navegador."}
        </p>
      </header>

      {actionError ? (
        <Alert tone="error" title="No se pudo actualizar el carrito">
          {actionError}
        </Alert>
      ) : null}
      {notice && !actionError ? <Alert tone="success">{notice}</Alert> : null}

      {content}

      <ConfirmDialog
        open={confirmClear}
        title="¿Vaciar el carrito?"
        description="Se quitarán todos los juegos del carrito. Puedes volver a agregarlos desde el catálogo."
        confirmLabel="Vaciar carrito"
        confirmVariant="danger"
        busy={clearing}
        busyLabel="Vaciando…"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => void confirmEmpty()}
      />
    </div>
  );
}
