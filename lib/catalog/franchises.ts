import type { Franchise, FranchiseId } from "@/lib/catalog/types";

export const FRANCHISES: Franchise[] = [
  {
    id: "marvel-universe",
    universeId: "marvel",
    name: "Marvel Universe",
    kind: "direct-universe",
  },
  {
    id: "dc-universe",
    universeId: "dc",
    name: "DC Universe",
    kind: "direct-universe",
  },
  {
    id: "anime-multiverse",
    universeId: "anime",
    name: "Anime Multiverse",
    kind: "aggregate",
  },
  {
    id: "naruto",
    universeId: "anime",
    name: "Naruto",
    kind: "franchise",
  },
  {
    id: "one-piece",
    universeId: "anime",
    name: "One Piece",
    kind: "franchise",
  },
  {
    id: "dragon-ball",
    universeId: "anime",
    name: "Dragon Ball",
    kind: "franchise",
  },
  {
    id: "jujutsu-kaisen",
    universeId: "anime",
    name: "Jujutsu Kaisen",
    kind: "franchise",
  },
  {
    id: "demon-slayer",
    universeId: "anime",
    name: "Demon Slayer",
    kind: "franchise",
  },
  {
    id: "attack-on-titan",
    universeId: "anime",
    name: "Attack on Titan",
    kind: "franchise",
  },
  {
    id: "bleach",
    universeId: "anime",
    name: "Bleach",
    kind: "franchise",
  },
  {
    id: "one-punch-man",
    universeId: "anime",
    name: "One-Punch Man",
    kind: "franchise",
  },
  {
    id: "black-clover",
    universeId: "anime",
    name: "Black Clover",
    kind: "franchise",
  },
  {
    id: "death-note",
    universeId: "anime",
    name: "Death Note",
    kind: "franchise",
  },
  {
    id: "hunter-x-hunter",
    universeId: "anime",
    name: "Hunter × Hunter",
    kind: "franchise",
  },
  {
    id: "cartoon-multiverse",
    universeId: "cartoons",
    name: "Cartoon Multiverse",
    kind: "aggregate",
  },
  {
    id: "ben-10",
    universeId: "cartoons",
    name: "Ben 10",
    kind: "franchise",
  },
  {
    id: "tom-and-jerry",
    universeId: "cartoons",
    name: "Tom and Jerry",
    kind: "franchise",
  },
  {
    id: "adventure-time",
    universeId: "cartoons",
    name: "Adventure Time",
    kind: "franchise",
  },
  {
    id: "asterix",
    universeId: "cartoons",
    name: "Asterix",
    kind: "franchise",
  },
  {
    id: "scooby-doo",
    universeId: "cartoons",
    name: "Scooby-Doo",
    kind: "franchise",
  },
  {
    id: "popeye",
    universeId: "cartoons",
    name: "Popeye",
    kind: "franchise",
  },
  {
    id: "looney-tunes",
    universeId: "cartoons",
    name: "Looney Tunes",
    kind: "franchise",
  },
  {
    id: "donald-duck",
    universeId: "cartoons",
    name: "Donald Duck",
    kind: "franchise",
  },
  {
    id: "the-wacky-races",
    universeId: "cartoons",
    name: "The Wacky Races",
    kind: "franchise",
  },
  {
    id: "thundercats",
    universeId: "cartoons",
    name: "ThunderCats",
    kind: "franchise",
  },
  {
    id: "the-powerpuff-girls",
    universeId: "cartoons",
    name: "The Powerpuff Girls",
    kind: "franchise",
  },
  {
    id: "movie-multiverse",
    universeId: "movies",
    name: "Movie Multiverse",
    kind: "aggregate",
  },
  {
    id: "harry-potter",
    universeId: "movies",
    name: "Harry Potter",
    kind: "franchise",
  },
  {
    id: "the-lord-of-the-rings",
    universeId: "movies",
    name: "The Lord of the Rings",
    kind: "franchise",
  },
  {
    id: "jurassic-park",
    universeId: "movies",
    name: "Jurassic Park",
    kind: "franchise",
  },
  {
    id: "the-terminator",
    universeId: "movies",
    name: "The Terminator",
    kind: "franchise",
  },
  {
    id: "alien",
    universeId: "movies",
    name: "Alien",
    kind: "franchise",
  },
  {
    id: "indiana-jones",
    universeId: "movies",
    name: "Indiana Jones",
    kind: "franchise",
  },
  {
    id: "the-matrix",
    universeId: "movies",
    name: "The Matrix",
    kind: "franchise",
  },
  {
    id: "john-wick",
    universeId: "movies",
    name: "John Wick",
    kind: "franchise",
  },
  {
    id: "mission-impossible",
    universeId: "movies",
    name: "Mission: Impossible",
    kind: "franchise",
  },
  {
    id: "top-gun",
    universeId: "movies",
    name: "Top Gun",
    kind: "franchise",
  },
  {
    id: "the-hunger-games",
    universeId: "movies",
    name: "The Hunger Games",
    kind: "franchise",
  },
  {
    id: "star-wars",
    universeId: "movies",
    name: "Star Wars",
    kind: "franchise",
  },
  {
    id: "inglourious-basterds",
    universeId: "movies",
    name: "Inglourious Basterds",
    kind: "franchise",
  },
  {
    id: "hannibal",
    universeId: "movies",
    name: "Hannibal",
    kind: "franchise",
  },
  {
    id: "video-game-multiverse",
    universeId: "games",
    name: "Video Game Multiverse",
    kind: "aggregate",
  },
  {
    id: "pokemon",
    universeId: "games",
    name: "Pokémon",
    kind: "franchise",
  },
  {
    id: "super-mario",
    universeId: "games",
    name: "Super Mario",
    kind: "franchise",
  },
  {
    id: "sonic",
    universeId: "games",
    name: "Sonic",
    kind: "franchise",
  },
  {
    id: "minecraft",
    universeId: "games",
    name: "Minecraft",
    kind: "franchise",
  },
  {
    id: "halo",
    universeId: "games",
    name: "Halo",
    kind: "franchise",
  },
  {
    id: "god-of-war",
    universeId: "games",
    name: "God of War",
    kind: "franchise",
  },
  {
    id: "the-witcher",
    universeId: "games",
    name: "The Witcher",
    kind: "franchise",
  },
  {
    id: "metal-gear",
    universeId: "games",
    name: "Metal Gear",
    kind: "franchise",
  },
  {
    id: "tomb-raider",
    universeId: "games",
    name: "Tomb Raider",
    kind: "franchise",
  },
  {
    id: "final-fantasy-vii",
    universeId: "games",
    name: "Final Fantasy VII",
    kind: "franchise",
  },
  {
    id: "the-legend-of-zelda",
    universeId: "games",
    name: "The Legend of Zelda",
    kind: "franchise",
  },
];

export const FRANCHISE_MAP = FRANCHISES.reduce(
  (franchises, franchise) => {
    if (franchises[franchise.id]) {
      throw new Error(`Duplicate franchise ID: ${franchise.id}`);
    }
    franchises[franchise.id] = franchise;
    return franchises;
  },
  Object.create(null) as Partial<Record<FranchiseId, Franchise>>,
);
