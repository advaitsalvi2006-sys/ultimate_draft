import { FRANCHISES } from "@/lib/catalog/franchises";
import type {
  BrandImage,
  BrandImageKind,
  BrandImageManifest,
  CharacterImage,
  CharacterImageCoverage,
  CharacterImageManifest,
  CharacterImageNeed,
  ImageAvailabilityStatus,
  ImageCoverageBucket,
  ImageCoverageCounts,
  ImageValidationIssue,
} from "@/lib/catalog/image-types";
import {
  CANONICAL_CATALOG_CHARACTERS,
  CATALOG_CHARACTER_MAP,
  SYNTHETIC_CATALOG_VARIANTS,
} from "@/lib/catalog/roster";
import { CATALOG_UNIVERSES } from "@/lib/catalog/universes";

export const CHARACTER_IMAGE_BASE_PATH = "/characters";
export const UNIVERSE_IMAGE_BASE_PATH = "/universes";
export const FRANCHISE_IMAGE_BASE_PATH = "/franchises";
export const IMAGE_FILE_EXTENSION = ".webp";

export const CHARACTER_IMAGE_MANIFEST: CharacterImageManifest = {};

export const BRAND_IMAGE_MANIFEST: BrandImageManifest = {
  universe: {},
  franchise: {},
};

export function getCharacterImage(
  characterId: string | null | undefined,
  manifest: CharacterImageManifest = CHARACTER_IMAGE_MANIFEST,
): CharacterImage | null {
  if (!characterId) return null;

  const character = CATALOG_CHARACTER_MAP[characterId];
  if (!character) return null;

  const canonicalId =
    character.origin === "canonical"
      ? character.id
      : character.baseCharacterId;

  if (!canonicalId) return null;

  return manifest[canonicalId] ?? null;
}

export function getBrandImage(
  kind: BrandImageKind,
  id: string | null | undefined,
  manifest: BrandImageManifest = BRAND_IMAGE_MANIFEST,
): BrandImage | null {
  if (!id) return null;
  return manifest[kind][id] ?? null;
}

export function resolveCharacterImageSrc(image: CharacterImage): string {
  return `${CHARACTER_IMAGE_BASE_PATH}/${image.assetKey.replace(/^\/+/, "")}${IMAGE_FILE_EXTENSION}`;
}

export function resolveBrandImageSrc(
  kind: BrandImageKind,
  image: BrandImage,
): string {
  const base =
    kind === "universe"
      ? UNIVERSE_IMAGE_BASE_PATH
      : FRANCHISE_IMAGE_BASE_PATH;

  return `${base}/${image.assetKey.replace(/^\/+/, "")}${IMAGE_FILE_EXTENSION}`;
}

function emptyCounts(): ImageCoverageCounts {
  return {
    total: 0,
    available: 0,
    pending: 0,
    restricted: 0,
    missing: 0,
  };
}

function emptyBucket(): ImageCoverageBucket {
  return {
    canonical: emptyCounts(),
    synthetic: emptyCounts(),
    runtime: emptyCounts(),
  };
}

function addStatus(
  counts: ImageCoverageCounts,
  status: ImageAvailabilityStatus | "missing",
): void {
  counts.total += 1;
  counts[status] += 1;
}

function addToBucket(
  bucket: ImageCoverageBucket,
  origin: "canonical" | "synthetic",
  status: ImageAvailabilityStatus | "missing",
): void {
  addStatus(bucket[origin], status);
  addStatus(bucket.runtime, status);
}

function imageStatus(
  characterId: string,
  manifest: CharacterImageManifest,
): ImageAvailabilityStatus | "missing" {
  return getCharacterImage(characterId, manifest)?.status ?? "missing";
}

export function getCharacterImageCoverage(
  manifest: CharacterImageManifest = CHARACTER_IMAGE_MANIFEST,
): CharacterImageCoverage {
  const total = emptyBucket();
  const byUniverse = Object.fromEntries(
    CATALOG_UNIVERSES.map((universe) => [universe.id, emptyBucket()]),
  ) as CharacterImageCoverage["byUniverse"];
  const byFranchise = Object.fromEntries(
    FRANCHISES.map((franchise) => [franchise.id, emptyBucket()]),
  ) as CharacterImageCoverage["byFranchise"];

  for (const character of CANONICAL_CATALOG_CHARACTERS) {
    const status = imageStatus(character.id, manifest);

    addToBucket(total, "canonical", status);
    addToBucket(byUniverse[character.universe], "canonical", status);

    for (const franchiseId of character.franchiseIds) {
      addToBucket(byFranchise[franchiseId], "canonical", status);
    }
  }

  for (const variant of SYNTHETIC_CATALOG_VARIANTS) {
    const status = imageStatus(variant.id, manifest);

    addToBucket(total, "synthetic", status);
    addToBucket(byUniverse[variant.universe], "synthetic", status);

    for (const franchiseId of variant.franchiseIds) {
      addToBucket(byFranchise[franchiseId], "synthetic", status);
    }
  }

  return { ...total, byUniverse, byFranchise };
}

export function getCharactersNeedingImages(
  manifest: CharacterImageManifest = CHARACTER_IMAGE_MANIFEST,
): CharacterImageNeed[] {
  return CANONICAL_CATALOG_CHARACTERS.flatMap((character) => {
    const status = imageStatus(character.id, manifest);

    return status === "available"
      ? []
      : [
          {
            characterId: character.id,
            name: character.name,
            universe: character.universe,
            status,
          },
        ];
  });
}

export function formatCharacterImageCoverageReport(
  manifest: CharacterImageManifest = CHARACTER_IMAGE_MANIFEST,
): string {
  const coverage = getCharacterImageCoverage(manifest);
  const lines = [
    "Ultimate Draft character image coverage",
    `Canonical: ${coverage.canonical.available}/${coverage.canonical.total} available · ${coverage.canonical.missing} missing · ${coverage.canonical.pending} pending · ${coverage.canonical.restricted} restricted`,
    `Synthetic variants: ${coverage.synthetic.available}/${coverage.synthetic.total} inherited available · ${coverage.synthetic.missing} missing · ${coverage.synthetic.pending} pending · ${coverage.synthetic.restricted} restricted`,
    `Runtime total: ${coverage.runtime.available}/${coverage.runtime.total} available`,
    "By universe:",
  ];

  for (const universe of CATALOG_UNIVERSES) {
    const bucket = coverage.byUniverse[universe.id];
    lines.push(
      `- ${universe.name}: ${bucket.canonical.available}/${bucket.canonical.total} canonical available · ${bucket.canonical.missing} missing · ${bucket.synthetic.available}/${bucket.synthetic.total} variants inherited`,
    );
  }

  lines.push("By franchise:");
  for (const franchise of FRANCHISES) {
    const bucket = coverage.byFranchise[franchise.id];
    if (bucket.canonical.total === 0) continue;
    lines.push(
      `- ${franchise.name}: ${bucket.canonical.available}/${bucket.canonical.total} canonical available`,
    );
  }

  return lines.join("\n");
}

export function validateCharacterImageManifest(
  manifest: CharacterImageManifest = CHARACTER_IMAGE_MANIFEST,
): ImageValidationIssue[] {
  const issues: ImageValidationIssue[] = [];
  const assetKeys = new Map<string, string>();

  for (const [characterId, image] of Object.entries(manifest)) {
    const character = CATALOG_CHARACTER_MAP[characterId];

    if (!character) {
      issues.push({
        code: "unknown-character",
        entityId: characterId,
        assetKey: image.assetKey,
        message: `Image manifest references unknown character "${characterId}".`,
      });
    } else if (character.origin !== "canonical") {
      issues.push({
        code: "non-canonical-character",
        entityId: characterId,
        assetKey: image.assetKey,
        message: `Image manifest must target a canonical character, not "${characterId}".`,
      });
    }

    if (!/^[a-z0-9][a-z0-9/_-]*$/.test(image.assetKey)) {
      issues.push({
        code: "invalid-asset-key",
        entityId: characterId,
        assetKey: image.assetKey,
        message: `Asset key "${image.assetKey}" must use lowercase letters, numbers, slashes, underscores or hyphens.`,
      });
    }

    const previousOwner = assetKeys.get(image.assetKey);
    if (previousOwner) {
      issues.push({
        code: "duplicate-asset-key",
        entityId: characterId,
        assetKey: image.assetKey,
        message: `Asset key "${image.assetKey}" is already used by "${previousOwner}".`,
      });
    } else {
      assetKeys.set(image.assetKey, characterId);
    }

    if (
      !Number.isInteger(image.width) ||
      !Number.isInteger(image.height) ||
      image.width <= 0 ||
      image.height <= 0
    ) {
      issues.push({
        code: "invalid-dimensions",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Image width and height must be positive integers.",
      });
    }

    if (typeof image.alt !== "string") {
      issues.push({
        code: "invalid-alt",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Image alt text must be a string; use an empty string when decorative.",
      });
    }

    if (
      image.focalPoint &&
      (!Number.isFinite(image.focalPoint.x) ||
        !Number.isFinite(image.focalPoint.y) ||
        image.focalPoint.x < 0 ||
        image.focalPoint.x > 1 ||
        image.focalPoint.y < 0 ||
        image.focalPoint.y > 1)
    ) {
      issues.push({
        code: "invalid-focal-point",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Focal point coordinates must be between 0 and 1.",
      });
    }

    if (!image.source) {
      issues.push({
        code: "missing-source-provider",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Image source metadata is required.",
      });
      continue;
    }

    if (!image.source.provider.trim()) {
      issues.push({
        code: "missing-source-provider",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Image source provider is required.",
      });
    }

    if (
      image.source.sourceUrl !== undefined &&
      !/^https?:\/\//i.test(image.source.sourceUrl)
    ) {
      issues.push({
        code: "invalid-source-url",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Image source URL must be an absolute HTTP(S) URL.",
      });
    }

    if (
      image.source.license !== "commissioned" &&
      !image.source.sourceUrl
    ) {
      issues.push({
        code: "missing-source-url",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "A source URL is required unless the artwork is commissioned or project-owned.",
      });
    }

    if (image.source.license === "unverified") {
      issues.push({
        code: "unverified-license",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Image license has not been verified.",
      });
    }

    if (!image.source.termsVerifiedAt) {
      issues.push({
        code: "missing-terms-verification",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Terms verification date is required before an image can be published.",
      });
    } else if (Number.isNaN(Date.parse(image.source.termsVerifiedAt))) {
      issues.push({
        code: "invalid-terms-verification",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Terms verification date must be a valid date string.",
      });
    }

    if (
      (image.source.license === "cc-by" ||
        image.source.license === "public-domain") &&
      !image.source.attribution?.trim()
    ) {
      issues.push({
        code: "missing-attribution",
        entityId: characterId,
        assetKey: image.assetKey,
        message: "Attribution is required for Creative Commons and public-domain sources.",
      });
    }
  }

  return issues;
}
