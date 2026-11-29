"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getConfig, type DataSource } from "@/lib/config";
import { demoService } from "@/services/demo.service";
import type { MockScenario } from "@/types/mock";

const SCENARIO_EVENT = "gv:mock-scenario-changed";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(SCENARIO_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SCENARIO_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Origen de datos activo y herramientas de demostración del modo mock. */
export function useDemoTools() {
  const dataSource: DataSource = getConfig().dataSource;
  const scenario = useSyncExternalStore<MockScenario>(
    subscribe,
    () => demoService.getScenario(),
    () => "normal",
  );

  const setScenario = useCallback((value: MockScenario) => demoService.setScenario(value), []);

  return {
    dataSource,
    isMock: dataSource === "mock",
    scenario,
    setScenario,
    scenarios: demoService.scenarios(),
    resetData: () => demoService.resetData(),
    hints: demoService.hints(),
  };
}
