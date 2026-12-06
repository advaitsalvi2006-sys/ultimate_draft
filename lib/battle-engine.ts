import type { Character, CharacterStats, StatKey } from "@/lib/characters/types";
import { STAT_KEYS } from "@/lib/characters/types";
import { getCharacter } from "@/lib/characters";
import type { DraftPlayerId, DraftPlayerState, DraftState } from "@/lib/draft-engine";

export const BATTLE_SCORE_VERSION = 1;

export const BATTLE_SCORE_FORMULA =
  "Character score = round((Power × weight + Skill × weight + Speed × weight + Durability × weight + Hax × weight + IQ × weight + Willpower × weight + Versatility × weight) ÷ 100). Team score = the sum of its character scores.";

export type BattleStatWeights = Record<StatKey, number>;

export type BattleCharacterScore = {
  characterId: string;
  characterName: string;
  slotId: string;
  role: string;
  label: string;
  score: number;
  stats: CharacterStats;
  weights: BattleStatWeights;
};

export type BattleTeamResult = {
  playerId: DraftPlayerId;
  playerName: string;
  totalScore: number;
  characters: BattleCharacterScore[];
};

export type BattleOutcome = DraftPlayerId | "draw";

export type BattleComparison = {
  role: string;
  player1: BattleCharacterScore;
  player2: BattleCharacterScore;
};

export type BattleResult = {
  version: 1;
  outcome: BattleOutcome;
  winnerId: DraftPlayerId | null;
  winnerName: string | null;
  loserId: DraftPlayerId | null;
  loserName: string | null;
  scoreDifference: number;
  teamSize: number;
  teams: Record<DraftPlayerId, BattleTeamResult>;
  comparisons: BattleComparison[];
};

export type BattleCalculation =
  | { ok: true; result: BattleResult }
  | { ok: false; error: string };

const SUPPORTED_TEAM_SIZES = [3, 5, 10];

function createWeights(
  power: number,
  skill: number,
  speed: number,
  durability: number,
  hax: number,
  iq: number,
  willpower: number,
  versatility: number,
): BattleStatWeights {
  return {
    power,
    skill,
    speed,
    durability,
    hax,
    iq,
    willpower,
    versatility,
  };
}

export const ROLE_WEIGHTS: Record<string, BattleStatWeights> = {
  Captain: createWeights(14, 15, 8, 12, 9, 16, 16, 10),
  Heavy: createWeights(22, 14, 6, 22, 8, 6, 12, 10),
  Bruiser: createWeights(20, 18, 11, 17, 9, 5, 13, 7),
  Speedster: createWeights(8, 16, 30, 6, 8, 9, 10, 13),
  Tech: createWeights(8, 14, 9, 9, 19, 23, 10, 8),
  Support: createWeights(6, 12, 9, 9, 15, 17, 14, 18),
  Justice: createWeights(12, 16, 10, 11, 12, 16, 15, 8),
  Tank: createWeights(16, 10, 5, 28, 8, 7, 16, 10),
  Mystic: createWeights(10, 13, 9, 9, 21, 20, 12, 6),
  Jutsu: createWeights(14, 16, 10, 8, 21, 14, 12, 5),
  Taijutsu: createWeights(18, 23, 16, 12, 6, 4, 14, 7),
  Summon: createWeights(15, 12, 9, 14, 15, 11, 13, 11),
  Wildcard: createWeights(13, 13, 13, 12, 12, 12, 12, 13),
  Gadget: createWeights(10, 14, 13, 8, 17, 20, 9, 9),
  Healer: createWeights(5, 11, 8, 9, 13, 18, 22, 14),
  Lead: createWeights(10, 15, 10, 9, 13, 18, 15, 10),
  Antagonist: createWeights(18, 14, 8, 15, 20, 13, 7, 5),
  Pro: createWeights(12, 18, 15, 10, 9, 12, 12, 12),
  Boss: createWeights(23, 15, 7, 22, 14, 8, 6, 5),
};

export const GENERAL_ROLE_WEIGHTS = createWeights(
  13,
  13,
  13,
  13,
  12,
  12,
  12,
  12,
);

export function roleWeightsFor(role: string): BattleStatWeights {
  return ROLE_WEIGHTS[role] ?? GENERAL_ROLE_WEIGHTS;
}

export function scoreCharacter(
  character: Character,
  role: string,
): BattleCharacterScore {
  const weights = roleWeightsFor(role);
  const score = Math.round(
    STAT_KEYS.reduce(
      (total, statKey) => total + character.stats[statKey] * weights[statKey],
      0,
    ) / 100,
  );

  return {
    characterId: character.id,
    characterName: character.name,
    slotId: "",
    role,
    label: role,
    score,
    stats: { ...character.stats },
    weights: { ...weights },
  };
}

function calculateTeam(
  player: DraftPlayerState,
): BattleTeamResult | { error: string } {
  const characters: BattleCharacterScore[] = [];

  for (const slot of player.slots) {
    if (!slot.characterId) {
      return { error: `${player.name} has an unfilled ${slot.label} slot.` };
    }

    const character = getCharacter(slot.characterId);

    if (!character) {
      return {
        error: `Character ${slot.characterId} could not be found in the database.`,
      };
    }

    characters.push({
      ...scoreCharacter(character, slot.role),
      slotId: slot.id,
      label: slot.label,
    });
  }

  return {
    playerId: player.id,
    playerName: player.name,
    totalScore: characters.reduce((total, character) => total + character.score, 0),
    characters,
  };
}

export function calculateBattleResult(state: DraftState): BattleCalculation {
  const teamSize = state.players.player1.slots.length;

  if (state.players.player2.slots.length !== teamSize) {
    return { ok: false, error: "Both teams must contain the same number of fighters." };
  }

  if (!SUPPORTED_TEAM_SIZES.includes(teamSize)) {
    return { ok: false, error: "Battle calculation supports teams of 3, 5 or 10." };
  }

  if (state.phase !== "complete") {
    return {
      ok: false,
      error: "The draft must be complete before the battle can begin.",
    };
  }

  if (
    state.players.player1.slots.some((slot) => !slot.characterId) ||
    state.players.player2.slots.some((slot) => !slot.characterId)
  ) {
    return {
      ok: false,
      error: "Both teams must fill every role before the battle can begin.",
    };
  }

  const player1 = calculateTeam(state.players.player1);
  const player2 = calculateTeam(state.players.player2);

  if ("error" in player1) return { ok: false, error: player1.error };
  if ("error" in player2) return { ok: false, error: player2.error };

  const scoreDifference = Math.abs(player1.totalScore - player2.totalScore);
  const outcome: BattleOutcome =
    player1.totalScore === player2.totalScore
      ? "draw"
      : player1.totalScore > player2.totalScore
        ? "player1"
        : "player2";

  const winnerId = outcome === "draw" ? null : outcome;
  const loserId =
    winnerId === "player1" ? "player2" : winnerId === "player2" ? "player1" : null;

  const comparisons = player1.characters.map((character, index) => ({
    role: character.role,
    player1: character,
    player2: player2.characters[index],
  }));

  return {
    ok: true,
    result: {
      version: 1,
      outcome,
      winnerId,
      winnerName: winnerId ? state.players[winnerId].name : null,
      loserId,
      loserName: loserId ? state.players[loserId].name : null,
      scoreDifference,
      teamSize,
      teams: {
        player1,
        player2,
      },
      comparisons,
    },
  };
}

function isCharacterScore(value: unknown): value is BattleCharacterScore {
  if (!value || typeof value !== "object") return false;

  const character = value as Partial<BattleCharacterScore>;
  const stats = character.stats;
  const weights = character.weights;

  if (
    typeof character.characterId !== "string" ||
    typeof character.characterName !== "string" ||
    typeof character.slotId !== "string" ||
    typeof character.role !== "string" ||
    typeof character.label !== "string" ||
    typeof character.score !== "number" ||
    !Number.isInteger(character.score) ||
    character.score < 0 ||
    !stats ||
    !weights
  ) {
    return false;
  }

  if (
    !STAT_KEYS.every(
      (statKey) =>
        typeof stats[statKey] === "number" &&
        Number.isFinite(stats[statKey]) &&
        stats[statKey] >= 0,
    )
  ) {
    return false;
  }

  if (
    !STAT_KEYS.every(
      (statKey) =>
        typeof weights[statKey] === "number" &&
        Number.isFinite(weights[statKey]) &&
        weights[statKey] > 0,
    )
  ) {
    return false;
  }

  return (
    STAT_KEYS.reduce((total, statKey) => total + weights[statKey], 0) === 100
  );
}

function isTeamResult(value: unknown): value is BattleTeamResult {
  if (!value || typeof value !== "object") return false;

  const team = value as Partial<BattleTeamResult>;

  return (
    (team.playerId === "player1" || team.playerId === "player2") &&
    typeof team.playerName === "string" &&
    typeof team.totalScore === "number" &&
    Number.isFinite(team.totalScore) &&
    team.totalScore >= 0 &&
    Array.isArray(team.characters) &&
    team.characters.every(isCharacterScore)
  );
}

export function isBattleResult(value: unknown): value is BattleResult {
  if (!value || typeof value !== "object") return false;

  const result = value as Partial<BattleResult>;

  if (result.version !== 1) return false;
  if (
    result.outcome !== "player1" &&
    result.outcome !== "player2" &&
    result.outcome !== "draw"
  ) {
    return false;
  }
  if (
    typeof result.scoreDifference !== "number" ||
    !Number.isFinite(result.scoreDifference) ||
    result.scoreDifference < 0
  ) {
    return false;
  }
  if (
    typeof result.teamSize !== "number" ||
    !Number.isInteger(result.teamSize) ||
    !SUPPORTED_TEAM_SIZES.includes(result.teamSize)
  ) {
    return false;
  }

  const player1 = result.teams?.player1;
  const player2 = result.teams?.player2;

  if (!isTeamResult(player1) || !isTeamResult(player2)) return false;
  if (player1.playerId !== "player1" || player2.playerId !== "player2") {
    return false;
  }
  if (
    player1.characters.length !== result.teamSize ||
    player2.characters.length !== result.teamSize
  ) {
    return false;
  }

  const player1Total = player1.characters.reduce(
    (total, character) => total + character.score,
    0,
  );
  const player2Total = player2.characters.reduce(
    (total, character) => total + character.score,
    0,
  );

  if (
    player1.totalScore !== player1Total ||
    player2.totalScore !== player2Total
  ) {
    return false;
  }

  const expectedDifference = Math.abs(player1Total - player2Total);
  if (result.scoreDifference !== expectedDifference) return false;

  const expectedOutcome: BattleOutcome =
    player1Total === player2Total
      ? "draw"
      : player1Total > player2Total
        ? "player1"
        : "player2";

  if (result.outcome !== expectedOutcome) return false;

  if (expectedOutcome === "draw") {
    if (
      result.winnerId !== null ||
      result.winnerName !== null ||
      result.loserId !== null ||
      result.loserName !== null
    ) {
      return false;
    }
  } else {
    const expectedLoserId =
      expectedOutcome === "player1" ? "player2" : "player1";
    const expectedWinner = expectedOutcome === "player1" ? player1 : player2;
    const expectedLoser = expectedLoserId === "player1" ? player1 : player2;

    if (
      result.winnerId !== expectedOutcome ||
      result.winnerName !== expectedWinner.playerName ||
      result.loserId !== expectedLoserId ||
      result.loserName !== expectedLoser.playerName
    ) {
      return false;
    }
  }

  if (!Array.isArray(result.comparisons)) return false;
  if (result.comparisons.length !== result.teamSize) return false;

  return result.comparisons.every((comparison, index) => {
    return (
      Boolean(comparison) &&
      typeof comparison.role === "string" &&
      isCharacterScore(comparison.player1) &&
      isCharacterScore(comparison.player2) &&
      comparison.player1.slotId === player1.characters[index].slotId &&
      comparison.player2.slotId === player2.characters[index].slotId
    );
  });
}
