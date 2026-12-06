import { describe, expect, it } from "vitest";

import { calculateBattleResult } from "@/lib/battle-engine";
import { charactersForUniverse } from "@/lib/characters";
import { chooseCpuAssignment, chooseCpuCharacter } from "@/lib/cpu-engine";
import type {
  CharacterCategory,
  CpuDifficulty,
  DraftConfig,
  TeamSize,
} from "@/lib/draft-config";
import { CPU_DEFAULT_NAME, buildDraftConfig } from "@/lib/draft-config";
import type { DraftState } from "@/lib/draft-engine";
import {
  assignCharacter,
  assignableSlots,
  createDraftState,
  drawCharacter,
  drawCharacterById,
  passCharacter,
} from "@/lib/draft-engine";
import { SELECTABLE_UNIVERSES, type UniverseId } from "@/lib/universes";

function createCpuConfig(
  universe: UniverseId = "marvel",
  difficulty: CpuDifficulty = "medium",
  teamSize: TeamSize = 5,
  role: DraftConfig["rules"]["role"] = "any",
  passes = 2,
  category: CharacterCategory = "all",
): DraftConfig {
  return {
    version: 1,
    universe,
    mode: "cpu",
    players: { one: "Challenger", two: CPU_DEFAULT_NAME },
    cpu: { difficulty },
    rules: {
      teamSize,
      passes,
      category,
      role,
    },
  };
}

function cpuTurn(
  config: DraftConfig,
  phase: DraftState["phase"] = "awaiting-draw",
): DraftState {
  const state = createDraftState(config, () => 0);
  return { ...state, currentPlayer: "player2", phase };
}

function fillTeam(
  state: DraftState,
  playerId: "player1" | "player2",
  characterIds: string[],
): DraftState {
  return {
    ...state,
    players: {
      ...state.players,
      [playerId]: {
        ...state.players[playerId],
        slots: state.players[playerId].slots.map((slot, index) => ({
          ...slot,
          characterId: characterIds[index] ?? null,
        })),
      },
    },
  };
}

describe("CPU decision engine", () => {
  it("makes randomized but valid Easy selections", () => {
    const state = cpuTurn(createCpuConfig("marvel", "easy"));
    const first = chooseCpuCharacter(state, () => 0);
    const second = chooseCpuCharacter(state, () => 0.999999);

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(first?.characterId).not.toBe(second?.characterId);
    expect(state.pool).toContain(first?.characterId);
    expect(state.pool).toContain(second?.characterId);
  });

  it("keeps Medium and Hard decisions deterministic for the same state", () => {
    for (const difficulty of ["medium", "hard"] as CpuDifficulty[]) {
      const state = cpuTurn(createCpuConfig("multiverse", difficulty));
      const first = chooseCpuCharacter(state, () => 0.1);
      const second = chooseCpuCharacter(state, () => 0.9);

      expect(first).toEqual(second);
    }
  });

  it("applies distinct decision rules at every difficulty", () => {
    const easy = chooseCpuCharacter(
      cpuTurn(createCpuConfig("multiverse", "easy")),
      () => 0,
    );
    const medium = chooseCpuCharacter(
      cpuTurn(createCpuConfig("multiverse", "medium")),
    );
    const hard = chooseCpuCharacter(
      cpuTurn(createCpuConfig("multiverse", "hard")),
    );

    expect(easy?.reason).toMatch(/random/i);
    expect(medium?.reason).toMatch(/balanced/i);
    expect(hard?.reason).toMatch(/projected battle value/i);
  });

  it.each(SELECTABLE_UNIVERSES.map((universe) => universe.id))(
    "selects an available character and valid role in %s",
    (universe) => {
      const state = cpuTurn(createCpuConfig(universe, "hard"));
      const decision = chooseCpuCharacter(state);

      expect(decision).not.toBeNull();
      expect(state.pool).toContain(decision?.characterId);
      expect(state.players.player2.slots.some((slot) => slot.id === decision?.slotId)).toBe(
        true,
      );
    },
  );

  it.each(SELECTABLE_UNIVERSES.map((universe) => universe.id))(
    "provides enough characters for two %s teams of ten",
    (universe) => {
      for (const category of ["heroes", "villains", "all"] as const) {
        expect(
          charactersForUniverse(universe, category).length,
        ).toBeGreaterThanOrEqual(20);
      }
    },
  );

  it.each([3, 5, 10] as TeamSize[])(
    "supports a %i-character CPU roster",
    (teamSize) => {
      const state = cpuTurn(
        createCpuConfig("multiverse", "hard", teamSize),
      );
      const decision = chooseCpuCharacter(state);

      expect(decision).not.toBeNull();
      expect(state.players.player2.slots).toHaveLength(teamSize);
    },
  );

  it("respects a locked role selection", () => {
    const state = cpuTurn(
      createCpuConfig("marvel", "hard", 5, "Captain"),
    );
    const decision = chooseCpuCharacter(state);

    expect(decision?.role).toBe("Captain");
    expect(decision?.slotId).toBe(
      state.players.player2.slots.find((slot) => slot.role === "Captain")?.id,
    );
  });

  it("uses a pass only when the CPU has passes remaining", () => {
    const withPasses = cpuTurn(
      createCpuConfig("marvel", "easy", 5, "any", 1),
      "awaiting-assignment",
    );
    const withoutPasses = cpuTurn(
      createCpuConfig("marvel", "easy", 5, "any", 0),
      "awaiting-assignment",
    );

    withPasses.currentCharacterId = withPasses.pool[0];
    withoutPasses.currentCharacterId = withoutPasses.pool[0];

    expect(chooseCpuAssignment(withPasses, () => 0)?.action).toBe("pass");
    expect(chooseCpuAssignment(withoutPasses, () => 0)?.action).toBe("pick");
  });

  it("draws and assigns a CPU pick without creating a duplicate", () => {
    const state = cpuTurn(createCpuConfig("dc", "medium"));
    const decision = chooseCpuCharacter(state);

    expect(decision).not.toBeNull();

    const drawn = drawCharacterById(state, decision!.characterId);
    expect(drawn.ok).toBe(true);

    if (!drawn.ok) return;

    const assignment = chooseCpuAssignment(drawn.state);
    expect(assignment?.action).toBe("pick");

    const assigned = assignCharacter(drawn.state, assignment!.slotId);
    expect(assigned.ok).toBe(true);

    if (!assigned.ok) return;

    expect(assigned.state.currentPlayer).toBe("player1");
    expect(assigned.state.history).toHaveLength(1);
    expect(assigned.state.history[0]?.characterId).toBe(decision?.characterId);
    expect(assigned.state.pool).not.toContain(decision?.characterId);
  });

  it("rejects a CPU draw when the pool is empty", () => {
    const state = cpuTurn(createCpuConfig("marvel", "medium"));
    const empty = { ...state, pool: [] };

    expect(chooseCpuCharacter(empty)).toBeNull();

    const result = drawCharacterById(empty, "marvel-thor");
    expect(result.ok).toBe(false);
  });

  it("completes every universe, filter and supported team size", () => {
    for (const universe of SELECTABLE_UNIVERSES) {
      for (const category of ["heroes", "villains", "all"] as const) {
        for (const teamSize of [3, 5, 10] as TeamSize[]) {
          let state = createDraftState(
            createCpuConfig(universe.id, "hard", teamSize, "any", 1, category),
            () => 0,
          );
          let safety = 0;

          while (state.phase !== "complete" && safety < 120) {
            safety += 1;

            if (state.currentPlayer === "player1") {
              const drawn = drawCharacter(state, () => 0);
              expect(drawn.ok).toBe(true);
              if (!drawn.ok) break;

              const slot = assignableSlots(drawn.state)[0];
              expect(slot).toBeDefined();
              if (!slot) break;

              const assigned = assignCharacter(drawn.state, slot.id);
              expect(assigned.ok).toBe(true);
              if (!assigned.ok) break;
              state = assigned.state;
              continue;
            }

            const decision = chooseCpuCharacter(state);
            expect(decision).not.toBeNull();
            if (!decision) break;

            const drawn = drawCharacterById(state, decision.characterId);
            expect(drawn.ok).toBe(true);
            if (!drawn.ok) break;

            const assignment = chooseCpuAssignment(drawn.state);
            expect(assignment).not.toBeNull();
            if (!assignment) break;

            const result =
              assignment.action === "pass"
                ? passCharacter(drawn.state)
                : assignCharacter(drawn.state, assignment.slotId);
            expect(result.ok).toBe(true);
            if (!result.ok) break;
            state = result.state;
          }

          expect(state.phase).toBe("complete");
          expect(state.history).toHaveLength(teamSize * 2);
          expect(
            new Set(state.history.map((pick) => pick.characterId)).size,
          ).toBe(teamSize * 2);
        }
      }
    }
  });

  it("uses the configured player and CPU names in battle results", () => {
    const config = createCpuConfig("multiverse", "hard", 3);
    const state = createDraftState(config, () => 0);
    const characters = charactersForUniverse("multiverse").map(
      (character) => character.id,
    );
    const playerOneTeam = fillTeam(
      state,
      "player1",
      characters.slice(0, 3),
    );
    const complete = {
      ...fillTeam(playerOneTeam, "player2", characters.slice(3, 6)),
      phase: "complete" as const,
    };

    const calculation = calculateBattleResult(complete);

    expect(calculation.ok).toBe(true);
    if (!calculation.ok) return;

    expect(calculation.result.teams.player1.playerName).toBe("Challenger");
    expect(calculation.result.teams.player2.playerName).toBe("Ultimate CPU");
  });

  it("builds the default CPU seat name into the draft config", () => {
    const config = buildDraftConfig({
      universe: "marvel",
      mode: "cpu",
      player1Name: "Challenger",
      player2Name: "",
      cpuDifficulty: "hard",
      teamSize: 5,
      passes: 2,
      category: "all",
      role: "any",
    });

    expect(config.players.two).toBe("Ultimate CPU");
    expect(config.cpu?.difficulty).toBe("hard");
  });
});
