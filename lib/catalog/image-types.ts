import type { CatalogUniverseId, FranchiseId } from "@/lib/catalog/types";

export type ImageAvailabilityStatus = "available" | "pending" | "restricted";

export type ImageLicense =
  | "official-licensed"
  | "press-kit"
  | "cc-by"
  | "public-domain"
  | "commissioned"
  | "fan-permission"
  | "unverified";

export type ImageSource = {
  provider: string;
  sourceUrl?: string;
  license: ImageLicense;
  attribution?: string;
  termsVerifiedAt?: string;
};

export type ImageFocalPoint = {
  x: number;
  y: number;
};

export type ImageAssetMetadata = {
  assetKey: string;
  width: number;
  height: number;
  alt: string;
  focalPoint?: ImageFocalPoint;
  status: ImageAvailabilityStatus;
  source: ImageSource;
};

export type CharacterImage = ImageAssetMetadata;

export type BrandImageKind = "universe" | "franchise";

export type BrandImage = ImageAssetMetadata;

export type CharacterImageManifest = Readonly<
  Record<string, CharacterImage>
>;

export type BrandImageManifest = Readonly<{
  universe: Readonly<Record<string, BrandImage>>;
  franchise: Readonly<Record<string, BrandImage>>;
}>;

export type ImageValidationIssueCode =
  | "unknown-character"
  | "non-canonical-character"
  | "invalid-asset-key"
  | "duplicate-asset-key"
  | "invalid-dimensions"
  | "invalid-alt"
  | "invalid-focal-point"
  | "missing-source-provider"
  | "invalid-source-url"
  | "missing-source-url"
  | "unverified-license"
  | "missing-terms-verification"
  | "invalid-terms-verification"
  | "missing-attribution";

export type ImageValidationIssue = {
  code: ImageValidationIssueCode;
  entityId: string;
  assetKey?: string;
  message: string;
};

export type ImageCoverageCounts = {
  total: number;
  available: number;
  pending: number;
  restricted: number;
  missing: number;
};

export type ImageCoverageBucket = {
  canonical: ImageCoverageCounts;
  synthetic: ImageCoverageCounts;
  runtime: ImageCoverageCounts;
};

export type CharacterImageCoverage = ImageCoverageBucket & {
  byUniverse: Record<CatalogUniverseId, ImageCoverageBucket>;
  byFranchise: Record<FranchiseId, ImageCoverageBucket>;
};

export type CharacterImageNeed = {
  characterId: string;
  name: string;
  universe: CatalogUniverseId;
  status: "missing" | "pending" | "restricted";
};
