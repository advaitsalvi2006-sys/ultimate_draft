"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { DraftSetup, DraftSetupErrors } from "@/lib/draft-config";
import {
  CHARACTER_CATEGORIES,
  CPU_DIFFICULTIES,
  TEAM_SIZES,
  clampPasses,
  createDraftSetup,
  isRoleValid,
  validateDraftSetup,
} from "@/lib/draft-config";
import { DRAFT_MODES, type DraftModeId } from "@/lib/draft-modes";
import type { UniverseId } from "@/lib/universes";
import { UNIVERSE_MAP } from "@/lib/universes";

const STORAGE_KEY = "ultimate-draft:draft-setup";

let listeners: (() => void)[] = [];

function subscribe(listener: () => void) {
  listeners = [...listeners, listener];
  window.addEventListener("storage", listener);

  return () => {
    listeners = listeners.filter((item) => item !== listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): string | null {
  return window.sessionStorage.getItem(STORAGE_KEY);
}

function getServerSnapshot(): string | null {
  return null;
}

function writeSetup(setup: DraftSetup): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(setup));
  } catch {
    return;
  }

  listeners.slice().forEach((listener) => listener());
}

type DraftSetupContextValue = {
  setup: DraftSetup;
  update: (patch: Partial<DraftSetup>) => void;
  errors: DraftSetupErrors;
  validate: () => DraftSetupErrors;
  reset: () => void;
};

const DraftSetupContext = createContext<DraftSetupContextValue | null>(null);

function sanitizeSetup(
  stored: Partial<DraftSetup>,
  fallback: DraftSetup,
  keepFallbackUniverse: boolean,
  keepFallbackMode: boolean,
): DraftSetup {
  const storedUniverse =
    stored.universe && UNIVERSE_MAP[stored.universe]
      ? stored.universe
      : fallback.universe;

  const universe = keepFallbackUniverse ? fallback.universe : storedUniverse;

  const storedMode = DRAFT_MODES.find((item) => item.id === stored.mode)?.id;
  const mode = keepFallbackMode ? fallback.mode : storedMode;

  const cpuDifficulty = CPU_DIFFICULTIES.find(
    (item) => item.id === stored.cpuDifficulty,
  )?.id;

  const teamSize = TEAM_SIZES.find((item) => item === stored.teamSize);

  const category = CHARACTER_CATEGORIES.find(
    (item) => item.id === stored.category,
  )?.id;

  const role =
    typeof stored.role === "string" && isRoleValid(universe, stored.role)
      ? stored.role
      : fallback.role;

  return {
    universe,
    mode: mode ?? fallback.mode,
    player1Name:
      typeof stored.player1Name === "string"
        ? stored.player1Name
        : fallback.player1Name,
    player2Name:
      typeof stored.player2Name === "string"
        ? stored.player2Name
        : fallback.player2Name,
    cpuDifficulty: cpuDifficulty ?? fallback.cpuDifficulty,
    teamSize: teamSize ?? fallback.teamSize,
    passes:
      typeof stored.passes === "number"
        ? clampPasses(stored.passes)
        : fallback.passes,
    category: category ?? fallback.category,
    role,
  };
}

export function DraftSetupProvider({
  children,
  initialUniverse,
  initialMode,
}: {
  children: ReactNode;
  initialUniverse?: UniverseId;
  initialMode?: DraftModeId;
}) {
  const storedJson = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setup = useMemo(() => {
    const fallback = createDraftSetup(initialUniverse, initialMode);

    if (!storedJson) return fallback;

    try {
      return sanitizeSetup(
        JSON.parse(storedJson) as Partial<DraftSetup>,
        fallback,
        Boolean(initialUniverse),
        Boolean(initialMode),
      );
    } catch {
      return fallback;
    }
  }, [storedJson, initialMode, initialUniverse]);

  useEffect(() => {
    const universe = UNIVERSE_MAP[setup.universe];
    const root = document.documentElement;
    root.style.setProperty("--ud-accent", universe.accent);
    root.style.setProperty("--ud-accent-2", universe.accent2);
    root.style.setProperty("--ud-accent-ink", "#ffffff");
  }, [setup.universe]);

  const update = useCallback(
    (patch: Partial<DraftSetup>) => {
      const next = { ...setup, ...patch };

      if (patch.universe && patch.universe !== setup.universe) {
        if (!isRoleValid(patch.universe, next.role)) {
          next.role = "any";
        }
      }

      if (patch.passes !== undefined) {
        next.passes = clampPasses(patch.passes);
      }

      writeSetup(next);
    },
    [setup],
  );

  const validate = useCallback(() => validateDraftSetup(setup), [setup]);

  const reset = useCallback(() => {
    writeSetup(createDraftSetup(setup.universe));
  }, [setup.universe]);

  const value = useMemo(
    () => ({
      setup,
      update,
      errors: validateDraftSetup(setup),
      validate,
      reset,
    }),
    [setup, update, validate, reset],
  );

  return (
    <DraftSetupContext.Provider value={value}>
      {children}
    </DraftSetupContext.Provider>
  );
}

export function useDraftSetup(): DraftSetupContextValue {
  const context = useContext(DraftSetupContext);

  if (!context) {
    throw new Error("useDraftSetup must be used inside DraftSetupProvider");
  }

  return context;
}
