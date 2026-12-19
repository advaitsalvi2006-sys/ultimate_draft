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
import { chooseCpuAssignment, chooseCpuCharacter } from "@/lib/cpu-engine";
import type { DraftConfig, DraftSetupErrors } from "@/lib/draft-config";
import { buildDraftConfig, validateDraftSetup } from "@/lib/draft-config";
import type { DraftState } from "@/lib/draft-engine";
import {
  assignCharacter,
  createDraftState,
  drawCharacter,
  drawCharacterById,
  passCharacter,
  restartDraft,
} from "@/lib/draft-engine";
import {
  getDraftPoolPreview,
  type DraftPoolPreview,
} from "@/lib/draft-pool-preview";
import {
  readStoredDraft,
  subscribeDraftStorage,
  writeStoredDraft,
} from "@/lib/draft-storage";

const DRAW_DELAY = 420;
const CPU_THINK_DELAY = 650;
const CPU_REVEAL_DELAY = 900;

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
  poolPreview: DraftPoolPreview;
  start: () => void;
  assign: (slotId: string) => void;
  pass: () => void;
  restart: () => void;
  clearError: () => void;
};

const DraftArenaContext = createContext<DraftArenaContextValue | null>(null);

export function draftSignature(config: DraftConfig): string {
  const signature = [
    config.universe,
    config.mode,
    config.players.one,
    config.players.two ?? "",
    config.cpu?.difficulty ?? "",
    config.rules.teamSize,
    config.rules.passes,
    config.rules.category,
    config.rules.role,
  ].join("|");

  return config.franchiseId !== undefined
    ? `${signature}|franchise:${config.franchiseId}`
    : signature;
}

export function DraftArenaProvider({ children }: { children: ReactNode }) {
  const { setup } = useDraftSetup();
  const config = useMemo(() => buildDraftConfig(setup), [setup]);
  const errors = useMemo(() => validateDraftSetup(setup), [setup]);
  const poolPreview = useMemo(() => getDraftPoolPreview(config), [config]);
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
    arena.draft &&
    arena.signature === signature &&
    draftSignature(arena.draft.config) === signature
      ? arena.draft
      : null;
  const activeResult = activeDraft ? arena.result : null;

  useEffect(() => {
    if (!activeDraft) return;

    const isCpuTurn =
      activeDraft.config.mode === "cpu" &&
      activeDraft.currentPlayer === "player2";

    if (isCpuTurn && activeDraft.phase === "awaiting-draw") {
      const timer = window.setTimeout(() => {
        const latest = getSnapshot().draft;

        if (
          !latest ||
          latest.phase !== "awaiting-draw" ||
          draftSignature(latest.config) !== signature ||
          latest.config.mode !== "cpu" ||
          latest.currentPlayer !== "player2"
        ) {
          return;
        }

        const decision = chooseCpuCharacter(latest);

        if (!decision) {
          const nextState = { ...latest, phase: "pool-empty" as const };

          update({
            draft: nextState,
            result: null,
            error: "The CPU has no valid character or role left to select.",
          });
          writeStoredDraft({
            signature: draftSignature(latest.config),
            state: nextState,
            result: null,
          });
          return;
        }

        const result = drawCharacterById(latest, decision.characterId);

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
      }, CPU_THINK_DELAY);

      return () => window.clearTimeout(timer);
    }

    if (isCpuTurn && activeDraft.phase === "awaiting-assignment") {
      const timer = window.setTimeout(() => {
        const latest = getSnapshot().draft;

        if (
          !latest ||
          latest.phase !== "awaiting-assignment" ||
          draftSignature(latest.config) !== signature ||
          latest.config.mode !== "cpu" ||
          latest.currentPlayer !== "player2"
        ) {
          return;
        }

        const decision = chooseCpuAssignment(latest);

        if (!decision) {
          const nextState = { ...latest, phase: "pool-empty" as const };

          update({
            draft: nextState,
            result: null,
            error: "The CPU has no valid role available for this reveal.",
          });
          writeStoredDraft({
            signature: draftSignature(latest.config),
            state: nextState,
            result: null,
          });
          return;
        }

        const result =
          decision.action === "pass"
            ? passCharacter(latest)
            : assignCharacter(latest, decision.slotId);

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
      }, CPU_REVEAL_DELAY);

      return () => window.clearTimeout(timer);
    }

    if (activeDraft.phase !== "awaiting-draw") return;

    const timer = window.setTimeout(() => {
      const latest = getSnapshot().draft;

      if (
        !latest ||
        latest.phase !== "awaiting-draw" ||
        draftSignature(latest.config) !== signature
      ) {
        return;
      }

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
    const firstError = Object.values(errors)[0];

    if (firstError) {
      update({ error: firstError });
      return;
    }

    if (!poolPreview.isSufficient) {
      update({
        error:
          poolPreview.reason ??
          "The selected pool cannot satisfy the draft requirements.",
      });
      return;
    }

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
  }, [config, errors, poolPreview]);

  const assign = useCallback(
    (slotId: string) => {
      const current = getSnapshot().draft;

      if (!current) return;

      if (
        current.config.mode === "cpu" &&
        current.currentPlayer === "player2"
      ) {
        update({ error: "Ultimate CPU is choosing right now." });
        return;
      }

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

      if (
        current.config.mode === "cpu" &&
        current.currentPlayer === "player2"
      ) {
        update({ error: "Ultimate CPU is choosing right now." });
        return;
      }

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
    const firstError = Object.values(errors)[0];

    if (firstError) {
      update({ error: firstError });
      return;
    }

    if (!poolPreview.isSufficient) {
      update({
        error:
          poolPreview.reason ??
          "The selected pool cannot satisfy the draft requirements.",
      });
      return;
    }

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
  }, [config, errors, poolPreview]);

  const clearError = useCallback(() => update({ error: null }), []);

  const value = useMemo(
    () => ({
      draft: activeDraft,
      result: activeResult,
      error: arena.error,
      ready: arena.ready,
      config,
      errors,
      poolPreview,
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
      poolPreview,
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
