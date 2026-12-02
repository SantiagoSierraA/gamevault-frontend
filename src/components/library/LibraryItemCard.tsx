import Link from "next/link";
import { gameHref } from "@/components/catalog/GameCard";
import { GamepadIcon } from "@/components/ui/icons";
import { formatDateTime, parseServerDateTime } from "@/lib/format";
import { orderHref } from "@/lib/navigation";
import type { LibraryItem } from "@/types/library";

export function LibraryItemCard({ item }: { item: LibraryItem }) {
  return (
    <article className="surface relative flex items-center gap-4 p-4 transition-colors hover:border-brand-400/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ice-300">
      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-night-700">
        <GamepadIcon className="size-6 text-ice-300" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-xs font-medium uppercase tracking-wider text-ice-300">{item.platform}</p>
        <h2 className="truncate text-base font-semibold">
          <Link
            href={gameHref(item.slug)}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {item.title}
          </Link>
        </h2>
        <p className="text-sm text-fog-300">
          Comprado el{" "}
          <time dateTime={parseServerDateTime(item.acquiredAt).toISOString()}>{formatDateTime(item.acquiredAt)}</time>
          {" · "}
          <Link href={orderHref(item.orderCode)} className="relative z-10 font-mono text-fog-200 underline-offset-2 hover:underline">
            {item.orderCode}
          </Link>
        </p>
      </div>
    </article>
  );
}
