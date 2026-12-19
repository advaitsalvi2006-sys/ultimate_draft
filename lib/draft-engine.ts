import type { DraftConfig } from "@/lib/draft-config";
import { resolveDraftCharacterPool } from "@/lib/catalog/scope";
import type { Character } from "@/lib/characters/types";
import { getCharacter } from "@/lib/characters";
import { buildTeamSlots } from "@/lib/draft-roles";
import type { UniverseId } from "@/lib/universes";

export type DraftPlayerId = "player1" | "player2";

export type TeamSlot = {
  id: string;
  role: string;
  label: string;
  characterId: string | null;
};

export type DraftPlayerState = {
  id: DraftPlayerId;
  name: string;
  slots: TeamSlot[];
  passesRemaining: number;
};

export type DraftPhase =
  | "awaiting-draw"
  | "awaiting-assignment"
  | "complete"
  | "pool-empty";

export type DraftPick = {
  turn: number;
  playerId: DraftPlayerId;
  characterId: string;
  slotId: string;
  role: string;
  label: string;
};

export type DraftState = {
  version: 1;
  universe: UniverseId;
  config: DraftConfig;
  players: Record<DraftPlayerId, DraftPlayerState>;
  pool: string[];
  currentCharacterId: string | null;
  phase: DraftPhase;
  currentPlayer: DraftPlayerId;
  turn: number;
  lockedRole: string | null;
  history: DraftPick[];
};

export type DraftResult =
  | { ok: true; state: DraftState }
  | { ok: false; state: DraftState; error: string };

export type RandomSource = () => number;

export const PLAYER_IDS: DraftPlayerId[] = ["player1", "player2"];

function otherPlayer(playerId: DraftPlayerId): DraftPlayerId {
  return playerId === "player1" ? "player2" : "player1";
}

export function shuffle<T>(items: T[], random: RandomSource = Math.random): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    const swap = result[index];
    result[index] = result[target];
    result[target] = swap;
  }

  return result;
}

function createPlayer(
  id: DraftPlayerId,
  name: string,
  universe: UniverseId,
  teamSize: number,
  lockedRole: string | null,
  passes: number,
): DraftPlayerState {
  return {
    id,
    name,
    slots: buildTeamSlots(id, universe, teamSize, lockedRole).map((seed) => ({
      ...seed,
      characterId: null,
    })),
    passesRemaining: passes,
  };
}

export function createDraftState(
  config: DraftConfig,
  random: RandomSource = Math.random,
): DraftState {
  const universe = config.universe;
  const lockedRole = config.rules.role === "any" ? null : config.rules.role;
  const pool = shuffle(
    resolveDraftCharacterPool(
      { universe, franchiseId: config.franchiseId },
      config.rules.category,
    ).map((character) => character.id),
    random,
  );

  return {
    version: 1,
    universe,
    config,
    players: {
      player1: createPlayer(
        "player1",
        config.players.one,
        universe,
        config.rules.teamSize,
        lockedRole,
        config.rules.passes,
      ),
      player2: createPlayer(
        "player2",
        config.players.two ?? "Player 2",
        universe,
        config.rules.teamSize,
        lockedRole,
        config.rules.passes,
      ),
    },
    pool,
    currentCharacterId: null,
    phase: "awaiting-draw",
    currentPlayer: "player1",
    turn: 1,
    lockedRole,
    history: [],
  };
}

export function restartDraft(
  state: DraftState,
  random: RandomSource = Math.random,
): DraftState {
  return createDraftState(state.config, random);
}

export function currentCharacter(state: DraftState): Character | null {
  return getCharacter(state.currentCharacterId);
}

export function openSlots(
  state: DraftState,
  playerId: DraftPlayerId = state.currentPlayer,
): TeamSlot[] {
  return state.players[playerId].slots.filter((slot) => !slot.characterId);
}

export function lockedSlotFor(
  state: DraftState,
  playerId: DraftPlayerId = state.currentPlayer,
): TeamSlot | null {
  if (!state.lockedRole) return null;
  return (
    state.players[playerId].slots.find(
      (slot) => !slot.characterId && slot.role === state.lockedRole,
    ) ?? null
  );
}

export function assignableSlots(state: DraftState): TeamSlot[] {
  const open = openSlots(state);
  const locked = lockedSlotFor(state);

  if (locked) return [locked];
  return open;
}

export function totalSlots(state: DraftState): number {
  return (
    state.players.player1.slots.length + state.players.player2.slots.length
  );
}

export function filledSlots(state: DraftState): number {
  return state.history.length;
}

export function remainingPoolSize(state: DraftState): number {
  return state.pool.length + (state.currentCharacterId ? 1 : 0);
}

export function currentRound(state: DraftState): number {
  const rounds = Math.ceil(state.players.player1.slots.length);
  return Math.min(rounds, Math.floor(state.history.length / 2) + 1);
}

export function totalRounds(state: DraftState): number {
  return state.players.player1.slots.length;
}

export function isDraftComplete(state: DraftState): boolean {
  return (
    state.players.player1.slots.every((slot) => slot.characterId) &&
    state.players.player2.slots.every((slot) => slot.characterId)
  );
}

export function drawCharacter(
  state: DraftState,
  random: RandomSource = Math.random,
): DraftResult {
  if (state.phase === "complete") {
    return { ok: false, state, error: "This draft is already finished." };
  }

  if (state.phase === "pool-empty") {
    return {
      ok: false,
      state,
      error: "The pool is empty. There is nothing left to draw.",
    };
  }

  if (state.phase !== "awaiting-draw") {
    return {
      ok: false,
      state,
      error: "Resolve the current reveal before drawing again.",
    };
  }

  if (state.pool.length === 0) {
    return {
      ok: false,
      state: { ...state, phase: "pool-empty" },
      error:
        "The character pool has run dry. Restart the draft for a fresh roster.",
    };
  }

  const index = Math.floor(random() * state.pool.length);
  const characterId = state.pool[index];
  const pool = state.pool.filter((_, position) => position !== index);

  return {
    ok: true,
    state: {
      ...state,
      pool,
      currentCharacterId: characterId,
      phase: "awaiting-assignment",
    },
  };
}

export function drawCharacterById(
  state: DraftState,
  characterId: string,
): DraftResult {
  if (state.phase === "complete") {
    return { ok: false, state, error: "This draft is already finished." };
  }

  if (state.phase === "pool-empty") {
    return {
      ok: false,
      state,
      error: "The pool is empty. There is nothing left to draw.",
    };
  }

  if (state.phase !== "awaiting-draw") {
    return {
      ok: false,
      state,
      error: "Resolve the current reveal before drawing again.",
    };
  }

  const index = state.pool.indexOf(characterId);

  if (index === -1) {
    return {
      ok: false,
      state,
      error: "That character is no longer available in the pool.",
    };
  }

  const pool = state.pool.filter((_, position) => position !== index);

  return {
    ok: true,
    state: {
      ...state,
      pool,
      currentCharacterId: characterId,
      phase: "awaiting-assignment",
    },
  };
}

export function assignCharacter(
  state: DraftState,
  slotId: string,
): DraftResult {
  if (state.phase !== "awaiting-assignment") {
    return {
      ok: false,
      state,
      error: "Draw a character before assigning one to a role.",
    };
  }

  if (!state.currentCharacterId) {
    return { ok: false, state, error: "There is no revealed character to place." };
  }

  const player = state.players[state.currentPlayer];
  const slot = player.slots.find((entry) => entry.id === slotId);

  if (!slot) {
    const foreign = state.players[otherPlayer(state.currentPlayer)].slots.find(
      (entry) => entry.id === slotId,
    );

    if (foreign?.characterId) {
      return {
        ok: false,
        state,
        error: `${foreign.label} is already filled and cannot be overwritten.`,
      };
    }

    return {
      ok: false,
      state,
      error: "That role does not belong to the active player.",
    };
  }

  if (slot.characterId) {
    return {
      ok: false,
      state,
      error: `${slot.label} is already filled and cannot be overwritten.`,
    };
  }

  const locked = lockedSlotFor(state);

  if (locked && slot.role !== locked.role) {
    return {
      ok: false,
      state,
      error: `This draft is locked to the ${locked.label} slot. Fill that one first.`,
    };
  }

  const players: DraftState["players"] = {
    ...state.players,
    [player.id]: {
      ...player,
      slots: player.slots.map((entry) =>
        entry.id === slot.id
          ? { ...entry, characterId: state.currentCharacterId }
          : entry,
      ),
    },
  };

  const pick: DraftPick = {
    turn: state.turn,
    playerId: player.id,
    characterId: state.currentCharacterId,
    slotId: slot.id,
    role: slot.role,
    label: slot.label,
  };

  const nextState: DraftState = {
    ...state,
    players,
    currentCharacterId: null,
    phase: "awaiting-draw",
    currentPlayer: otherPlayer(player.id),
    turn: state.turn + 1,
    history: [...state.history, pick],
  };

  if (isDraftComplete(nextState)) {
    return { ok: true, state: { ...nextState, phase: "complete" } };
  }

  return { ok: true, state: nextState };
}

export function passCharacter(
  state: DraftState,
  random: RandomSource = Math.random,
): DraftResult {
  if (state.phase !== "awaiting-assignment") {
    return {
      ok: false,
      state,
      error: "There is nothing to pass on yet.",
    };
  }

  if (!state.currentCharacterId) {
    return { ok: false, state, error: "There is no revealed character to pass." };
  }

  const player = state.players[state.currentPlayer];

  if (player.passesRemaining <= 0) {
    return {
      ok: false,
      state,
      error: `${player.name} has no passes left. Assign the character to a role.`,
    };
  }

  const pool = [...state.pool];
  const insertAt = Math.floor(random() * (pool.length + 1));
  pool.splice(insertAt, 0, state.currentCharacterId);

  return {
    ok: true,
    state: {
      ...state,
      pool,
      currentCharacterId: null,
      phase: "awaiting-draw",
      players: {
        ...state.players,
        [player.id]: {
          ...player,
          passesRemaining: player.passesRemaining - 1,
        },
      },
    },
  };
}

export function isDraftState(value: unknown): value is DraftState {
  if (!value || typeof value !== "object") return false;

  const state = value as Partial<DraftState>;

  if (state.version !== 1) return false;
  if (!state.config || typeof state.config !== "object") return false;
  if (!Array.isArray(state.pool)) return false;
  if (!Array.isArray(state.history)) return false;
  if (!state.players || typeof state.players !== "object") return false;

  const players = state.players as Record<string, DraftPlayerState>;

  return PLAYER_IDS.every((id) => {
    const player = players[id];
    return (
      Boolean(player) &&
      Array.isArray(player.slots) &&
      Number.isInteger(player.passesRemaining)
    );
  });
}
