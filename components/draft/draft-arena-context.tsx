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

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import type { DraftConfig, DraftSetupErrors } from "@/lib/draft-config";
import { buildDraftConfig, validateDraftSetup } from "@/lib/draft-config";
import type { DraftState } from "@/lib/draft-engine";
import {
  assignCharacter,
  createDraftState,
  drawCharacter,
  isDraftState,
  passCharacter,
  restartDraft,
} from "@/lib/draft-engine";

const STORAGE_KEY = "ultimate-draft:draft-state:v1";
const DRAW_DELAY = 420;

type StoredDraft = {
  signature: string;
  state: DraftState;
};

type ArenaStore = {
  draft: DraftState | null;
  signature: string | null;
  error: string | null;
  ready: boolean;
};

const SERVER_STORE: ArenaStore = {
  draft: null,
  signature: null,
  error: null,
  ready: false,
};

let store: ArenaStore = { ...SERVER_STORE };
let initialized = false;
let listeners: (() => void)[] = [];

function emit(): void {
  listeners.slice().forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners = [...listeners, listener];
  window.addEventListener("storage", listener);

  return () => {
    listeners = listeners.filter((item) => item !== listener);
    window.removeEventListener("storage", listener);
  };
}

function update(patch: Partial<ArenaStore>): void {
  store = { ...store, ...patch };
  emit();
}

function readStoredDraft(): StoredDraft | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredDraft>;

    if (!parsed || typeof parsed.signature !== "string") return null;
    if (!isDraftState(parsed.state)) return null;

    return { signature: parsed.signature, state: parsed.state };
  } catch {
    return null;
  }
}

function writeStoredDraft(signature: string, state: DraftState): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ signature, state } satisfies StoredDraft),
    );
  } catch {
    return;
  }
}

function ensureInitialized(): void {
  if (initialized) return;
  initialized = true;

  const stored = readStoredDraft();

  if (stored) {
    store = { ...store, draft: stored.state, signature: stored.signature };
  }
}

function getSnapshot(): ArenaStore {
  ensureInitialized();
  return store;
}

function getServerSnapshot(): ArenaStore {
  return SERVER_STORE;
}

type DraftArenaContextValue = {
  draft: DraftState | null;
  error: string | null;
  ready: boolean;
  config: DraftConfig;
  errors: DraftSetupErrors;
  start: () => void;
  assign: (slotId: string) => void;
  pass: () => void;
  restart: () => void;
  clearError: () => void;
};

const DraftArenaContext = createContext<DraftArenaContextValue | null>(null);

export function draftSignature(config: DraftConfig): string {
  return [
    config.universe,
    config.mode,
    config.rules.teamSize,
    config.rules.passes,
    config.rules.category,
    config.rules.role,
  ].join("|");
}

export function DraftArenaProvider({ children }: { children: ReactNode }) {
  const { setup } = useDraftSetup();
  const config = useMemo(() => buildDraftConfig(setup), [setup]);
  const errors = useMemo(() => validateDraftSetup(setup), [setup]);
  const signature = useMemo(() => draftSignature(config), [config]);

  const arena = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    update({ ready: true });
  }, []);

  const activeDraft =
    arena.signature === signature && arena.signature ? arena.draft : null;

  useEffect(() => {
    if (!arena.ready || !activeDraft) return;
    writeStoredDraft(signature, activeDraft);
  }, [arena.ready, activeDraft, signature]);

  useEffect(() => {
    if (!activeDraft || activeDraft.phase !== "awaiting-draw") return;

    const timer = window.setTimeout(() => {
      const latest = getSnapshot().draft;

      if (!latest || latest.phase !== "awaiting-draw") return;

      const result = drawCharacter(latest);

      if (!result.ok) {
        update({
          draft: { ...latest, phase: "pool-empty" },
          error: result.error,
        });
        return;
      }

      update({ draft: result.state, error: null });
    }, DRAW_DELAY);

    return () => window.clearTimeout(timer);
  }, [activeDraft, signature]);

  const start = useCallback(() => {
    update({
      draft: createDraftState(config),
      signature: draftSignature(config),
      error: null,
    });
  }, [config]);

  const assign = useCallback(
    (slotId: string) => {
      const current = getSnapshot().draft;

      if (!current) return;

      const result = assignCharacter(current, slotId);

      if (!result.ok) {
        update({ error: result.error });
        return;
      }

      update({ draft: result.state, error: null });
    },
    [],
  );

  const pass = useCallback(() => {
    const current = getSnapshot().draft;

    if (!current) return;

    const result = passCharacter(current);

    if (!result.ok) {
      update({ error: result.error });
      return;
    }

    update({ draft: result.state, error: null });
  }, []);

  const restart = useCallback(() => {
    const current = getSnapshot().draft;

    update({
      draft: current ? restartDraft(current) : createDraftState(config),
      signature: draftSignature(config),
      error: null,
    });
  }, [config]);

  const clearError = useCallback(() => update({ error: null }), []);

  const value = useMemo(
    () => ({
      draft: activeDraft,
      error: arena.error,
      ready: arena.ready,
      config,
      errors,
      start,
      assign,
      pass,
      restart,
      clearError,
    }),
    [
      activeDraft,
      arena.error,
      arena.ready,
      config,
      errors,
      start,
      assign,
      pass,
      restart,
      clearError,
    ],
  );

  return (
    <DraftArenaContext.Provider value={value}>
      {children}
    </DraftArenaContext.Provider>
  );
}

export function useDraftArena(): DraftArenaContextValue {
  const context = useContext(DraftArenaContext);

  if (!context) {
    throw new Error("useDraftArena must be used inside DraftArenaProvider");
  }

  return context;
}
