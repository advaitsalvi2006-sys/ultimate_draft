"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { FranchiseId } from "@/lib/catalog/types";
import type { DraftSetup, DraftSetupErrors } from "@/lib/draft-config";
import {
  CHARACTER_CATEGORIES,
  CPU_DIFFICULTIES,
  TEAM_SIZES,
  clampPasses,
  createDraftSetup,
  isFranchiseValidForUniverse,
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

export type DraftSetupDefaults = {
  universe?: UniverseId;
  mode?: DraftModeId;
  franchiseId?: FranchiseId;
};

export function sanitizeSetup(
  stored: Partial<DraftSetup>,
  fallback: DraftSetup,
  keepFallbackUniverse: boolean,
  keepFallbackMode: boolean,
  preferFallbackFranchise = false,
): DraftSetup {
  const storedUniverse =
    stored.universe && UNIVERSE_MAP[stored.universe]
      ? stored.universe
      : fallback.universe;

  const universe = keepFallbackUniverse ? fallback.universe : storedUniverse;

  const fallbackFranchiseId =
    fallback.franchiseId !== undefined &&
    isFranchiseValidForUniverse(universe, fallback.franchiseId)
      ? fallback.franchiseId
      : undefined;
  const storedFranchiseId =
    typeof stored.franchiseId === "string" &&
    isFranchiseValidForUniverse(universe, stored.franchiseId)
      ? stored.franchiseId
      : undefined;
  const franchiseId =
    preferFallbackFranchise && fallbackFranchiseId !== undefined
      ? fallbackFranchiseId
      : (storedFranchiseId ?? fallbackFranchiseId);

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
    ...(franchiseId !== undefined ? { franchiseId } : {}),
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

export function parseStoredSetup(
  storedJson: string | null,
): Partial<DraftSetup> | null {
  if (!storedJson) return null;

  try {
    const parsed: unknown = JSON.parse(storedJson);

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    return parsed as Partial<DraftSetup>;
  } catch {
    return null;
  }
}

export function hydrateDraftSetup(
  stored: Partial<DraftSetup> | null | undefined,
  defaults: DraftSetupDefaults = {},
): DraftSetup {
  const fallback = createDraftSetup(defaults.universe, defaults.mode);
  const fallbackWithFranchise: DraftSetup =
    defaults.franchiseId !== undefined
      ? { ...fallback, franchiseId: defaults.franchiseId }
      : fallback;

  if (!stored) {
    return sanitizeSetup({}, fallbackWithFranchise, false, false, false);
  }

  return sanitizeSetup(
    stored,
    fallbackWithFranchise,
    defaults.universe !== undefined,
    defaults.mode !== undefined,
    defaults.franchiseId !== undefined,
  );
}

export function applyDraftSetupPatch(
  setup: DraftSetup,
  patch: Partial<DraftSetup>,
): DraftSetup {
  const next = { ...setup, ...patch };

  if (patch.universe && patch.universe !== setup.universe) {
    if (!isRoleValid(patch.universe, next.role)) {
      next.role = "any";
    }
  }

  if (patch.passes !== undefined) {
    next.passes = clampPasses(patch.passes);
  }

  if (
    next.franchiseId !== undefined &&
    !isFranchiseValidForUniverse(next.universe, next.franchiseId)
  ) {
    delete next.franchiseId;
  }

  return next;
}

export function resolveDraftSetupState(
  storedJson: string | null,
  defaults: DraftSetupDefaults = {},
  hydrated = false,
): DraftSetup {
  const stored = parseStoredSetup(storedJson);

  if (!hydrated) {
    return hydrateDraftSetup(stored, defaults);
  }

  return sanitizeSetup(stored ?? {}, createDraftSetup(), false, false, false);
}

export function updateDraftSetupSearchParams(
  currentSearch: string,
  setup: Pick<DraftSetup, "universe" | "mode" | "franchiseId">,
): string {
  const params = new URLSearchParams(currentSearch);

  params.set("universe", setup.universe);
  params.set("mode", setup.mode);

  if (setup.franchiseId !== undefined) {
    params.set("franchise", setup.franchiseId);
  } else {
    params.delete("franchise");
  }

  const nextSearch = params.toString();
  return nextSearch ? `?${nextSearch}` : "";
}

export function DraftSetupProvider({
  children,
  initialUniverse,
  initialMode,
  initialFranchiseId,
}: {
  children: ReactNode;
  initialUniverse?: UniverseId;
  initialMode?: DraftModeId;
  initialFranchiseId?: FranchiseId;
}) {
  const storedJson = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const [hydrated, setHydrated] = useState(false);
  const hydrationApplied = useRef(false);

  const defaults = useMemo<DraftSetupDefaults>(
    () => ({
      universe: initialUniverse,
      mode: initialMode,
      franchiseId: initialFranchiseId,
    }),
    [initialFranchiseId, initialMode, initialUniverse],
  );
  const hasInitialDefaults =
    initialUniverse !== undefined ||
    initialMode !== undefined ||
    initialFranchiseId !== undefined;

  const setup = useMemo(
    () => resolveDraftSetupState(storedJson, defaults, hydrated),
    [defaults, hydrated, storedJson],
  );

  useEffect(() => {
    if (hydrationApplied.current) return;
    hydrationApplied.current = true;

    const resolved = hydrateDraftSetup(parseStoredSetup(getSnapshot()), defaults);

    if (hasInitialDefaults) {
      writeSetup(resolved);
    }

    setHydrated(true);
  }, [defaults, hasInitialDefaults]);

  useEffect(() => {
    if (!hydrated || !hasInitialDefaults) return;

    const nextSearch = updateDraftSetupSearchParams(
      window.location.search,
      setup,
    );

    if (nextSearch === window.location.search) return;

    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${nextSearch}${window.location.hash}`,
    );
  }, [hasInitialDefaults, hydrated, setup]);

  useEffect(() => {
    const universe = UNIVERSE_MAP[setup.universe];
    const root = document.documentElement;
    root.style.setProperty("--ud-accent", universe.accent);
    root.style.setProperty("--ud-accent-2", universe.accent2);
    root.style.setProperty("--ud-accent-ink", "#ffffff");
  }, [setup.universe]);

  const update = useCallback(
    (patch: Partial<DraftSetup>) => {
      writeSetup(applyDraftSetupPatch(setup, patch));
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
