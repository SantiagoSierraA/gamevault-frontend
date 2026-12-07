"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { GamepadIcon, GridIcon, ShieldIcon, TagIcon, UserIcon } from "@/components/ui/icons";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useAdminDashboard, type AdminDashboardData } from "@/hooks/use-admin";
import { getUserMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";

interface StatCardProps {
  href: string;
  label: string;
  value: number;
  detail: string;
  icon: ReactNode;
}

function StatCard({ href, label, value, detail, icon }: StatCardProps) {
  return (
    <Link
      href={href}
      className="surface flex flex-col gap-3 p-5 transition-colors hover:border-brand-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-300"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-fog-300">
        {icon}
        {label}
      </span>
      <span className="text-3xl font-semibold text-fog-50">{value}</span>
      <span className="text-sm text-fog-400">{detail}</span>
    </Link>
  );
}

interface TopListProps {
  id: string;
  title: string;
  entries: AdminDashboardData["topPurchased"];
  units: [string, string];
}

function TopList({ id, title, entries, units }: TopListProps) {
  return (
    <section className="surface flex flex-col gap-3 p-5" aria-labelledby={id}>
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-fog-400">Aún no hay datos.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {entries.map((entry, index) => (
            <li key={entry.title} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-fog-100">
                {index + 1}. {entry.title}
              </span>
              <span className="whitespace-nowrap text-fog-400">
                {pluralize(entry.count, ...units)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function AdminDashboard() {
  const dashboard = useAdminDashboard();
  const data = dashboard.data;

  let content;
  if (dashboard.status === "loading" || dashboard.status === "idle") {
    content = <LoadingState label="Cargando el panel…" />;
  } else if (dashboard.status === "error" || !data) {
    content = (
      <ErrorState
        title="No pudimos cargar el panel"
        description={getUserMessage(dashboard.error)}
        requestId={dashboard.error?.requestId}
        onRetry={dashboard.reload}
      />
    );
  } else {
    content = (
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            href="/admin/juegos"
            label="Juegos"
            value={data.games}
            detail="Registrados, incluidos inactivos y eliminados."
            icon={<GamepadIcon className="size-4" />}
          />
          <StatCard
            href="/admin/categorias"
            label="Categorías"
            value={data.categories}
            detail="Vigentes en el catálogo."
            icon={<TagIcon className="size-4" />}
          />
          <StatCard
            href="/admin/usuarios"
            label="Usuarios"
            value={data.users}
            detail="Cuentas registradas."
            icon={<UserIcon className="size-4" />}
          />
          <StatCard
            href="/admin/usuarios?estado=suspendidas"
            label="Suspendidas"
            value={data.suspended}
            detail="Cuentas sin acceso."
            icon={<ShieldIcon className="size-4" />}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <TopList id="top-comprados" title="Más comprados" entries={data.topPurchased} units={["compra", "compras"]} />
          <TopList id="top-deseados" title="Más deseados" entries={data.topWishlisted} units={["deseo", "deseos"]} />
        </div>
        <p className="text-sm text-fog-400">
          <Link href="/admin/estadisticas" className="inline-flex items-center gap-1 text-ice-300 hover:underline">
            <GridIcon className="size-4" />
            Ver estadísticas por período
          </Link>
        </p>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Panel de administración</p>
        <h1 className="text-3xl">Resumen</h1>
        <p className="text-fog-300">Cifras entregadas por el servidor en este momento.</p>
      </header>
      {content}
    </div>
  );
}
