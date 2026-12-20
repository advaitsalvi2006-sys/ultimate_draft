"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

import {
  getCharacterImage,
  resolveCharacterImageSrc,
} from "@/lib/catalog/images";
import { UNIVERSE_MAP, type UniverseId } from "@/lib/universes";

type CharacterImageSubject = {
  id: string;
  name: string;
  universe: UniverseId;
};

export type CharacterImageAspect = "square" | "portrait" | "wide" | "fill";

const ASPECT_CLASS: Record<CharacterImageAspect, string> = {
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  wide: "aspect-video",
  fill: "",
};

function initialsFor(name: string): string {
  const parts = name.split(/[\s-]+/).filter(Boolean);

  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function getPatternStyle(seed: number): CSSProperties {
  if (seed % 3 === 0) {
    return {
      backgroundImage:
        "repeating-radial-gradient(circle at 86% 38%, transparent 0 15px, rgba(255,255,255,0.16) 15px 16px)",
    };
  }

  if (seed % 3 === 1) {
    return {
      backgroundImage:
        "repeating-linear-gradient(115deg, transparent 0 18px, rgba(255,255,255,0.15) 18px 25px)",
    };
  }

  return {
    backgroundImage:
      "radial-gradient(rgba(255,255,255,0.24) 1.5px, transparent 1.9px)",
    backgroundSize: "15px 15px",
  };
}

function CharacterArtworkFallback({
  character,
}: {
  character: CharacterImageSubject;
}) {
  const universe = UNIVERSE_MAP[character.universe] ?? UNIVERSE_MAP.multiverse;
  const pattern = getPatternStyle(
    hashString(`${character.id}:${character.name}`),
  );

  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 isolate overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at 16% 18%, ${universe.accent}dd 0%, transparent 48%), radial-gradient(circle at 88% 84%, ${universe.accent2}b8 0%, transparent 52%), linear-gradient(145deg, #0a1230 0%, #15214e 54%, #09162f 100%)`,
      }}
    >
      <span className="absolute inset-0" style={pattern} />
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#060c24]/80 to-transparent" />
      <span className="absolute -bottom-2 right-1 select-none font-display font-black uppercase leading-none tracking-[-0.08em] text-white/[0.16] [font-size:clamp(1.25rem,45cqw,6.5rem)]">
        {initialsFor(character.name)}
      </span>
    </span>
  );
}

export function CharacterImage({
  character,
  alt,
  aspect = "square",
  objectPosition,
  sizes = "(max-width: 640px) 100vw, 33vw",
  className = "",
}: {
  character: CharacterImageSubject;
  alt?: string;
  aspect?: CharacterImageAspect;
  objectPosition?: string;
  sizes?: string;
  className?: string;
}) {
  const image = getCharacterImage(character.id);
  const [renderState, setRenderState] = useState<{
    src: string | null;
    loaded: boolean;
    failed: boolean;
  }>({ src: null, loaded: false, failed: false });
  const src = image ? resolveCharacterImageSrc(image) : null;
  const loaded = renderState.src === src && renderState.loaded;
  const failed = renderState.src === src && renderState.failed;

  const showImage = Boolean(
    src && image?.status === "available" && !failed,
  );
  const state = failed
    ? "failed"
    : !image
      ? "missing"
      : image.status !== "available"
        ? image.status
        : loaded
          ? "loaded"
          : "loading";
  const resolvedAlt =
    alt ?? image?.alt ?? `${character.name} character portrait`;
  const resolvedObjectPosition =
    objectPosition ??
    (image?.focalPoint
      ? `${image.focalPoint.x * 100}% ${image.focalPoint.y * 100}%`
      : "center");

  return (
    <span
      data-character-image={character.id}
      data-image-state={state}
      className={`relative block overflow-hidden [container-type:inline-size] ${ASPECT_CLASS[aspect]} ${className}`}
    >
      {showImage && src ? (
        <>
          <Image
            src={src}
            alt={resolvedAlt}
            fill
            sizes={sizes}
            className="object-cover"
            style={{ objectPosition: resolvedObjectPosition }}
            onLoad={() =>
              setRenderState({ src, loaded: true, failed: false })
            }
            onError={() =>
              setRenderState({ src, loaded: false, failed: true })
            }
          />
          {!loaded && (
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-white/10"
            />
          )}
        </>
      ) : (
        <CharacterArtworkFallback character={character} />
      )}
    </span>
  );
}
