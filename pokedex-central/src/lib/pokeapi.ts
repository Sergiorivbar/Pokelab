import type { Lang } from "@/lib/i18n";
import { CHAMPIONS_MEGAS } from "@/data/championsMegas";

const BASE_URL = "https://pokeapi.co/api/v2";

export interface PokemonListItem {
  name: string;
  url: string;
  id: number;
}

export interface PokemonStat {
  base_stat: number;
  stat: { name: string };
}

export interface PokemonType {
  slot: number;
  type: { name: string };
}

export interface PokemonAbility {
  ability: { name: string; url: string };
  is_hidden: boolean;
}

export interface PokemonMove {
  move: { name: string; url: string };
  version_group_details: {
    level_learned_at: number;
    move_learn_method: { name: string };
    version_group: { name: string; url: string };
  }[];
}

export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  held_items: { item: { name: string; url: string }; version_details: any[] }[];
  base_experience: number;
  stats: PokemonStat[];
  types: PokemonType[];
  abilities: PokemonAbility[];
  moves: PokemonMove[];
  sprites: {
    front_default: string;
    front_shiny: string;
    other: {
      "official-artwork": { front_default: string };
    };
    versions: {
      "generation-v": {
        "black-white": {
          animated: { front_default: string };
          front_default: string;
        };
      };
    };
  };
  species: { name: string; url: string };
}

export interface NamedAPIResource {
  name: string;
  url: string;
}

export interface MoveDetail {
  id: number;
  name: string;
  names: { language: { name: string }, name: string }[];
  type: NamedAPIResource;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  flavor_text_entries: { language: { name: string }, flavor_text: string }[];
  effect_chance: number | null;
  damage_class: { name: string };
  effect_entries: { short_effect: string; language: { name: string } }[];
  priority: number;
  meta: {
    ailment: { name: string };
    ailment_chance: number;
    crit_rate: number;
    drain: number;
    flinch_chance: number;
    healing: number;
    max_hits: number | null;
    min_hits: number | null;
    stat_chance: number;
    category: { name: string };
  } | null;
  stat_changes: { change: number; stat: { name: string } }[];
  learned_by_pokemon: { name: string; url: string }[];
}

export interface ItemDetail {
  id: number;
  name: string;
  names: { language: { name: string }, name: string }[];
  flavor_text_entries: { language: { name: string }, text: string }[];
  sprites: { default: string };
  cost: number;
}

export interface PokemonSpecies {
  id: number;
  name: string;
  names: { name: string; language: { name: string } }[];
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
  genera: { genus: string; language: { name: string } }[];
  evolution_chain: { url: string };
  generation: { name: string };
  capture_rate: number;
  base_happiness: number;
  growth_rate: { name: string };
  varieties: { is_default: boolean; pokemon: { name: string; url: string } }[];
}

export interface EvolutionChain {
  chain: EvolutionLink;
}

export interface EvolutionLink {
  species: { name: string; url: string };
  evolution_details: {
    min_level: number | null;
    trigger: { name: string };
    item: { name: string; url: string } | null;
    held_item: { name: string; url: string } | null;
    known_move: { name: string; url: string } | null;
    known_move_type: { name: string; url: string } | null;
    location: { name: string; url: string } | null;
    min_happiness: number | null;
    min_beauty: number | null;
    min_affection: number | null;
    needs_overworld_rain: boolean;
    party_species: { name: string; url: string } | null;
    party_type: { name: string; url: string } | null;
    relative_physical_stats: number | null;
    time_of_day: string;
    trade_species: { name: string; url: string } | null;
    turn_upside_down: boolean;
  }[];
  evolves_to: EvolutionLink[];
}
export interface PokemonVariety {
  is_default: boolean;
  pokemon: {
    name: string;
    url: string;
  };
}

export interface AbilityDetail {
  id: number;
  name: string;
  names: { name: string; language: { name: string } }[];
  generation: { name: string };
  effect_entries: { effect: string; short_effect: string; language: { name: string } }[];
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
  pokemon: { is_hidden: boolean; slot: number; pokemon: { name: string; url: string } }[];
}

export interface PokemonForm {
  id: number;
  name: string;
  form_names: { name: string; language: { name: string } }[];
  names: { name: string; language: { name: string } }[];
  pokemon: { name: string; url: string };
}

export interface PokemonEncounter {
  location_area: { name: string; url: string };
  version_details: {
    max_chance: number;
    encounter_details: {
      chance: number;
      condition_values: { name: string; url: string }[];
      max_level: number;
      method: { name: string; url: string };
      min_level: number;
    }[];
    version: { name: string; url: string };
  }[];
}

// Fetch pokemon list — includes main 1025 + regional forms (IDs ≥ 10 000)
export async function fetchPokemonList(limit = 2000): Promise<PokemonListItem[]> {
  const res = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=0`);
  const data = await res.json();
  const list = (data.results as { name: string; url: string }[])
    .map((p) => {
      const urlParts = p.url.split("/").filter(Boolean);
      const id = parseInt(urlParts[urlParts.length - 1]);
      return { name: p.name, url: p.url, id };
    })
    .filter((p) => {
      if (p.id >= 1 && p.id <= 1025) return true;
      if (p.id < 10000) return false;
      // Exclude Totem forms, Pikachu/Eevee demo starters
      const n = p.name;
      if (n.includes("-totem")) return false;
      if (n === "pikachu-starter" || n === "eevee-starter") return false;
      // Pikachu costume forms (keep caps, gmax and normal)
      const pikachuCostumes = ["pikachu-rock-star","pikachu-belle","pikachu-pop-star","pikachu-phd","pikachu-libre","pikachu-cosplay"];
      if (pikachuCostumes.includes(n)) return false;

      // Block PokeAPI Z-A hackrom megas (>= 10278) — we use our own CHAMPIONS_MEGAS data instead
      if (n.includes("-mega") && p.id >= 10278) {
        return false;
      }

      return true;
    });

  // Append Champions custom megas that aren't already in the PokeAPI list
  const existingNames = new Set(list.map((p) => p.name));
  for (const cm of CHAMPIONS_MEGAS) {
    if (!existingNames.has(cm.name)) {
      list.push({ name: cm.name, url: "", id: cm.id });
    }
  }

  return list;
}

// Fetch all types and build a map of pokemon ID -> types
// Uses /type/{name} endpoint: only 18 calls instead of 1025!
let _typesCache: Map<number, PokemonTypeName[]> | null = null;
let _typesCachePromise: Promise<Map<number, PokemonTypeName[]>> | null = null;

export async function fetchAllPokemonTypes(): Promise<Map<number, PokemonTypeName[]>> {
  if (_typesCache) return _typesCache;
  if (_typesCachePromise) return _typesCachePromise;

  _typesCachePromise = (async () => {
    const typePromises = POKEMON_TYPES.map((type) =>
      fetch(`${BASE_URL}/type/${type}`).then((r) => r.json())
    );
    const typeData = await Promise.all(typePromises);

  const tempMap = new Map<number, { type: PokemonTypeName; slot: number }[]>();

  typeData.forEach((data, i) => {
    const typeName = POKEMON_TYPES[i];
    if (data.pokemon) {
      data.pokemon.forEach((entry: { pokemon: { url: string }; slot: number }) => {
        const urlParts = entry.pokemon.url.split("/").filter(Boolean);
        const id = parseInt(urlParts[urlParts.length - 1]);
        if ((id >= 1 && id <= 1025) || id >= 10000) {
          const existing = tempMap.get(id) || [];
          existing.push({ type: typeName, slot: entry.slot });
          tempMap.set(id, existing);
        }
      });
    }
  });

  const result = new Map<number, PokemonTypeName[]>();
  tempMap.forEach((types, id) => {
    types.sort((a, b) => a.slot - b.slot);
    result.set(id, types.map((t) => t.type));
  });

  // Add Champions custom mega types
  for (const cm of CHAMPIONS_MEGAS) {
    if (!result.has(cm.id)) {
      result.set(cm.id, cm.types as PokemonTypeName[]);
    }
  }

    _typesCache = result;
    return result;
  })();

  return _typesCachePromise;
}

export async function fetchPokemon(idOrName: number | string): Promise<Pokemon> {
  const res = await fetch(`${BASE_URL}/pokemon/${idOrName}`);
  return res.json();
}

export async function fetchPokemonSpecies(id: number | string): Promise<PokemonSpecies> {
  const res = await fetch(`${BASE_URL}/pokemon-species/${id}`);
  return res.json();
}

export async function fetchEvolutionChain(url: string): Promise<EvolutionChain> {
  const res = await fetch(url);
  return res.json();
}

export async function fetchPokemonForm(nameOrId: string | number): Promise<PokemonForm> {
  const res = await fetch(`${BASE_URL}/pokemon-form/${nameOrId}`);
  if (!res.ok) throw new Error("Failed to fetch pokemon form");
  return res.json();
}

export async function fetchPokemonEncounters(id: number): Promise<PokemonEncounter[]> {
  const res = await fetch(`${BASE_URL}/pokemon/${id}/encounters`);
  return res.json();
}

export async function fetchMoveDetail(nameOrUrl: string): Promise<MoveDetail> {
  const url = nameOrUrl.startsWith("http") ? nameOrUrl : `${BASE_URL}/move/${nameOrUrl}`;
  const res = await fetch(url);
  return res.json();
}

export async function fetchMoveList(limit = 950): Promise<{ name: string; url: string }[]> {
  const res = await fetch(`${BASE_URL}/move?limit=${limit}&offset=0`);
  const data = await res.json();
  return data.results;
}

export async function fetchAbilityList(limit = 400): Promise<{ name: string; url: string }[]> {
  const res = await fetch(`${BASE_URL}/ability?limit=${limit}&offset=0`);
  const data = await res.json();
  return data.results;
}

export async function fetchAbilityDetail(nameOrId: string | number): Promise<AbilityDetail> {
  const res = await fetch(`${BASE_URL}/ability/${nameOrId}`);
  if (!res.ok) throw new Error("Failed to fetch ability detail");
  return res.json();
}

export async function fetchItemDetail(nameOrId: string | number): Promise<ItemDetail> {
  const res = await fetch(`${BASE_URL}/item/${nameOrId}`);
  if (!res.ok) throw new Error("Failed to fetch item detail");
  return res.json();
}

export async function fetchChainVarieties(chain: EvolutionLink): Promise<PokemonVariety[]> {
  const speciesNames: string[] = [];
  const traverse = (link: EvolutionLink) => {
    speciesNames.push(link.species.name);
    link.evolves_to.forEach(traverse);
  };
  traverse(chain);

  const speciesData = await Promise.all(
    speciesNames.map(name => fetchPokemonSpeciesByName(name))
  );

  const allVarieties: PokemonVariety[] = [];
  speciesData.forEach(species => {
    if (species.varieties) {
      allVarieties.push(...species.varieties);
    }
  });

  return allVarieties;
}

export async function fetchPokemonSpeciesByName(name: string): Promise<PokemonSpecies> {
  const res = await fetch(`${BASE_URL}/pokemon-species/${name}`);
  return res.json();
}

/** Map custom Champions mega IDs (≥90000) to their PokeAPI sprite ID. */
function resolveSpriteid(id: number): number {
  if (id >= 90000) {
    const cm = CHAMPIONS_MEGAS.find((e) => e.id === id);
    if (cm) return cm.spriteId;
  }
  return id;
}

/** Z-A megas (spriteId ≥10278) only have official-artwork; regular/home/animated sprites 404. */
function isZAMega(spriteId: number): boolean {
  return spriteId >= 10278 && spriteId <= 10325;
}

/** Z-A mega IDs that have showdown animated GIFs (normal + shiny except 10287 shiny). */
const ZA_MEGA_HAS_SHOWDOWN = new Set([10278,10279,10280,10281,10282,10283,10284,10285,10286]);

function officialArtworkUrl(spriteId: number, shiny = false): string {
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${spriteId}.png`;
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${spriteId}.png`;
}

export function getSpriteUrl(id: number, shiny = false): string {
  const spriteId = resolveSpriteid(id);
  if (isZAMega(spriteId)) return officialArtworkUrl(spriteId, shiny);
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${spriteId}.png`;
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${spriteId}.png`;
}

export function getAnimatedSpriteUrl(id: number, shiny = false): string {
  const spriteId = resolveSpriteid(id);
  if (isZAMega(spriteId)) return officialArtworkUrl(spriteId, shiny);
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/shiny/${spriteId}.gif`;
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${spriteId}.gif`;
}

export function getOfficialArtwork(id: number): string {
  const spriteId = resolveSpriteid(id);
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${spriteId}.png`;
}

export function getPixelSpriteUrl(id: number, shiny = false): string {
  return getSpriteUrl(id, shiny);
}

export function getPixelSprite(id: number): string {
  const spriteId = resolveSpriteid(id);
  if (isZAMega(spriteId)) return officialArtworkUrl(spriteId);
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/${spriteId}.png`;
}

export function getLocalizedTypeName(type: PokemonTypeName, t: any): string {
  return t.pokedex.typeNames[type] || capitalize(type);
}

export const POKEMON_TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice",
  "fighting", "poison", "ground", "flying", "psychic", "bug",
  "rock", "ghost", "dragon", "dark", "steel", "fairy",
] as const;

export type PokemonTypeName = (typeof POKEMON_TYPES)[number];

export const POKEMON_GENERATIONS = [
  { name: "Gen I", range: [1, 151] },
  { name: "Gen II", range: [152, 251] },
  { name: "Gen III", range: [252, 386] },
  { name: "Gen IV", range: [387, 493] },
  { name: "Gen V", range: [494, 649] },
  { name: "Gen VI", range: [650, 721] },
  { name: "Gen VII", range: [722, 809] },
  { name: "Gen VIII", range: [810, 898] },
  { name: "Gen IX", range: [906, 1025] },
] as const;

export const LEGENDARY_IDS = new Set([144,145,146,150,151,243,244,245,249,250,251,377,378,379,380,381,382,383,384,385,386,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,638,639,640,641,642,643,644,645,646,647,648,649,716,717,718,719,720,721,772,773,785,786,787,788,789,790,791,792,800,801,802,807,808,809,888,889,890,891,892,893,894,895,896,897,898,905,1001,1002,1003,1004,1007,1008,1014,1015,1016,1017,1024,1025]);

export const TYPE_EFFECTIVENESS: Record<string, Record<string, number>> = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

// Natures
export interface Nature {
  name: string;
  plus: string | null;
  minus: string | null;
}

export const NATURES: Nature[] = [
  { name: "Hardy", plus: null, minus: null },
  { name: "Lonely", plus: "attack", minus: "defense" },
  { name: "Brave", plus: "attack", minus: "speed" },
  { name: "Adamant", plus: "attack", minus: "special-attack" },
  { name: "Naughty", plus: "attack", minus: "special-defense" },
  { name: "Bold", plus: "defense", minus: "attack" },
  { name: "Docile", plus: null, minus: null },
  { name: "Relaxed", plus: "defense", minus: "speed" },
  { name: "Impish", plus: "defense", minus: "special-attack" },
  { name: "Lax", plus: "defense", minus: "special-defense" },
  { name: "Timid", plus: "speed", minus: "attack" },
  { name: "Hasty", plus: "speed", minus: "defense" },
  { name: "Serious", plus: null, minus: null },
  { name: "Jolly", plus: "speed", minus: "special-attack" },
  { name: "Naive", plus: "speed", minus: "special-defense" },
  { name: "Modest", plus: "special-attack", minus: "attack" },
  { name: "Mild", plus: "special-attack", minus: "defense" },
  { name: "Quiet", plus: "special-attack", minus: "speed" },
  { name: "Bashful", plus: null, minus: null },
  { name: "Rash", plus: "special-attack", minus: "special-defense" },
  { name: "Calm", plus: "special-defense", minus: "attack" },
  { name: "Gentle", plus: "special-defense", minus: "defense" },
  { name: "Sassy", plus: "special-defense", minus: "speed" },
  { name: "Careful", plus: "special-defense", minus: "special-attack" },
  { name: "Quirky", plus: null, minus: null },
];

export const NATURE_TRANSLATIONS: Record<string, Record<string, string>> = {
  es: {
    Hardy: "Fuerte", Lonely: "Huraño", Brave: "Audaz", Adamant: "Firme", Naughty: "Pícaro",
    Bold: "Osado", Docile: "Dócil", Relaxed: "Plácido", Impish: "Mordaz", Lax: "Flojo",
    Timid: "Miedoso", Hasty: "Activo", Serious: "Serio", Jolly: "Alegre", Naive: "Ingenuo",
    Modest: "Modesto", Mild: "Afable", Quiet: "Tranquilo", Bashful: "Tímido", Rash: "Alocado",
    Calm: "Sereno", Gentle: "Amable", Sassy: "Grosero", Careful: "Cauto", Quirky: "Raro",
  },
  fr: {
    Hardy: "Robuste", Lonely: "Solitaire", Brave: "Brave", Adamant: "Ferme", Naughty: "Mauvais",
    Bold: "Assuré", Docile: "Docile", Relaxed: "Relax", Impish: "Espiègle", Lax: "Lâche",
    Timid: "Timide", Hasty: "Pressé", Serious: "Sérieux", Jolly: "Jovial", Naive: "Naïf",
    Modest: "Modeste", Mild: "Gentil", Quiet: "Discret", Bashful: "Pudique", Rash: "Foufou",
    Calm: "Calme", Gentle: "Doux", Sassy: "Insolent", Careful: "Attentif", Quirky: "Bizarre",
  },
  ja: {
    Hardy: "がんばりや", Lonely: "さみしがり", Brave: "ゆうかん", Adamant: "いじっぱり", Naughty: "やんちゃ",
    Bold: "ずぶとい", Docile: "すなお", Relaxed: "のんき", Impish: "わんぱく", Lax: "のうてんき",
    Timid: "おくびょう", Hasty: "せっかち", Serious: "まじめ", Jolly: "ようき", Naive: "むじゃき",
    Modest: "ひかえめ", Mild: "おっとり", Quiet: "れいせい", Bashful: "てれや", Rash: "うっかりや",
    Calm: "おだやか", Gentle: "おとなしい", Sassy: "なまいき", Careful: "しんちょう", Quirky: "きまぐれ",
  },
};

export function getLocalizedNatureName(name: string, lang: Lang): string {
  return NATURE_TRANSLATIONS[lang]?.[name] ?? name;
}

export function getHomeSprite(id: number, shiny = false): string {
  const spriteId = resolveSpriteid(id);
  if (isZAMega(spriteId)) return officialArtworkUrl(spriteId, shiny);
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/shiny/${spriteId}.png`;
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${spriteId}.png`;
}

export function getAnimatedHomeSprite(id: number, shiny = false): string {
  const spriteId = resolveSpriteid(id);
  if (isZAMega(spriteId) && !ZA_MEGA_HAS_SHOWDOWN.has(spriteId)) return officialArtworkUrl(spriteId, shiny);
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/shiny/${spriteId}.gif`;
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${spriteId}.gif`;
}


// Competitive items
export interface GameItem {
  name: string;
  atkMod?: number;
  spaMod?: number;
  defMod?: number;
  spdMod?: number;
  damageMod?: number;
  superEffectiveMod?: number;
  physicalMod?: number;
  specialMod?: number;
}

export const GAME_ITEMS: GameItem[] = [
  { name: "None" },
  { name: "Choice Band", atkMod: 1.5 },
  { name: "Choice Specs", spaMod: 1.5 },
  { name: "Choice Scarf" },
  { name: "Life Orb", damageMod: 1.3 },
  { name: "Assault Vest", spdMod: 1.5 },
  { name: "Expert Belt", superEffectiveMod: 1.2 },
  { name: "Muscle Band", physicalMod: 1.1 },
  { name: "Wise Glasses", specialMod: 1.1 },
  { name: "Leftovers" },
  { name: "Focus Sash" },
  { name: "Heavy-Duty Boots" },
  { name: "Rocky Helmet" },
  { name: "Black Sludge" },
  { name: "Weakness Policy" },
  { name: "Air Balloon" },
  { name: "Eviolite", defMod: 1.5, spdMod: 1.5 },
  { name: "Flame Orb" },
  { name: "Toxic Orb" },
  { name: "Light Clay" },
  { name: "Sitrus Berry" },
  { name: "Lum Berry" },
];

export function getTypeColor(type: string): string {
  const map: Record<string, string> = {
    normal: "var(--type-normal)", fire: "var(--type-fire)", water: "var(--type-water)",
    electric: "var(--type-electric)", grass: "var(--type-grass)", ice: "var(--type-ice)",
    fighting: "var(--type-fighting)", poison: "var(--type-poison)", ground: "var(--type-ground)",
    flying: "var(--type-flying)", psychic: "var(--type-psychic)", bug: "var(--type-bug)",
    rock: "var(--type-rock)", ghost: "var(--type-ghost)", dragon: "var(--type-dragon)",
    dark: "var(--type-dark)", steel: "var(--type-steel)", fairy: "var(--type-fairy)",
  };
  return map[type] || map.normal;
}

export function formatPokemonId(id: number): string {
  return `#${String(id).padStart(4, "0")}`;
}

export function formatStatName(name: string): string {
  const map: Record<string, string> = {
    hp: "HP", attack: "ATK", defense: "DEF",
    "special-attack": "SP.ATK", "special-defense": "SP.DEF", speed: "SPD",
  };
  return map[name] || name.toUpperCase();
}

export function formatStatKey(name: string): string {
  const map: Record<string, string> = {
    hp: "hp", attack: "atk", defense: "def",
    "special-attack": "spa", "special-defense": "spd", speed: "spe",
  };
  return map[name] || name;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/-/g, " ");
}



export function getPokeApiLanguageCodes(lang: Lang): string[] {
  if (lang === "ja") return ["ja-Hrkt", "ja", "en"];
  if (lang === "es") return ["es", "en"];
  if (lang === "fr") return ["fr", "en"];
  return ["en"];
}

export function getLocalizedName(names: { name: string; language: { name: string } }[] | undefined, fallback: string, lang: Lang) {
  if (!names) return fallback;
  const langCodes = getPokeApiLanguageCodes(lang);
  for (const code of langCodes) {
    const match = names.find((n) => n.language.name === code);
    if (match) return match.name;
  }
  return fallback;
}

export function getFormattedPokemonName(id: number, name: string, speciesNames: { name: string; language: { name: string } }[] | undefined, formNames: { name: string; language: { name: string } }[] | undefined, lang: Lang, t: any): string {
  const isLoaded = !!speciesNames && speciesNames.length > 0;
  const rawBaseName = getLocalizedName(speciesNames, name, lang);
  
  // If API hasn't loaded species yet, derive best-effort base name from English API slug
  let cleanBaseName = rawBaseName;
  if (!isLoaded) {
    if (id >= 10000 && name.includes("-")) {
      cleanBaseName = capitalize(name.split("-")[0]); // kyogre-primal -> Kyogre
    } else {
      cleanBaseName = capitalize(name); // ho-oh -> Ho-oh
    }
  }

  // Not an alt form? Return base species name directly.
  if (id < 10000 || !name.includes("-")) {
    return cleanBaseName;
  }

  if (name.includes("-mega-x")) return `${t.pokedex.formNames?.mega || "Mega"} ${cleanBaseName} X`;
  if (name.includes("-mega-y")) return `${t.pokedex.formNames?.mega || "Mega"} ${cleanBaseName} Y`;
  if (name.includes("-mega")) return `${t.pokedex.formNames?.mega || "Mega"} ${cleanBaseName}`;
  if (name.includes("-primal")) return `${cleanBaseName} ${t.pokedex.formNames?.primal || "Primal"}`;
  if (name.includes("-gmax")) return `${t.pokedex.formNames?.gmax || "Gigamax"} ${cleanBaseName}`;
  if (name.includes("-origin")) return `${cleanBaseName} ${t.pokedex.formNames?.origin || "Origin"}`;
  
  if (name.includes("-alola")) {
    const term = t.pokedex.formNames?.alola || "Alola";
    if (lang === "en") return `${term} ${cleanBaseName}`;
    if (lang === "ja") return `${cleanBaseName} (${term})`;
    return `${cleanBaseName} ${term}`;
  }
  if (name.includes("-galar")) {
    const term = t.pokedex.formNames?.galar || "Galar";
    if (lang === "en") return `${term} ${cleanBaseName}`;
    if (lang === "ja") return `${cleanBaseName} (${term})`;
    return `${cleanBaseName} ${term}`;
  }
  if (name.includes("-hisui")) {
    const term = t.pokedex.formNames?.hisui || "Hisui";
    if (lang === "en") return `${term} ${cleanBaseName}`;
    if (lang === "ja") return `${cleanBaseName} (${term})`;
    return `${cleanBaseName} ${term}`;
  }
  if (name.includes("-paldea")) {
    const term = t.pokedex.formNames?.paldea || "Paldea";
    if (lang === "en") return `${term} ${cleanBaseName}`;
    if (lang === "ja") return `${cleanBaseName} (${term})`;
    return `${cleanBaseName} ${term}`;
  }

  // If we have localized formNames from PokeAPI natively, use them
  if (formNames && formNames.length > 0) {
    const localizedForm = getLocalizedName(formNames, "", lang);
    if (localizedForm && localizedForm !== "") {
      if (localizedForm.toLowerCase().includes(cleanBaseName.toLowerCase())) {
        return capitalize(localizedForm);
      }
      return `${cleanBaseName} ${localizedForm}`;
    }
  }

  const formSlug = name.split("-").slice(1).join(" ");
  return `${cleanBaseName} ${capitalize(formSlug)}`;
}

export function getLocalizedFlavorText(
  entries: { flavor_text: string; language: { name: string } }[] | undefined,
  lang: Lang,
): string | undefined {
  if (!entries || entries.length === 0) return undefined;
  const langCodes = getPokeApiLanguageCodes(lang);
  for (const code of langCodes) {
    const validEntries = entries.filter((e) => e.language.name === code);
    if (validEntries.length > 0) {
      return validEntries.reduce((longest, current) => 
        current.flavor_text.length > longest.flavor_text.length ? current : longest
      ).flavor_text;
    }
  }
  return entries.find((e) => e.language.name === "en")?.flavor_text;
}

export const STAT_NAMES = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"] as const;
