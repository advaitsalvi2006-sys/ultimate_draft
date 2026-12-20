import { describe, expect, it } from "vitest";

import type {
  BrandImageManifest,
  CharacterImage,
  CharacterImageManifest,
} from "@/lib/catalog/image-types";
import {
  formatCharacterImageCoverageReport,
  getBrandImage,
  getCharacterImage,
  getCharacterImageCoverage,
  getCharactersNeedingImages,
  resolveBrandImageSrc,
  resolveCharacterImageSrc,
  validateCharacterImageManifest,
} from "@/lib/catalog/images";
import {
  CANONICAL_CATALOG_CHARACTERS,
  SYNTHETIC_CATALOG_VARIANTS,
  charactersForFranchise,
} from "@/lib/catalog/roster";

const spiderManImage: CharacterImage = {
  assetKey: "marvel/spider-man",
  width: 1024,
  height: 1024,
  alt: "Spider-Man portrait",
  focalPoint: { x: 0.5, y: 0.32 },
  status: "available",
  source: {
    provider: "Ultimate Draft test fixture",
    license: "commissioned",
    attribution: "Ultimate Draft test fixture",
    termsVerifiedAt: "2026-01-01",
  },
};

const manifest: CharacterImageManifest = {
  "marvel-spider-man": spiderManImage,
};

const brandManifest: BrandImageManifest = {
  universe: {
    marvel: {
      ...spiderManImage,
      assetKey: "marvel/marvel-universe",
      alt: "Marvel universe artwork",
    },
  },
  franchise: {
    naruto: {
      ...spiderManImage,
      assetKey: "anime/naruto",
      alt: "Naruto franchise artwork",
    },
  },
};

describe("character image lookup", () => {
  it("finds a canonical character image", () => {
    expect(getCharacterImage("marvel-spider-man", manifest)).toBe(
      spiderManImage,
    );
  });

  it("inherits a canonical image for synthetic variants", () => {
    const variant = SYNTHETIC_CATALOG_VARIANTS.find(
      (character) => character.baseCharacterId === "marvel-spider-man",
    );

    expect(variant).toBeDefined();
    expect(getCharacterImage(variant?.id, manifest)).toBe(spiderManImage);
  });

  it("handles unknown and empty character IDs safely", () => {
    expect(getCharacterImage("not-a-character", manifest)).toBeNull();
    expect(getCharacterImage("", manifest)).toBeNull();
    expect(getCharacterImage(undefined, manifest)).toBeNull();
  });

  it("returns null when no manifest entry exists", () => {
    expect(getCharacterImage("dc-superman", manifest)).toBeNull();
  });

  it("handles unknown brand image IDs safely", () => {
    expect(getBrandImage("universe", "marvel")).toBeNull();
    expect(getBrandImage("franchise", "naruto")).toBeNull();
    expect(getBrandImage("universe", "not-a-universe")).toBeNull();
  });

  it("resolves separate universe and franchise brand assets", () => {
    const universeImage = getBrandImage("universe", "marvel", brandManifest);
    const franchiseImage = getBrandImage("franchise", "naruto", brandManifest);

    expect(universeImage).toBe(brandManifest.universe.marvel);
    expect(franchiseImage).toBe(brandManifest.franchise.naruto);
    expect(universeImage && resolveBrandImageSrc("universe", universeImage)).toBe(
      "/universes/marvel/marvel-universe.webp",
    );
    expect(
      franchiseImage && resolveBrandImageSrc("franchise", franchiseImage),
    ).toBe("/franchises/anime/naruto.webp");
  });

  it("resolves a local character image source", () => {
    expect(resolveCharacterImageSrc(spiderManImage)).toBe(
      "/characters/marvel/spider-man.webp",
    );
  });
});

describe("character image validation", () => {
  it("accepts a valid manifest", () => {
    expect(validateCharacterImageManifest(manifest)).toEqual([]);
  });

  it("reports duplicate asset keys", () => {
    const issues = validateCharacterImageManifest({
      "marvel-spider-man": spiderManImage,
      "marvel-iron-man": {
        ...spiderManImage,
        alt: "Iron Man portrait",
      },
    });

    expect(issues.some((issue) => issue.code === "duplicate-asset-key")).toBe(
      true,
    );
  });

  it("reports invalid image dimensions", () => {
    const issues = validateCharacterImageManifest({
      "marvel-spider-man": {
        ...spiderManImage,
        width: 0,
        height: -10,
      },
    });

    expect(issues.some((issue) => issue.code === "invalid-dimensions")).toBe(
      true,
    );
  });

  it("reports missing and unverified source metadata", () => {
    const issues = validateCharacterImageManifest({
      "marvel-spider-man": {
        ...spiderManImage,
        source: {
          provider: " ",
          license: "unverified",
        },
      },
    });
    const codes = issues.map((issue) => issue.code);

    expect(codes).toContain("missing-source-provider");
    expect(codes).toContain("unverified-license");
    expect(codes).toContain("missing-terms-verification");
  });

  it("reports unknown and non-canonical manifest keys", () => {
    const variant = SYNTHETIC_CATALOG_VARIANTS[0];
    const issues = validateCharacterImageManifest({
      "not-a-character": { ...spiderManImage, assetKey: "unknown/asset" },
      [variant.id]: { ...spiderManImage, assetKey: "variant/asset" },
    });
    const codes = issues.map((issue) => issue.code);

    expect(codes).toContain("unknown-character");
    expect(codes).toContain("non-canonical-character");
  });
});

describe("character image coverage", () => {
  it("separates canonical characters from synthetic variants", () => {
    const coverage = getCharacterImageCoverage(manifest);
    const spiderManVariants = SYNTHETIC_CATALOG_VARIANTS.filter(
      (character) => character.baseCharacterId === "marvel-spider-man",
    ).length;

    expect(coverage.canonical.total).toBe(
      CANONICAL_CATALOG_CHARACTERS.length,
    );
    expect(coverage.canonical.available).toBe(1);
    expect(coverage.canonical.missing).toBe(
      CANONICAL_CATALOG_CHARACTERS.length - 1,
    );
    expect(coverage.synthetic.total).toBe(
      SYNTHETIC_CATALOG_VARIANTS.length,
    );
    expect(coverage.synthetic.available).toBe(spiderManVariants);
    expect(coverage.runtime.total).toBe(
      CANONICAL_CATALOG_CHARACTERS.length +
        SYNTHETIC_CATALOG_VARIANTS.length,
    );
  });

  it("reports coverage by universe", () => {
    const coverage = getCharacterImageCoverage(manifest);

    expect(coverage.byUniverse.marvel.canonical.total).toBe(12);
    expect(coverage.byUniverse.marvel.canonical.available).toBe(1);
    expect(coverage.byUniverse.dc.canonical.total).toBe(12);
    expect(coverage.byUniverse.dc.canonical.available).toBe(0);
    expect(coverage.byUniverse.anime.canonical.total).toBe(110);
    expect(coverage.byUniverse.anime.canonical.missing).toBe(110);
    expect(coverage.byUniverse.anime.synthetic.total).toBe(0);
  });

  it("tracks Batch B Anime canonicals as missing images", () => {
    const existingIds = new Set([
      "anime-naruto",
      "anime-luffy",
      "anime-goku",
      "anime-frieza",
    ]);
    const batchBIds = ["naruto", "one-piece", "dragon-ball"].flatMap(
      (franchiseId) =>
        charactersForFranchise(franchiseId, false)
          .map((character) => character.id)
          .filter((id) => !existingIds.has(id)),
    );
    const needingImages = getCharactersNeedingImages(manifest);

    expect(batchBIds).toHaveLength(26);

    for (const id of batchBIds) {
      expect(getCharacterImage(id, manifest)).toBeNull();
      expect(
        needingImages.some((entry) => entry.characterId === id),
      ).toBe(true);
    }
  });

  it("reports coverage by franchise", () => {
    const coverage = getCharacterImageCoverage(manifest);

    expect(coverage.byFranchise["marvel-universe"].canonical.total).toBe(12);
    expect(coverage.byFranchise["marvel-universe"].canonical.available).toBe(
      1,
    );
    expect(coverage.byFranchise.naruto.canonical.total).toBe(10);
    expect(coverage.byFranchise.naruto.canonical.available).toBe(0);
    expect(coverage.byFranchise["one-piece"].canonical.total).toBe(10);
    expect(coverage.byFranchise["dragon-ball"].canonical.total).toBe(10);
    expect(coverage.byFranchise["attack-on-titan"].canonical.total).toBe(10);
    expect(coverage.byFranchise["jujutsu-kaisen"].canonical.total).toBe(10);
    expect(coverage.byFranchise["demon-slayer"].canonical.total).toBe(10);
    expect(coverage.byFranchise["death-note"].canonical.total).toBe(10);
    expect(coverage.byFranchise["hunter-x-hunter"].canonical.total).toBe(10);
    expect(coverage.byFranchise.bleach.canonical.total).toBe(10);
    expect(coverage.byFranchise["one-punch-man"].canonical.total).toBe(10);
    expect(coverage.byFranchise["black-clover"].canonical.total).toBe(10);
    expect(coverage.byFranchise["anime-multiverse"].canonical.total).toBe(110);
  });

  it("lists characters that still need usable images", () => {
    const needs = getCharactersNeedingImages(manifest);

    expect(needs).toHaveLength(CANONICAL_CATALOG_CHARACTERS.length - 1);
    expect(needs.some((entry) => entry.characterId === "marvel-spider-man")).toBe(
      false,
    );
    expect(needs.some((entry) => entry.characterId === "dc-superman")).toBe(
      true,
    );
  });

  it("formats a readable coverage report", () => {
    const report = formatCharacterImageCoverageReport(manifest);

    expect(report).toContain("Canonical: 1/170 available");
    expect(report).toContain("Marvel: 1/12 canonical available");
    expect(report).toContain("DC Universe: 0/12 canonical available");
  });
});
