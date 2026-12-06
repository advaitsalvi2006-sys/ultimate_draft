import type { BattleResult } from "@/lib/battle-engine";
import { isBattleResult } from "@/lib/battle-engine";
import type { DraftState } from "@/lib/draft-engine";
import { isDraftState } from "@/lib/draft-engine";

export const DRAFT_STORAGE_KEY = "ultimate-draft:draft-state:v1";
export const DRAFT_STORAGE_EVENT = "ultimate-draft:draft-storage";

export type StoredDraft = {
  signature: string;
  state: DraftState;
  result: BattleResult | null;
};

export function parseStoredDraft(raw: string | null): StoredDraft | null {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredDraft>;

    if (!parsed || typeof parsed.signature !== "string") return null;
    if (!isDraftState(parsed.state)) return null;

    return {
      signature: parsed.signature,
      state: parsed.state,
      result: isBattleResult(parsed.result) ? parsed.result : null,
    };
  } catch {
    return null;
  }
}

export function getStoredDraftSnapshot(): string | null {
  try {
    return window.localStorage.getItem(DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function readStoredDraft(): StoredDraft | null {
  return parseStoredDraft(getStoredDraftSnapshot());
}

export function writeStoredDraft(stored: StoredDraft): void {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(stored));
    window.dispatchEvent(new Event(DRAFT_STORAGE_EVENT));
  } catch {
    return;
  }
}

export function subscribeDraftStorage(listener: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === DRAFT_STORAGE_KEY) listener();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(DRAFT_STORAGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(DRAFT_STORAGE_EVENT, listener);
  };
}
