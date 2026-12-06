import { describe, expect, it } from "vitest";

import {
  BATTLE_SCORE_FORMULA,
  GENERAL_ROLE_WEIGHTS,
  ROLE_WEIGHTS,
  calculateBattleResult,
  isBattleResult,
  roleWeightsFor,
  scoreCharacter,
} from "@/lib/battle-engine";
import { charactersForUniverse } from "@/lib/characters";
import { overallRating, STAT_KEYS, type Character } from "@/lib/characters/types";
import type { DraftConfig, TeamSize } from "@/lib/draft-config";
import type { DraftPlayerState, DraftState } from "@/lib/draft-engine";
import { createDraftState, restartDraft } from "@/lib/draft-engine";
import { parseStoredDraft } from "@/lib/draft-storage";

function createConfig(teamSize: TeamSize): DraftConfig {
  return {
    version: 1,
    universe: "multiverse",
    mode: "local",
    players: { one: "Alpha", two: "Bravo" },
    cpu: null,
    rules: {
      teamSize,
      passes: 0,
      category: "all",
      role: "any",
    },
  };
}

function fillPlayer(
  player: DraftPlayerState,
  characterIds: string[],
): DraftPlayerState {
  return {
    ...player,
    slots: player.slots.map((slot, index) => ({
      ...slot,
      characterId: characterIds[index] ?? null,
    })),
  };
}

function createCompleteDraft(
  teamSize: TeamSize,
  player1Ids: string[],
  player2Ids: string[],
): DraftState {
  const base = createDraftState(createConfig(teamSize), () => 0);

  return {
    ...base,
    phase: "complete",
    currentCharacterId: null,
    players: {
      player1: fillPlayer(base.players.player1, player1Ids),
      player2: fillPlayer(base.players.player2, player2Ids),
    },
  };
}

const rankedCharacters = [...charactersForUniverse("multiverse", "all")].sort(
  (left, right) => overallRating(right.stats) - overallRating(left.stats),
);

function strongestTeam(teamSize: TeamSize): string[] {
  return rankedCharacters.slice(0, teamSize).map((character) => character.id);
}

function weakestTeam(teamSize: TeamSize): string[] {
  return rankedCharacters
    .slice(-teamSize)
    .map((character) => character.id);
}

describe("battle scoring", () => {
  it("uses fixed role weights that total 100 percent", () => {
    const profiles = [...Object.values(ROLE_WEIGHTS), GENERAL_ROLE_WEIGHTS];

    for (const weights of profiles) {
      const total = STAT_KEYS.reduce(
        (sum, statKey) => sum + weights[statKey],
        0,
      );

      expect(total).toBe(100);
      expect(STAT_KEYS.every((statKey) => weights[statKey] > 0)).toBe(true);
    }
  });

  it("scores a character with the documented weighted formula", () => {
    const character: Character = {
      id: "test-character",
      name: "Test Character",
      universe: "marvel",
      category: "hero",
      description: "Test fixture",
      stats: {
        power: 8000,
        skill: 7000,
        speed: 6000,
        durability: 5000,
        hax: 4000,
        iq: 3000,
        willpower: 9000,
        versatility: 1000,
      },
    };
    const weights = roleWeightsFor("Captain");
    const expected = Math.round(
      STAT_KEYS.reduce(
        (sum, statKey) => sum + character.stats[statKey] * weights[statKey],
        0,
      ) / 100,
    );

    expect(scoreCharacter(character, "Captain").score).toBe(expected);
    expect(BATTLE_SCORE_FORMULA).toContain("Team score = the sum");
  });

  it("changes a character's score when the assigned role changes", () => {
    const character = rankedCharacters.find(
      (entry) => entry.id === "marvel-spider-man",
    );

    expect(character).toBeDefined();

    const captainScore = scoreCharacter(character!, "Captain").score;
    const speedsterScore = scoreCharacter(character!, "Speedster").score;

    expect(captainScore).not.toBe(speedsterScore);
    expect(scoreCharacter(character!, "Captain").score).toBe(captainScore);
  });
});

describe("team battle calculation", () => {
  it.each([3, 5, 10] as TeamSize[])(
    "calculates complete teams of %i fighters",
    (teamSize) => {
      const state = createCompleteDraft(
        teamSize,
        strongestTeam(teamSize),
        weakestTeam(teamSize),
      );
      const calculation = calculateBattleResult(state);

      expect(calculation.ok).toBe(true);

      if (!calculation.ok) return;

      expect(calculation.result.teamSize).toBe(teamSize);
      expect(calculation.result.teams.player1.characters).toHaveLength(teamSize);
      expect(calculation.result.teams.player2.characters).toHaveLength(teamSize);
      expect(calculation.result.comparisons).toHaveLength(teamSize);
      expect(
        calculation.result.teams.player1.totalScore +
          calculation.result.teams.player2.totalScore,
      ).toBe(
        calculation.result.comparisons.reduce(
          (total, comparison) =>
            total + comparison.player1.score + comparison.player2.score,
          0,
        ),
      );
    },
  );

  it("calculates each team total from its character scores", () => {
    const state = createCompleteDraft(
      3,
      strongestTeam(3),
      weakestTeam(3),
    );
    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(true);

    if (!calculation.ok) return;

    expect(calculation.result.teams.player1.totalScore).toBe(
      calculation.result.teams.player1.characters.reduce(
        (total, character) => total + character.score,
        0,
      ),
    );
    expect(calculation.result.teams.player2.totalScore).toBe(
      calculation.result.teams.player2.characters.reduce(
        (total, character) => total + character.score,
        0,
      ),
    );
  });

  it("round trips a completed battle result through draft storage", () => {
    const state = createCompleteDraft(
      3,
      strongestTeam(3),
      weakestTeam(3),
    );
    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(true);

    if (!calculation.ok) return;

    const stored = parseStoredDraft(
      JSON.stringify({
        signature: "multiverse|local|3|0|all|any",
        state,
        result: calculation.result,
      }),
    );

    expect(stored?.result).toEqual(calculation.result);
  });

  it("declares the higher-scoring team as the winner", () => {
    const state = createCompleteDraft(
      3,
      strongestTeam(3),
      weakestTeam(3),
    );
    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(true);

    if (!calculation.ok) return;

    expect(calculation.result.outcome).toBe("player1");
    expect(calculation.result.winnerName).toBe("Alpha");
    expect(calculation.result.loserName).toBe("Bravo");
    expect(calculation.result.scoreDifference).toBeGreaterThan(0);
  });

  it("declares the lower-scoring team as the loser", () => {
    const state = createCompleteDraft(
      3,
      weakestTeam(3),
      strongestTeam(3),
    );
    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(true);

    if (!calculation.ok) return;

    expect(calculation.result.outcome).toBe("player2");
    expect(calculation.result.winnerName).toBe("Bravo");
    expect(calculation.result.loserName).toBe("Alpha");
  });

  it("declares a draw when both team totals are exactly equal", () => {
    const team = strongestTeam(3);
    const state = createCompleteDraft(3, team, [...team]);
    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(true);

    if (!calculation.ok) return;

    expect(calculation.result.outcome).toBe("draw");
    expect(calculation.result.winnerId).toBeNull();
    expect(calculation.result.winnerName).toBeNull();
    expect(calculation.result.loserId).toBeNull();
    expect(calculation.result.scoreDifference).toBe(0);
    expect(isBattleResult(calculation.result)).toBe(true);
  });

  it("rejects a battle when either team is incomplete", () => {
    const state = createCompleteDraft(
      3,
      strongestTeam(3),
      weakestTeam(3),
    );
    state.players.player2.slots[2] = {
      ...state.players.player2.slots[2],
      characterId: null,
    };

    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(false);

    if (calculation.ok) return;

    expect(calculation.error).toMatch(/fill every role/i);
  });

  it("rejects a battle until the draft phase is complete", () => {
    const state = createCompleteDraft(
      3,
      strongestTeam(3),
      weakestTeam(3),
    );
    state.phase = "awaiting-draw";

    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(false);

    if (calculation.ok) return;

    expect(calculation.error).toMatch(/draft must be complete/i);
  });

  it("rejects a stored result whose team totals were tampered with", () => {
    const state = createCompleteDraft(
      3,
      strongestTeam(3),
      weakestTeam(3),
    );
    const calculation = calculateBattleResult(state);

    expect(calculation.ok).toBe(true);

    if (!calculation.ok) return;

    const tampered = {
      ...calculation.result,
      teams: {
        ...calculation.result.teams,
        player1: {
          ...calculation.result.teams.player1,
          totalScore: calculation.result.teams.player1.totalScore + 1,
        },
      },
    };

    expect(isBattleResult(tampered)).toBe(false);
  });

  it("resets every roster when play again starts a rematch", () => {
    const state = createCompleteDraft(
      5,
      strongestTeam(5),
      weakestTeam(5),
    );
    const rematch = restartDraft(state);

    expect(rematch.phase).toBe("awaiting-draw");
    expect(rematch.history).toHaveLength(0);
    expect(rematch.pool.length).toBeGreaterThan(0);
    expect(
      rematch.players.player1.slots.every((slot) => slot.characterId === null),
    ).toBe(true);
    expect(
      rematch.players.player2.slots.every((slot) => slot.characterId === null),
    ).toBe(true);
  });
});
