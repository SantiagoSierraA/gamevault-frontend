"use client";

import { useDemoTools } from "@/hooks/use-demo-tools";

/** Credenciales de demostración, visibles SOLO en modo mock. */
export function DemoAccounts() {
  const { hints } = useDemoTools();
  if (!hints) return null;

  return (
    <details className="group rounded-xl border border-warning-500/30 bg-warning-500/5 px-4 py-3 text-sm">
      <summary className="cursor-pointer font-semibold text-warning-300">
        Cuentas de demostración (modo simulado)
      </summary>
      <ul className="mt-3 flex flex-col gap-2">
        {hints.accounts.map((account) => (
          <li key={account.email} className="flex flex-col rounded-lg bg-night-850/70 px-3 py-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-fog-400">{account.label}</span>
            <span className="break-all font-mono text-fog-100">{account.email}</span>
            <span className="font-mono text-fog-300">{account.password}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
