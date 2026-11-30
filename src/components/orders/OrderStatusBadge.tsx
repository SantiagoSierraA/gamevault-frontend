import { CheckCircleIcon } from "@/components/ui/icons";
import type { OrderStatus } from "@/types/order";

const LABELS: Record<OrderStatus, string> = { paid: "Pagada" };

/** Estado de la orden informado por el servidor (el checkout simulado siempre termina en "paid"). */
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-success-500/40 bg-success-500/10 px-2 py-0.5 text-xs font-semibold text-success-300">
      <CheckCircleIcon className="size-3.5" />
      {LABELS[status] ?? status}
    </span>
  );
}
