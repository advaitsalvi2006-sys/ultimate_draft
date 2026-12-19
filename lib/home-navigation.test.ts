import { describe, expect, it } from "vitest";

import { AVAILABLE_DRAFT_MODES, DRAFT_MODE_MAP } from "@/lib/draft-modes";
import { HOME_GAME_MODES } from "@/lib/home-modes";
import {
  SELECTABLE_UNIVERSES,
  UNIVERSE_MAP,
  universeDraftHref,
  universeRequiresFranchise,
} from "@/lib/universes";

describe("homepage navigation", () => {
  it("builds setup links for every selectable universe", () => {
    for (const universe of SELECTABLE_UNIVERSES) {
      const href = universeDraftHref(universe.id);
      const url = new URL(href, "http://localhost");

      expect(url.pathname).toBe("/draft");
      expect(url.searchParams.get("universe")).toBe(universe.id);
      expect(UNIVERSE_MAP[universe.id]).toBe(universe);
    }
  });

  it("routes scoped universes through franchise selection and direct universes through setup", () => {
    const franchiseUniverses = SELECTABLE_UNIVERSES.filter((universe) =>
      universeRequiresFranchise(universe.id),
    ).map((universe) => universe.id);

    expect(franchiseUniverses).toEqual([
      "anime",
      "cartoons",
      "movies",
      "games",
    ]);
    expect(universeRequiresFranchise("marvel")).toBe(false);
    expect(universeRequiresFranchise("dc")).toBe(false);
    expect(universeRequiresFranchise("multiverse")).toBe(false);
  });

  it("keeps only Local 1v1 and CPU modes playable from the homepage", () => {
    const available = HOME_GAME_MODES.filter(
      (mode) => mode.status === "available",
    );

    expect(available.map((mode) => mode.id)).toEqual(
      AVAILABLE_DRAFT_MODES.map((mode) => mode.id),
    );
    for (const mode of available) {
      expect(mode.href).toBe(`/draft?mode=${mode.id}`);
    }
    for (const mode of HOME_GAME_MODES.filter(
      (entry) => entry.status === "coming-soon",
    )) {
      expect(mode.href).toBeNull();
    }
  });

  it("uses accurate CPU mode copy", () => {
    const cpu = HOME_GAME_MODES.find((mode) => mode.id === "cpu");

    expect(cpu?.description).toMatch(/single Ultimate CPU opponent/i);
    expect(cpu?.description).not.toMatch(/three (AI opponents|distinct strategies)/i);
  });

  it("aligns shared mode statuses between draft modes and homepage cards", () => {
    for (const mode of HOME_GAME_MODES) {
      if (!(mode.id in DRAFT_MODE_MAP)) continue;

      const draftMode = DRAFT_MODE_MAP[mode.id as keyof typeof DRAFT_MODE_MAP];
      expect(mode.status === "available").toBe(
        draftMode.status === "available",
      );
      expect(mode.href !== null).toBe(draftMode.status === "available");
    }
  });
});
