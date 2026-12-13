"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { TextField } from "@/components/ui/TextField";
import { useAdminPopularity } from "@/hooks/use-admin";
import { getUserMessage } from "@/lib/errors";
import { formatDate, pluralize } from "@/lib/format";
import type { PopularityEntry } from "@/types/admin";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// El patrón deja pasar 2026-02-30: la fecha debe volver igual tras interpretarla.
function isRealDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`);
  return DATE_PATTERN.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const DEFAULT_LIMIT = 10;

interface Filters {
  desde: string;
  hasta: string;
  top: string;
}

function statsHref({ desde, hasta, top }: Filters): string {
  const params = new URLSearchParams();
  if (desde) params.set("desde", desde);
  if (hasta) params.set("hasta", hasta);
  if (top && top !== String(DEFAULT_LIMIT)) params.set("top", top);
  const query = params.toString();
  return query ? `/admin/estadisticas?${query}` : "/admin/estadisticas";
}

function validateFilters({ desde, hasta, top }: Filters): Partial<Filters> {
  const errors: Partial<Filters> = {};
  if (desde && !isRealDate(desde)) errors.desde = "Ingresa una fecha válida.";
  if (hasta && !isRealDate(hasta)) errors.hasta = "Ingresa una fecha válida.";
  if (!errors.desde && !errors.hasta && desde && hasta && desde > hasta) {
    errors.hasta = "Debe ser igual o posterior a la fecha de inicio.";
  }
  const limit = Number(top);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) errors.top = "Usa un número entre 1 y 100.";
  return errors;
}

function FiltersForm({ initial, onApply }: { initial: Filters; onApply: (filters: Filters) => void }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Filters>>({});
  const set = (field: keyof Filters, value: string) => setValues((current) => ({ ...current, [field]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = validateFilters(values);
    setErrors(next);
    if (Object.keys(next).length === 0) onApply(values);
  };

  return (
    <form onSubmit={submit} noValidate className="surface flex flex-wrap items-start gap-4 p-5">
      <TextField label="Desde" name="desde" type="date" value={values.desde} error={errors.desde} onChange={(event) => set("desde", event.target.value)} />
      <TextField label="Hasta" name="hasta" type="date" value={values.hasta} error={errors.hasta} onChange={(event) => set("hasta", event.target.value)} />
      <TextField
        label="Cantidad"
        name="top"
        type="number"
        min={1}
        max={100}
        inputMode="numeric"
        value={values.top}
        error={errors.top}
        onChange={(event) => set("top", event.target.value)}
      />
      <div className="flex gap-2 self-end">
        <Button type="submit">Aplicar</Button>
        <Button type="button" variant="ghost" onClick={() => onApply({ desde: "", hasta: "", top: String(DEFAULT_LIMIT) })}>
          Limpiar
        </Button>
      </div>
    </form>
  );
}

function Ranking({ id, title, entries, units }: { id: string; title: string; entries: PopularityEntry[]; units: [string, string] }) {
  const max = Math.max(1, ...entries.map((entry) => entry.count));
  return (
    <section className="surface flex flex-col gap-4 p-5" aria-labelledby={id}>
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-fog-400">Sin datos en este período.</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {entries.map((entry, index) => (
            <li key={entry.gameId} className="flex flex-col gap-1.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-fog-100">
                  {index + 1}. {entry.title}
                </span>
                <span className="whitespace-nowrap text-fog-400">{pluralize(entry.count, ...units)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-night-700" aria-hidden="true">
                <div className="h-full rounded-full bg-brand-400" style={{ width: `${(entry.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function periodLabel(from: string | null, to: string | null): string {
  const start = formatDate(from);
  const end = formatDate(to);
  if (start && end) return `Del ${start} al ${end}`;
  if (start) return `Desde el ${start}`;
  if (end) return `Hasta el ${end}`;
  return "Todo el historial";
}

export function StatsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters: Filters = {
    desde: searchParams.get("desde") ?? "",
    hasta: searchParams.get("hasta") ?? "",
    top: searchParams.get("top") ?? String(DEFAULT_LIMIT),
  };
  const valid = Object.keys(validateFilters(filters)).length === 0;
  // El servidor compara fecha y hora: el día de término se incluye completo.
  const stats = useAdminPopularity({
    from: valid && filters.desde ? `${filters.desde}T00:00:00` : null,
    to: valid && filters.hasta ? `${filters.hasta}T23:59:59` : null,
    limit: valid ? Number(filters.top) : DEFAULT_LIMIT,
  });

  let content;
  if (stats.status === "loading" || stats.status === "idle") {
    content = <LoadingState label="Calculando popularidad…" />;
  } else if (stats.status === "error" || !stats.data) {
    content = (
      <ErrorState
        title="No pudimos cargar las estadísticas"
        description={getUserMessage(stats.error)}
        requestId={stats.error?.requestId}
        onRetry={stats.reload}
      />
    );
  } else {
    content = (
      <>
        <p className="text-sm text-fog-300" aria-live="polite">
          {periodLabel(stats.data.dateFrom, stats.data.dateTo)}
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <Ranking id="mas-comprados" title="Más comprados" entries={stats.data.topPurchased} units={["compra", "compras"]} />
          <Ranking id="mas-deseados" title="Más deseados" entries={stats.data.topWishlisted} units={["deseo", "deseos"]} />
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Estadísticas de popularidad</h1>
        <p className="text-fog-300">Compras pagadas y juegos agregados a listas de deseados en el período elegido.</p>
      </header>
      <FiltersForm key={searchParams.toString()} initial={filters} onApply={(next) => router.push(statsHref(next))} />
      {valid ? null : <Alert tone="warning">Los filtros de la dirección no son válidos; se muestra todo el historial.</Alert>}
      {content}
    </div>
  );
}
