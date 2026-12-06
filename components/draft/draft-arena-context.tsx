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
import type { BattleResult } from "@/lib/battle-engine";
import type { DraftConfig, DraftSetupErrors } from "@/lib/draft-config";
import { buildDraftConfig, validateDraftSetup } from "@/lib/draft-config";
import type { DraftState } from "@/lib/draft-engine";
import {
  assignCharacter,
  createDraftState,
  drawCharacter,
  passCharacter,
  restartDraft,
} from "@/lib/draft-engine";
import {
  readStoredDraft,
  subscribeDraftStorage,
  writeStoredDraft,
} from "@/lib/draft-storage";

const DRAW_DELAY = 420;

type ArenaStore = {
  draft: DraftState | null;
  signature: string | null;
  result: BattleResult | null;
  error: string | null;
  ready: boolean;
};

const SERVER_STORE: ArenaStore = {
  draft: null,
  signature: null,
  result: null,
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

  const unsubscribeStorage = subscribeDraftStorage(() => {
    const stored = readStoredDraft();

    store = {
      ...store,
      draft: stored?.state ?? null,
      signature: stored?.signature ?? null,
      result: stored?.result ?? null,
    };

    emit();
  });

  return () => {
    listeners = listeners.filter((item) => item !== listener);
    unsubscribeStorage();
  };
}

function update(patch: Partial<ArenaStore>): void {
  store = { ...store, ...patch };
  emit();
}

function ensureInitialized(): void {
  if (initialized) return;
  initialized = true;

  const stored = readStoredDraft();

  if (stored) {
    store = {
      ...store,
      draft: stored.state,
      signature: stored.signature,
      result: stored.result,
    };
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
  result: BattleResult | null;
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
    const stored = readStoredDraft();

    update({
      draft: stored?.state ?? null,
      signature: stored?.signature ?? null,
      result: stored?.result ?? null,
      ready: true,
    });
  }, []);

  const activeDraft =
    arena.signature === signature && arena.signature ? arena.draft : null;
  const activeResult =
    arena.signature === signature && arena.signature ? arena.result : null;

  useEffect(() => {
    if (!activeDraft || activeDraft.phase !== "awaiting-draw") return;

    const timer = window.setTimeout(() => {
      const latest = getSnapshot().draft;

      if (!latest || latest.phase !== "awaiting-draw") return;

      const result = drawCharacter(latest);

      if (!result.ok) {
        const nextState = { ...latest, phase: "pool-empty" as const };

        update({
          draft: nextState,
          result: null,
          error: result.error,
        });
        writeStoredDraft({
          signature: draftSignature(latest.config),
          state: nextState,
          result: null,
        });
        return;
      }

      update({ draft: result.state, result: null, error: null });
      writeStoredDraft({
        signature: draftSignature(latest.config),
        state: result.state,
        result: null,
      });
    }, DRAW_DELAY);

    return () => window.clearTimeout(timer);
  }, [activeDraft, signature]);

  const start = useCallback(() => {
    const state = createDraftState(config);
    const nextSignature = draftSignature(config);

    update({
      draft: state,
      signature: nextSignature,
      result: null,
      error: null,
    });
    writeStoredDraft({
      signature: nextSignature,
      state,
      result: null,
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

      update({ draft: result.state, result: null, error: null });
      writeStoredDraft({
        signature: draftSignature(current.config),
        state: result.state,
        result: null,
      });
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
    update({ draft: result.state, result: null, error: null });
    writeStoredDraft({
      signature: draftSignature(current.config),
      state: result.state,
      result: null,
    });
  }, []);

  const restart = useCallback(() => {
    const current = getSnapshot().draft;
    const state = current ? restartDraft(current) : createDraftState(config);
    const nextSignature = current
      ? draftSignature(current.config)
      : draftSignature(config);

    update({
      draft: state,
      signature: nextSignature,
      result: null,
      error: null,
    });
    writeStoredDraft({
      signature: nextSignature,
      state,
      result: null,
    });
  }, [config]);

  const clearError = useCallback(() => update({ error: null }), []);

  const value = useMemo(
    () => ({
      draft: activeDraft,
      result: activeResult,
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
      activeResult,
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
