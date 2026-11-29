"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { BeakerIcon, ServerIcon } from "@/components/ui/icons";
import { useDemoTools } from "@/hooks/use-demo-tools";
import { getConfig } from "@/lib/config";
import type { MockScenario } from "@/types/mock";

/**
 * Indica SIEMPRE el modo activo (demostración honesta). En modo mock permite elegir un escenario
 * controlado y restablecer los datos simulados.
 */
export function DataSourceBar() {
  const { isMock, scenario, setScenario, scenarios, resetData } = useDemoTools();
  const selectId = useId();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isMock) {
    return (
      <div className="border-b border-pulse-500/30 bg-pulse-500/10">
        <p className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-1.5 text-xs text-pulse-200 sm:px-6 lg:px-8">
          <ServerIcon className="size-4 shrink-0" />
          <span>
            <strong className="font-semibold">Modo API</strong> · datos reales del backend FastAPI en{" "}
            <code className="font-mono">{getConfig().apiBaseUrl}</code>
          </span>
        </p>
      </div>
    );
  }

  const active = scenarios.find((option) => option.value === scenario);

  return (
    <div className="border-b border-warning-500/30 bg-warning-500/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-xs text-warning-300 sm:px-6 lg:px-8">
        <p className="flex items-center gap-2">
          <BeakerIcon className="size-4 shrink-0" />
          <span>
            <strong className="font-semibold">Modo simulado (mock)</strong> · datos de demostración
            guardados solo en este navegador; no se envían al servidor.
          </span>
        </p>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <label htmlFor={selectId} className="font-medium text-fog-200">
            Escenario
          </label>
          <select
            id={selectId}
            value={scenario}
            onChange={(event) => setScenario(event.target.value as MockScenario)}
            aria-describedby={`${selectId}-desc`}
            className="min-h-8 rounded-lg border border-night-500 bg-night-800 px-2 text-xs text-fog-100"
          >
            {scenarios.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span id={`${selectId}-desc`} className="sr-only">
            {active?.description}
          </span>
          <Button variant="ghost" size="sm" className="min-h-8 text-xs" onClick={() => setConfirmReset(true)}>
            Restablecer datos
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirmReset}
        title="¿Restablecer los datos simulados?"
        description="Se descartarán los cambios hechos en el modo mock (cuentas creadas, sesiones y demás) y se recargará la página con los datos iniciales."
        confirmLabel="Restablecer"
        confirmVariant="danger"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetData();
          window.location.reload();
        }}
      />
    </div>
  );
}
