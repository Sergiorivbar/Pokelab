/**
 * New Mega Evolutions available in Pokémon Champions
 * (introduced in Pokémon Legends: Z-A and the Mega Dimension DLC).
 *
 * These megas may not be present in PokeAPI yet, so we keep a local
 * fallback dataset. When PokeAPI already returns them via the
 * species.varieties endpoint the local data is merged/overridden only
 * for missing entries.
 *
 * Sources: Bulbapedia – Mega Evolution, Pokémon Champions, Pokémon
 * Legends: Z-A pages (April 2026).
 */

export interface ChampionsMegaEntry {
  /** Internal ID used only inside this app (≥90000 to avoid collisions). */
  id: number;
  /** PokeAPI ID for this mega (used for sprites/artwork). */
  spriteId: number;
  /** PokeAPI-style slug, e.g. "meganium-mega". */
  name: string;
  /** National Pokédex number of the base species. */
  baseSpeciesId: number;
  /** Base species name. */
  baseSpeciesName: string;
  /** Typing after Mega Evolving. */
  types: [string] | [string, string];
  /** Ability after Mega Evolving (PokeAPI slug). */
  ability: string;
  /** Ability display name (English). */
  abilityDisplay: string;
  /** Base stats (HP, Atk, Def, SpA, SpD, Spe). HP stays the same as the base. */
  stats: {
    hp: number;
    attack: number;
    defense: number;
    "special-attack": number;
    "special-defense": number;
    speed: number;
  };
}

// ---------- helpers for building a fake Pokemon object ----------

export function getChampionsMegaSpriteId(id: number): number {
  const entry = CHAMPIONS_MEGAS.find((e) => e.id === id);
  return entry ? entry.spriteId : id;
}

export function buildFakePokemon(entry: ChampionsMegaEntry) {
  return {
    id: entry.spriteId,
    name: entry.name,
    types: entry.types.map((t, i) => ({ slot: i + 1, type: { name: t, url: "" } })),
    stats: Object.entries(entry.stats).map(([name, base]) => ({
      base_stat: base,
      effort: 0,
      stat: { name, url: "" },
    })),
    abilities: [
      {
        ability: { name: entry.ability, url: "" },
        is_hidden: false,
        slot: 1,
      },
    ],
    moves: [], // inherits parent moves
    sprites: {},
    weight: 0,
    height: 0,
  };
}

// ---------- Main data ----------

export const CHAMPIONS_MEGAS: ChampionsMegaEntry[] = [
  // ── Legends: Z-A base game ──────────────────────────────────
  {
    id: 90001,
    spriteId: 10278,
    name: "clefable-mega",
    baseSpeciesId: 36,
    baseSpeciesName: "clefable",
    types: ["fairy", "flying"],
    ability: "magic-bounce",
    abilityDisplay: "Magic Bounce",
    stats: { hp: 95, attack: 80, defense: 93, "special-attack": 135, "special-defense": 110, speed: 70 },
  },
  {
    id: 90002,
    spriteId: 10279,
    name: "victreebel-mega",
    baseSpeciesId: 71,
    baseSpeciesName: "victreebel",
    types: ["grass", "poison"],
    ability: "innards-out",
    abilityDisplay: "Innards Out",
    stats: { hp: 80, attack: 125, defense: 85, "special-attack": 135, "special-defense": 95, speed: 70 },
  },
  {
    id: 90003,
    spriteId: 10280,
    name: "starmie-mega",
    baseSpeciesId: 121,
    baseSpeciesName: "starmie",
    types: ["water", "psychic"],
    ability: "huge-power",
    abilityDisplay: "Huge Power",
    stats: { hp: 60, attack: 100, defense: 105, "special-attack": 130, "special-defense": 105, speed: 120 },
  },
  {
    id: 90004,
    spriteId: 10281,
    name: "dragonite-mega",
    baseSpeciesId: 149,
    baseSpeciesName: "dragonite",
    types: ["dragon", "flying"],
    ability: "multiscale",
    abilityDisplay: "Multiscale",
    stats: { hp: 91, attack: 124, defense: 115, "special-attack": 145, "special-defense": 125, speed: 100 },
  },
  {
    id: 90005,
    spriteId: 10282,
    name: "meganium-mega",
    baseSpeciesId: 154,
    baseSpeciesName: "meganium",
    types: ["grass", "fairy"],
    ability: "mega-sol",
    abilityDisplay: "Mega Sol",
    stats: { hp: 80, attack: 92, defense: 115, "special-attack": 143, "special-defense": 115, speed: 80 },
  },
  {
    id: 90006,
    spriteId: 10283,
    name: "feraligatr-mega",
    baseSpeciesId: 160,
    baseSpeciesName: "feraligatr",
    types: ["water", "dragon"],
    ability: "dragonize",
    abilityDisplay: "Dragonize",
    stats: { hp: 85, attack: 160, defense: 125, "special-attack": 89, "special-defense": 93, speed: 78 },
  },
  {
    id: 90007,
    spriteId: 10284,
    name: "skarmory-mega",
    baseSpeciesId: 227,
    baseSpeciesName: "skarmory",
    types: ["steel", "flying"],
    ability: "stalwart",
    abilityDisplay: "Stalwart",
    stats: { hp: 65, attack: 140, defense: 110, "special-attack": 40, "special-defense": 100, speed: 110 },
  },
  {
    id: 90008,
    spriteId: 10285,
    name: "froslass-mega",
    baseSpeciesId: 478,
    baseSpeciesName: "froslass",
    types: ["ice", "ghost"],
    ability: "snow-warning",
    abilityDisplay: "Snow Warning",
    stats: { hp: 70, attack: 80, defense: 70, "special-attack": 140, "special-defense": 100, speed: 120 },
  },
  {
    id: 90009,
    spriteId: 10286,
    name: "emboar-mega",
    baseSpeciesId: 500,
    baseSpeciesName: "emboar",
    types: ["fire", "fighting"],
    ability: "mold-breaker",
    abilityDisplay: "Mold Breaker",
    stats: { hp: 110, attack: 148, defense: 75, "special-attack": 110, "special-defense": 110, speed: 75 },
  },
  {
    id: 90010,
    spriteId: 10287,
    name: "excadrill-mega",
    baseSpeciesId: 530,
    baseSpeciesName: "excadrill",
    types: ["ground", "steel"],
    ability: "piercing-drill",
    abilityDisplay: "Piercing Drill",
    stats: { hp: 110, attack: 165, defense: 100, "special-attack": 65, "special-defense": 65, speed: 103 },
  },
  {
    id: 90011,
    spriteId: 10291,
    name: "chandelure-mega",
    baseSpeciesId: 609,
    baseSpeciesName: "chandelure",
    types: ["ghost", "fire"],
    ability: "infiltrator",
    abilityDisplay: "Infiltrator",
    stats: { hp: 60, attack: 75, defense: 110, "special-attack": 175, "special-defense": 110, speed: 90 },
  },
  {
    id: 90012,
    spriteId: 10292,
    name: "chesnaught-mega",
    baseSpeciesId: 652,
    baseSpeciesName: "chesnaught",
    types: ["grass", "fighting"],
    ability: "bulletproof",
    abilityDisplay: "Bulletproof",
    stats: { hp: 88, attack: 137, defense: 172, "special-attack": 74, "special-defense": 115, speed: 44 },
  },
  {
    id: 90013,
    spriteId: 10293,
    name: "delphox-mega",
    baseSpeciesId: 655,
    baseSpeciesName: "delphox",
    types: ["fire", "psychic"],
    ability: "levitate",
    abilityDisplay: "Levitate",
    stats: { hp: 75, attack: 69, defense: 72, "special-attack": 159, "special-defense": 125, speed: 134 },
  },
  {
    id: 90014,
    spriteId: 10294,
    name: "greninja-mega",
    baseSpeciesId: 658,
    baseSpeciesName: "greninja",
    types: ["water", "dark"],
    ability: "protean",
    abilityDisplay: "Protean",
    stats: { hp: 72, attack: 125, defense: 77, "special-attack": 133, "special-defense": 81, speed: 142 },
  },
  {
    id: 90015,
    spriteId: 10296,
    name: "floette-eternal-mega",
    baseSpeciesId: 670,
    baseSpeciesName: "floette",
    types: ["fairy"],
    ability: "fairy-aura",
    abilityDisplay: "Fairy Aura",
    stats: { hp: 74, attack: 85, defense: 87, "special-attack": 155, "special-defense": 148, speed: 102 },
  },
  {
    id: 90016,
    spriteId: 10300,
    name: "hawlucha-mega",
    baseSpeciesId: 701,
    baseSpeciesName: "hawlucha",
    types: ["fighting", "flying"],
    ability: "no-guard",
    abilityDisplay: "No Guard",
    stats: { hp: 78, attack: 137, defense: 100, "special-attack": 74, "special-defense": 93, speed: 118 },
  },
  {
    id: 90017,
    spriteId: 10302,
    name: "drampa-mega",
    baseSpeciesId: 780,
    baseSpeciesName: "drampa",
    types: ["normal", "dragon"],
    ability: "berserk",
    abilityDisplay: "Berserk",
    stats: { hp: 78, attack: 85, defense: 110, "special-attack": 160, "special-defense": 116, speed: 36 },
  },

  // ── Mega Dimension DLC ──────────────────────────────────────
  {
    id: 90018,
    spriteId: 10304,
    name: "raichu-mega-x",
    baseSpeciesId: 26,
    baseSpeciesName: "raichu",
    types: ["electric"],
    ability: "lightning-rod",
    abilityDisplay: "Lightning Rod",
    stats: { hp: 60, attack: 135, defense: 95, "special-attack": 90, "special-defense": 95, speed: 110 },
  },
  {
    id: 90019,
    spriteId: 10305,
    name: "raichu-mega-y",
    baseSpeciesId: 26,
    baseSpeciesName: "raichu",
    types: ["electric"],
    ability: "volt-absorb",
    abilityDisplay: "Volt Absorb",
    stats: { hp: 60, attack: 100, defense: 55, "special-attack": 160, "special-defense": 80, speed: 130 },
  },
  {
    id: 90020,
    spriteId: 10306,
    name: "chimecho-mega",
    baseSpeciesId: 358,
    baseSpeciesName: "chimecho",
    types: ["psychic", "steel"],
    ability: "levitate",
    abilityDisplay: "Levitate",
    stats: { hp: 75, attack: 50, defense: 110, "special-attack": 135, "special-defense": 120, speed: 65 },
  },
  {
    id: 90021,
    spriteId: 10313,
    name: "golurk-mega",
    baseSpeciesId: 623,
    baseSpeciesName: "golurk",
    types: ["ground", "ghost"],
    ability: "unseen-fist",
    abilityDisplay: "Unseen Fist",
    stats: { hp: 89, attack: 159, defense: 105, "special-attack": 70, "special-defense": 105, speed: 55 },
  },
  {
    id: 90022,
    spriteId: 10314,
    name: "meowstic-mega",
    baseSpeciesId: 678,
    baseSpeciesName: "meowstic",
    types: ["psychic"],
    ability: "trace",
    abilityDisplay: "Trace",
    stats: { hp: 74, attack: 48, defense: 76, "special-attack": 143, "special-defense": 101, speed: 124 },
  },
  {
    id: 90023,
    spriteId: 10315,
    name: "crabominable-mega",
    baseSpeciesId: 740,
    baseSpeciesName: "crabominable",
    types: ["fighting", "ice"],
    ability: "iron-fist",
    abilityDisplay: "Iron Fist",
    stats: { hp: 97, attack: 157, defense: 122, "special-attack": 62, "special-defense": 107, speed: 33 },
  },
  {
    id: 90024,
    spriteId: 10320,
    name: "scovillain-mega",
    baseSpeciesId: 952,
    baseSpeciesName: "scovillain",
    types: ["grass", "fire"],
    ability: "spicy-spray",
    abilityDisplay: "Spicy Spray",
    stats: { hp: 65, attack: 138, defense: 85, "special-attack": 138, "special-defense": 85, speed: 75 },
  },
  {
    id: 90025,
    spriteId: 10321,
    name: "glimmora-mega",
    baseSpeciesId: 970,
    baseSpeciesName: "glimmora",
    types: ["rock", "poison"],
    ability: "adaptability",
    abilityDisplay: "Adaptability",
    stats: { hp: 83, attack: 90, defense: 105, "special-attack": 150, "special-defense": 96, speed: 101 },
  },
];

/**
 * Returns a map: baseSpeciesId → ChampionsMegaEntry[]
 * so lookups are O(1) per species.
 */
export function getChampionsMegasBySpecies(): Map<number, ChampionsMegaEntry[]> {
  const m = new Map<number, ChampionsMegaEntry[]>();
  for (const entry of CHAMPIONS_MEGAS) {
    const arr = m.get(entry.baseSpeciesId) || [];
    arr.push(entry);
    m.set(entry.baseSpeciesId, arr);
  }
  return m;
}

const _cache = getChampionsMegasBySpecies();

/** Get custom Champions megas for a given base species ID. */
export function getChampionsMegas(baseSpeciesId: number): ChampionsMegaEntry[] {
  return _cache.get(baseSpeciesId) || [];
}
