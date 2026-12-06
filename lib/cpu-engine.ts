import { scoreCharacter } from "@/lib/battle-engine";
import { getCharacter } from "@/lib/characters";
import {
  overallRating,
  STAT_KEYS,
  type Character,
  type CharacterStats,
} from "@/lib/characters/types";
import type { CpuDifficulty } from "@/lib/draft-config";
import type {
  DraftState,
  RandomSource,
  TeamSlot,
} from "@/lib/draft-engine";
import { assignableSlots } from "@/lib/draft-engine";

export type CpuCharacterDecision = {
  characterId: string;
  slotId: string;
  role: string;
  score: number;
  reason: string;
};

export type CpuAssignmentDecision = {
  action: "pick" | "pass";
  characterId: string;
  slotId: string;
  role: string;
  score: number;
  reason: string;
};

type Evaluation = {
  character: Character;
  slot: TeamSlot;
  roleScore: number;
  overallScore: number;
  counterBonus: number;
  compositionBonus: number;
  balanceBonus: number;
  value: number;
};

function difficultyFor(state: DraftState): CpuDifficulty {
  return state.config.cpu?.difficulty ?? "medium";
}

function randomIndex(length: number, random: RandomSource): number {
  const value = Math.min(0.999999, Math.max(0, random()));
  return Math.floor(value * length);
}

function teamCharacters(state: DraftState): Character[] {
  return state.players.player2.slots.flatMap((slot) => {
    const character = getCharacter(slot.characterId);
    return character ? [character] : [];
  });
}

function averageStats(characters: Character[]): CharacterStats | null {
  if (characters.length === 0) return null;

  return STAT_KEYS.reduce<CharacterStats>(
    (totals, statKey) => {
      totals[statKey] = Math.round(
        characters.reduce((sum, character) => sum + character.stats[statKey], 0) /
          characters.length,
      );
      return totals;
    },
    {
      power: 0,
      skill: 0,
      speed: 0,
      durability: 0,
      hax: 0,
      iq: 0,
      willpower: 0,
      versatility: 0,
    },
  );
}

function balanceValue(
  character: Character,
  state: DraftState,
): number {
  const existing = teamCharacters(state);
  if (existing.length === 0) return 600;

  const averages = averageStats(existing);
  if (!averages) return 600;

  const deviation = STAT_KEYS.reduce(
    (sum, statKey) =>
      sum + Math.abs(character.stats[statKey] - averages[statKey]),
    0,
  ) / STAT_KEYS.length;

  return Math.max(0, 1800 - deviation);
}

function compositionValue(character: Character, state: DraftState): number {
  const averages = averageStats(teamCharacters(state));
  if (!averages) return 0;

  const coverage = STAT_KEYS.reduce(
    (sum, statKey) =>
      sum + Math.max(0, character.stats[statKey] - averages[statKey]),
    0,
  ) / STAT_KEYS.length;

  return coverage;
}

function counterValue(
  character: Character,
  slot: TeamSlot,
  state: DraftState,
): number {
  const cpuSlotIndex = state.players.player2.slots.findIndex(
    (entry) => entry.id === slot.id,
  );
  const opponentSlot = state.players.player1.slots[cpuSlotIndex];

  if (!opponentSlot?.characterId) return 0;

  const opponent = getCharacter(opponentSlot.characterId);
  if (!opponent) return 0;

  const opponentScore = scoreCharacter(opponent, slot.role).score;
  const projectedScore = scoreCharacter(character, slot.role).score;

  return Math.max(0, projectedScore - opponentScore);
}

function roleScarcity(slot: TeamSlot, slots: TeamSlot[]): number {
  const matchingSlots = slots.filter((entry) => entry.role === slot.role).length;
  return Math.max(0, 2 - matchingSlots) * 140;
}

function evaluate(
  character: Character,
  slot: TeamSlot,
  slots: TeamSlot[],
  state: DraftState,
  difficulty: CpuDifficulty,
): Evaluation {
  const roleScore = scoreCharacter(character, slot.role).score;
  const overallScore = overallRating(character.stats);
  const counterBonus = counterValue(character, slot, state);
  const compositionBonus = compositionValue(character, state);
  const balanceBonus = balanceValue(character, state);
  const scarcityBonus = roleScarcity(slot, slots);

  const value =
    difficulty === "hard"
      ? roleScore + counterBonus * 0.18 + compositionBonus * 0.08 + scarcityBonus
      : roleScore * 0.8 + overallScore * 0.2 + balanceBonus * 0.25;

  return {
    character,
    slot,
    roleScore,
    overallScore,
    counterBonus,
    compositionBonus,
    balanceBonus,
    value,
  };
}

function compareEvaluations(left: Evaluation, right: Evaluation): number {
  if (left.value !== right.value) return right.value - left.value;
  if (left.roleScore !== right.roleScore) return right.roleScore - left.roleScore;
  if (left.character.id !== right.character.id) {
    return left.character.id.localeCompare(right.character.id);
  }
  return left.slot.id.localeCompare(right.slot.id);
}

function bestEvaluation(
  character: Character,
  slots: TeamSlot[],
  state: DraftState,
  difficulty: CpuDifficulty,
): Evaluation | null {
  const evaluations = slots.map((slot) =>
    evaluate(character, slot, slots, state, difficulty),
  );

  return evaluations.sort(compareEvaluations)[0] ?? null;
}

function reasonFor(
  evaluation: Evaluation,
  difficulty: CpuDifficulty,
): string {
  if (difficulty === "easy") {
    return "Random pool choice with a valid open role.";
  }

  if (difficulty === "medium") {
    return "Best balanced upgrade for the current roster.";
  }

  const counterText =
    evaluation.counterBonus > 0 ? " with a favorable matchup" : "";
  return `Highest projected battle value${counterText}.`;
}

export function chooseCpuCharacter(
  state: DraftState,
  random: RandomSource = Math.random,
): CpuCharacterDecision | null {
  if (
    state.config.mode !== "cpu" ||
    state.currentPlayer !== "player2" ||
    state.phase !== "awaiting-draw" ||
    state.pool.length === 0
  ) {
    return null;
  }

  const slots = assignableSlots(state);
  if (slots.length === 0) return null;

  const difficulty = difficultyFor(state);

  if (difficulty === "easy") {
    const character = getCharacter(
      state.pool[randomIndex(state.pool.length, random)],
    );

    if (!character) return null;

    const slot = slots[randomIndex(slots.length, random)];

    return {
      characterId: character.id,
      slotId: slot.id,
      role: slot.role,
      score: scoreCharacter(character, slot.role).score,
      reason: reasonFor(
        {
          character,
          slot,
          roleScore: scoreCharacter(character, slot.role).score,
          overallScore: overallRating(character.stats),
          counterBonus: 0,
          compositionBonus: 0,
          balanceBonus: 0,
          value: 0,
        },
        difficulty,
      ),
    };
  }

  const evaluations = state.pool.flatMap((characterId) => {
    const character = getCharacter(characterId);
    if (!character) return [];

    const evaluation = bestEvaluation(character, slots, state, difficulty);
    return evaluation ? [evaluation] : [];
  });

  const best = evaluations.sort(compareEvaluations)[0];
  if (!best) return null;

  return {
    characterId: best.character.id,
    slotId: best.slot.id,
    role: best.slot.role,
    score: best.roleScore,
    reason: reasonFor(best, difficulty),
  };
}

export function chooseCpuAssignment(
  state: DraftState,
  random: RandomSource = Math.random,
): CpuAssignmentDecision | null {
  if (
    state.config.mode !== "cpu" ||
    state.currentPlayer !== "player2" ||
    state.phase !== "awaiting-assignment" ||
    !state.currentCharacterId
  ) {
    return null;
  }

  const character = getCharacter(state.currentCharacterId);
  const slots = assignableSlots(state);

  if (!character || slots.length === 0) return null;

  const difficulty = difficultyFor(state);
  const passesRemaining = state.players.player2.passesRemaining;

  if (difficulty === "easy") {
    const slot = slots[randomIndex(slots.length, random)];
    const shouldPass = passesRemaining > 0 && random() < 0.1;

    return {
      action: shouldPass ? "pass" : "pick",
      characterId: character.id,
      slotId: slot.id,
      role: slot.role,
      score: scoreCharacter(character, slot.role).score,
      reason: shouldPass
        ? "Random pass while a valid role remains available."
        : "Random valid role assignment.",
    };
  }

  const current = bestEvaluation(character, slots, state, difficulty);
  if (!current) return null;

  const alternatives = state.pool.flatMap((characterId) => {
    const alternativeCharacter = getCharacter(characterId);
    if (!alternativeCharacter) return [];

    const evaluation = bestEvaluation(
      alternativeCharacter,
      slots,
      state,
      difficulty,
    );
    return evaluation ? [evaluation] : [];
  });

  const bestAlternative = alternatives.sort(compareEvaluations)[0];
  const shouldPass =
    passesRemaining > 0 &&
    bestAlternative !== undefined &&
    bestAlternative.value > current.value + (difficulty === "hard" ? 250 : 500);

  return {
    action: shouldPass ? "pass" : "pick",
    characterId: character.id,
    slotId: current.slot.id,
    role: current.slot.role,
    score: current.roleScore,
    reason: shouldPass
      ? "A stronger available character justifies using a pass."
      : reasonFor(current, difficulty),
  };
}
