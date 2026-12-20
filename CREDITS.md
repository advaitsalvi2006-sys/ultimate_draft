# Image Credits

No character, franchise, or universe artwork is currently included in Ultimate Draft. The application uses original CSS artwork, glyphs, initials, and gradients as fallbacks.

Public availability of an image does not grant permission to redistribute it. Nothing may be added to this project until its source, license, attribution requirements, and verification status are recorded.

## Asset Locations

- Character portraits: `public/characters/{universe}/{asset-key}.webp`
- Universe artwork: `public/universes/{asset-key}.webp`
- Franchise artwork: `public/franchises/{asset-key}.webp`

The corresponding metadata belongs in `lib/catalog/images.ts`. Do not add an asset without a manifest entry and a credit record here.

## Asset Record Template

| Field | Required value |
|---|---|
| Character or franchise | Canonical character ID, universe ID, or franchise ID |
| Asset key | Stable manifest key, without file extension |
| Source provider | Publisher, studio, artist, archive, or rights holder |
| Source URL | Original source page, when available |
| License or permission | Verified license or written permission |
| Attribution | Exact credit text required by the source |
| Terms verified | Date the source terms were checked |
| Verification status | Verified, pending, or restricted |

## Verified Assets

None.

## Pending Assets

None.

## Restricted Assets

None.
