import { useState, useRef, useMemo } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { type StatSet, DEFAULT_EVS, DEFAULT_IVS, DEFAULT_STAGES, calculateDamage, calculateStat, getNatureMultiplier, getStageMultiplier, getEffectivenessLabel, getKoLabel } from "@/lib/damage-calc";
import { fetchPokemon, fetchMoveDetail, fetchItemDetail, fetchPokemonSpecies, fetchEvolutionChain, fetchAbilityDetail, capitalize, formatStatName, getLocalizedName, getOfficialArtwork, NATURES, GAME_ITEMS, POKEMON_TYPES, TYPE_EFFECTIVENESS, type Pokemon, type EvolutionLink } from "@/lib/pokeapi";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedNature } from "@/lib/getLocalizedNature";
import { getChampionsMegas, buildFakePokemon, CHAMPIONS_MEGAS, getChampionsMegaSpriteId } from "@/data/championsMegas";
import { TypeBadge } from "@/components/TypeBadge";
import { PokemonSelector } from "@/components/PokemonSelector";
import { Search, X, RotateCcw } from "lucide-react";
import slowpokeBg from "@/assets/bg-slowpoke-hd.png";

// Manual translations for moves that PokeAPI is missing localized names for.
// Key: PokeAPI move slug  Value: map of language code → translated name
const MANUAL_MOVE_NAMES: Record<string, Partial<Record<string, string>>> = {
  "dire-claw":       { es: "Garra Nociva",      de: "Unheilsklauen",     fr: "Griffes Funestes",    it: "Artigli Fatali" },
  "population-bomb": { es: "Bomba Demográfica",  de: "Bevölkerungsbombe", fr: "Bombe Démographique", it: "Bomba Demografica" },
  "trailblaze":      { es: "Ruta Veloz",         de: "Spurensuche",       fr: "Tracer la Voie",      it: "Traccia Ardente" },
  "tera-blast":      { es: "Terastellazo",       de: "Teraknall",         fr: "Téra-Explosion",      it: "Tera-Scoppio" },
  "psyshield-bash":  { es: "Carga Psicoblindaje", de: "Psychoschildhieb",  fr: "Coup Psybouclier",    it: "Colpo Psicoscudo" },
  "triple-arrows":   { es: "Triple Flecha",      de: "Dreifachpfeil",     fr: "Triple Flèche",       it: "Tripla Freccia" },
};

type StatusCondition = "none" | "burn" | "paralysis" | "sleep" | "freeze" | "poison";
interface PokemonConfig {
  pokemonId: number | null;
  megaId: number | null;
  level: number;
  nature: string;
  evs: StatSet;
  ivs: StatSet;
  stages: StatSet;
  item: string;
  status: StatusCondition;
  secondaryStatus: string[];
  ability: string;
}

function defaultConfig(): PokemonConfig {
  return {
    pokemonId: null,
    megaId: null,
    level: 50,
    nature: "Hardy",
    evs: { ...DEFAULT_EVS },
    ivs: { ...DEFAULT_IVS },
    stages: { ...DEFAULT_STAGES },
    item: "None",
    status: "none",
    secondaryStatus: [],
    ability: "",
  };
}

export default function BattleCalculator() {
  // Lógica y hooks originales
  const [attackerConfig, setAttackerConfig] = useState<PokemonConfig>(defaultConfig());
  const [defenderConfig, setDefenderConfig] = useState<PokemonConfig>(defaultConfig());
  const [selectedMoveName, setSelectedMoveName] = useState<string | null>(null); // para calcular
  const [selectedMoveDetailName, setSelectedMoveDetailName] = useState<string | null>(null); // para popup
  const [moveSearch, setMoveSearch] = useState("");
  const [isCritical, setIsCritical] = useState(false);
  const [weather, setWeather] = useState("none");
  const [terrain, setTerrain] = useState("none");
  const [moveQueue, setMoveQueue] = useState<string[]>([]);
  const [selectedTypeGuide, setSelectedTypeGuide] = useState<string>("fire");
  const [moveDropdownOpen, setMoveDropdownOpen] = useState(false);
  const [attackerItemSearch, setAttackerItemSearch] = useState("");
  const [defenderItemSearch, setDefenderItemSearch] = useState("");
  const [attackerItemOpen, setAttackerItemOpen] = useState(false);
  const [defenderItemOpen, setDefenderItemOpen] = useState(false);
  const { t, lang } = useLanguage();

  const { data: attacker } = useQuery({
    queryKey: ["pokemon", attackerConfig.pokemonId],
    queryFn: () => fetchPokemon(attackerConfig.pokemonId!),
    enabled: !!attackerConfig.pokemonId,
  });

  const { data: defender } = useQuery({
    queryKey: ["pokemon", defenderConfig.pokemonId],
    queryFn: () => fetchPokemon(defenderConfig.pokemonId!),
    enabled: !!defenderConfig.pokemonId,
  });

  // Mega evolution: species queries to detect mega/primal forms
  const { data: attackerSpecies } = useQuery({
    queryKey: ["pokemonSpecies", attackerConfig.pokemonId],
    queryFn: async () => {
      const id = attackerConfig.pokemonId!;
      // For alternate forms (megas, etc.), species endpoint uses the base species ID
      try { return await fetchPokemonSpecies(id); } catch {
        // Fallback: fetch pokemon first, then resolve species from its species URL
        const poke = await fetchPokemon(id);
        const speciesId = poke.species?.url?.split("/").filter(Boolean).pop();
        if (speciesId) return fetchPokemonSpecies(speciesId);
        throw new Error("Species not found");
      }
    },
    enabled: !!attackerConfig.pokemonId,
    staleTime: Infinity,
  });
  const { data: defenderSpecies } = useQuery({
    queryKey: ["pokemonSpecies", defenderConfig.pokemonId],
    queryFn: async () => {
      const id = defenderConfig.pokemonId!;
      try { return await fetchPokemonSpecies(id); } catch {
        const poke = await fetchPokemon(id);
        const speciesId = poke.species?.url?.split("/").filter(Boolean).pop();
        if (speciesId) return fetchPokemonSpecies(speciesId);
        throw new Error("Species not found");
      }
    },
    enabled: !!defenderConfig.pokemonId,
    staleTime: Infinity,
  });

  const getMegaForms = (species: typeof attackerSpecies, baseId: number | null) => {
    const megas: { id: number; name: string }[] = [];
    const seenNames = new Set<string>();
    if (species?.varieties) {
      species.varieties
        .filter((v) => v.pokemon.name.includes("-mega") || v.pokemon.name.includes("-primal"))
        .forEach((v) => {
          const id = parseInt(v.pokemon.url.split("/").filter(Boolean).pop() || "0");
          if (id > 0) { megas.push({ id, name: v.pokemon.name }); seenNames.add(v.pokemon.name); }
        });
    }
    // Merge Champions custom megas
    if (baseId) {
      for (const cm of getChampionsMegas(baseId)) {
        if (!seenNames.has(cm.name)) {
          megas.push({ id: cm.id, name: cm.name });
        }
      }
    }
    return megas;
  };

  const attackerMegas = getMegaForms(attackerSpecies, attackerConfig.pokemonId);
  const defenderMegas = getMegaForms(defenderSpecies, defenderConfig.pokemonId);

  // Fetch mega pokemon data when selected
  // Champions megas are resolved synchronously to avoid loading flicker
  const attackerChampsMegaEntry = attackerConfig.megaId ? CHAMPIONS_MEGAS.find((e) => e.id === attackerConfig.megaId) : null;
  const defenderChampsMegaEntry = defenderConfig.megaId ? CHAMPIONS_MEGAS.find((e) => e.id === defenderConfig.megaId) : null;

  const { data: attackerMegaPokemonFromAPI } = useQuery({
    queryKey: ["pokemon", attackerConfig.megaId],
    queryFn: () => fetchPokemon(attackerConfig.megaId!),
    enabled: !!attackerConfig.megaId && !attackerChampsMegaEntry,
  });
  const { data: defenderMegaPokemonFromAPI } = useQuery({
    queryKey: ["pokemon", defenderConfig.megaId],
    queryFn: () => fetchPokemon(defenderConfig.megaId!),
    enabled: !!defenderConfig.megaId && !defenderChampsMegaEntry,
  });

  const attackerMegaPokemon = attackerChampsMegaEntry ? (buildFakePokemon(attackerChampsMegaEntry) as any) : attackerMegaPokemonFromAPI;
  const defenderMegaPokemon = defenderChampsMegaEntry ? (buildFakePokemon(defenderChampsMegaEntry) as any) : defenderMegaPokemonFromAPI;

  // Use mega data if mega is selected, otherwise base pokemon
  const effectiveAttacker = attackerConfig.megaId ? attackerMegaPokemon : attacker;
  const effectiveDefender = defenderConfig.megaId ? defenderMegaPokemon : defender;

  // Ability localization queries
  const allAbilityNames = [
    ...(effectiveAttacker?.abilities.map((a) => a.ability.name) || []),
    ...(effectiveDefender?.abilities.map((a) => a.ability.name) || []),
  ];
  const uniqueAbilityNames = [...new Set(allAbilityNames)];
  const abilityDetailQueries = useQueries({
    queries: uniqueAbilityNames.map((name) => ({
      queryKey: ["abilityDetail", name],
      queryFn: () => fetchAbilityDetail(name),
      staleTime: Infinity,
      enabled: !!name,
    })),
  });
  const getLocalizedAbility = (abilityName: string): string => {
    const idx = uniqueAbilityNames.indexOf(abilityName);
    const detail = idx >= 0 ? abilityDetailQueries[idx]?.data : undefined;
    if (detail?.names) return getLocalizedName(detail.names, capitalize(abilityName.replace(/-/g, " ")), lang);
    return capitalize(abilityName.replace(/-/g, " "));
  };

  const { data: moveDetail } = useQuery({
    queryKey: ["move", selectedMoveName],
    queryFn: () => fetchMoveDetail(selectedMoveName!),
    enabled: !!selectedMoveName,
  });
// import slowpokeBg from "@/assets/bg-slowpoke-hd.png";
  const { data: moveDetailPopup } = useQuery({
    queryKey: ["move", selectedMoveDetailName],
    queryFn: () => fetchMoveDetail(selectedMoveDetailName!),
    enabled: !!selectedMoveDetailName,
  });

  // Pre-evolution moves for the attacker
  const { data: attackerEvolution } = useQuery({
    queryKey: ["evolution", attackerSpecies?.evolution_chain?.url],
    queryFn: () => fetchEvolutionChain(attackerSpecies!.evolution_chain.url),
    enabled: !!attackerSpecies?.evolution_chain?.url,
    staleTime: Infinity,
  });

  // Detect if attacker is a non-default variety (mega/primal from PokeAPI selected directly)
  const attackerBaseVarietyName = useMemo(() => {
    if (!attackerSpecies || !attacker) return null;
    const defaultVar = attackerSpecies.varieties?.find(v => v.is_default);
    if (!defaultVar) return null;
    return attacker.name !== defaultVar.pokemon.name ? defaultVar.pokemon.name : null;
  }, [attackerSpecies, attacker]);

  // Fetch base form moves when attacker is a variant (mega selected directly)
  const { data: attackerBaseFormMoves } = useQuery({
    queryKey: ["baseFormMoves", attackerBaseVarietyName],
    queryFn: async () => {
      const p = await fetchPokemon(attackerBaseVarietyName!);
      return p.moves;
    },
    enabled: !!attackerBaseVarietyName,
    staleTime: Infinity,
  });

  const attackerPreEvoSpecies = useMemo(() => {
    if (!attackerEvolution || !attackerSpecies) return [];
    const path: string[] = [];
    const find = (link: EvolutionLink): boolean => {
      if (link.species.name === attackerSpecies.name) return true;
      for (const child of link.evolves_to) {
        if (find(child)) { path.push(link.species.name); return true; }
      }
      return false;
    };
    find(attackerEvolution.chain);
    return path;
  }, [attackerEvolution, attackerSpecies]);

  const { data: attackerPreEvoMoves } = useQuery({
    queryKey: ["preEvoMoves", attackerPreEvoSpecies],
    queryFn: async () => {
      const allMoves: any[] = [];
      for (const name of attackerPreEvoSpecies) {
        try {
          const p = await fetchPokemon(name);
          allMoves.push(...p.moves);
        } catch { /* ignore */ }
      }
      return allMoves;
    },
    enabled: attackerPreEvoSpecies.length > 0,
    staleTime: Infinity,
  });

  const attackerMoves = useMemo(() => {
    if (!attacker) return [] as string[];
    const VERSION_PRIORITY = [
      "the-indigo-disk", "the-teal-mask", "scarlet-violet",
      "brilliant-diamond-shining-pearl",
      "the-isle-of-armor", "the-crown-tundra", "sword-shield",
      "lets-go-pikachu-lets-go-eevee", "legends-arceus", "ultra-sun-ultra-moon",
      "sun-moon", "omega-ruby-alpha-sapphire", "x-y",
      "black-2-white-2", "black-white",
      "heartgold-soulsilver", "platinum", "diamond-pearl",
      "firered-leafgreen", "emerald", "ruby-sapphire",
      "crystal", "gold-silver", "yellow", "red-blue",
    ];
    // Merge own + base form (for megas/variants) + pre-evolution moves
    const seen = new Set<string>();
    const allMoves: any[] = [];
    for (const m of attacker.moves) {
      if (!seen.has(m.move.name)) { seen.add(m.move.name); allMoves.push(m); }
    }
    if (attackerBaseFormMoves) {
      for (const m of attackerBaseFormMoves) {
        if (!seen.has(m.move.name)) { seen.add(m.move.name); allMoves.push(m); }
      }
    }
    if (attackerPreEvoMoves) {
      for (const m of attackerPreEvoMoves as any[]) {
        if (!seen.has(m.move.name)) { seen.add(m.move.name); allMoves.push(m); }
      }
    }

    const available = new Set<string>();
    for (const m of allMoves) {
      for (const v of m.version_group_details) {
        if ((v as any).version_group?.name) available.add((v as any).version_group.name);
      }
    }
    const latestVG = VERSION_PRIORITY.find((vg) => available.has(vg));
    return allMoves
      .filter((m) => {
        if (!latestVG) return true;
        return m.version_group_details.some(
          (v) => (v as any).version_group?.name === latestVG
        );
      })
      .map((m) => m.move.name)
      .sort((a, b) => a.localeCompare(b));
  }, [attacker, attackerBaseFormMoves, attackerPreEvoMoves]);

  const moveUrlByName = useMemo(() => {
    const map = new Map(attacker?.moves.map((m) => [m.move.name, m.move.url]) || []);
    for (const m of (attackerBaseFormMoves ?? []) as any[]) {
      if (!map.has(m.move.name)) map.set(m.move.name, m.move.url);
    }
    for (const m of (attackerPreEvoMoves ?? []) as any[]) {
      if (!map.has(m.move.name)) map.set(m.move.name, m.move.url);
    }
    return map;
  }, [attacker, attackerBaseFormMoves, attackerPreEvoMoves]);
  const getMoveUrl = (moveName: string) =>
    moveUrlByName.get(moveName) || `https://pokeapi.co/api/v2/move/${moveName}`;

  // Persistent cache of localized move names (survives across renders)
  const localizedMoveCacheRef = useRef(new Map<string, string>());

  const filteredMoves = moveSearch
    ? attackerMoves.filter((m) => {
        const search = moveSearch.toLowerCase();
        if (m.includes(search)) return true;
        if (capitalize(m.replace(/-/g, " ")).toLowerCase().includes(search)) return true;
        const cached = localizedMoveCacheRef.current.get(m);
        if (cached && cached.toLowerCase().includes(search)) return true;
        const manual = MANUAL_MOVE_NAMES[m]?.[lang];
        if (manual && manual.toLowerCase().includes(search)) return true;
        return false;
      })
    : attackerMoves;

  const visibleMoves = moveDropdownOpen ? filteredMoves.slice(0, 60) : [];

  // Pre-fetch ALL learnset moves as soon as the Pokémon is selected so names
  // are already translated when the user first opens the dropdown.
  const preloadMoveQueries = useQueries({
    queries: attackerMoves.map((moveName) => {
      const moveUrl = getMoveUrl(moveName);
      return {
        queryKey: ["moveLocalizedName", moveUrl, lang],
        queryFn: () => fetchMoveDetail(moveUrl),
        enabled: attackerMoves.length > 0,
        staleTime: Infinity,
      };
    }),
  });
  // Populate cache from pre-loaded results
  attackerMoves.forEach((moveName, index) => {
    const queryData = preloadMoveQueries[index]?.data;
    const manualName = MANUAL_MOVE_NAMES[moveName]?.[lang];
    if (queryData?.names) {
      const apiName = getLocalizedName(queryData.names, moveName, lang);
      const locName = apiName !== moveName ? apiName : (manualName ?? capitalize(moveName.replace(/-/g, " ")));
      localizedMoveCacheRef.current.set(moveName, locName);
    } else if (manualName) {
      localizedMoveCacheRef.current.set(moveName, manualName);
    }
  });

  const localizedMoveQueries = useQueries({
    queries: visibleMoves.map((moveName) => {
      const moveUrl = getMoveUrl(moveName);
      return {
        queryKey: ["moveLocalizedName", moveUrl, lang],
        queryFn: () => fetchMoveDetail(moveUrl),
        enabled: moveDropdownOpen,
        staleTime: Infinity,
      };
    }),
  });

  const localizedMoveNameByKey = new Map<string, string>();
  visibleMoves.forEach((moveName, index) => {
    const queryData = localizedMoveQueries[index]?.data;
    const apiName = getLocalizedName(queryData?.names, moveName, lang);
    // If API returned the slug as fallback, prefer manual translation or capitalized English
    const manualName = MANUAL_MOVE_NAMES[moveName]?.[lang];
    const locName = apiName !== moveName ? apiName : (manualName ?? capitalize(moveName.replace(/-/g, " ")));
    localizedMoveNameByKey.set(moveName, locName);
    // Update persistent cache
    if (queryData?.names || manualName) localizedMoveCacheRef.current.set(moveName, locName);
  });

  const selectedMoveLabel = selectedMoveName
    ? (() => {
        const apiLabel = getLocalizedName(moveDetail?.names, selectedMoveName, lang);
        if (apiLabel !== selectedMoveName) return apiLabel;
        return MANUAL_MOVE_NAMES[selectedMoveName]?.[lang] ?? capitalize(selectedMoveName.replace(/-/g, " "));
      })()
    : "";

  const attackerNature = NATURES.find((n) => n.name === attackerConfig.nature) || NATURES[0];
  const defenderNature = NATURES.find((n) => n.name === defenderConfig.nature) || NATURES[0];
  const attackerItem = GAME_ITEMS.find((i) => i.name === attackerConfig.item) || GAME_ITEMS[0];
  const defenderItem = GAME_ITEMS.find((i) => i.name === defenderConfig.item) || GAME_ITEMS[0];

  // Fetch localized names for all GAME_ITEMS
  const itemApiSlugs = GAME_ITEMS.filter((i) => i.name !== "None").map((i) => i.name.toLowerCase().replace(/\s+/g, "-"));
  const itemDetailQueries = useQueries({
    queries: itemApiSlugs.map((slug) => ({
      queryKey: ["calcItemDetail", slug, lang],
      queryFn: () => fetchItemDetail(slug),
      staleTime: Infinity,
    })),
  });
  const getLocalizedItemName = (itemName: string): string => {
    if (itemName === "None") return t.calc?.none;
    const slug = itemName.toLowerCase().replace(/\s+/g, "-");
    const idx = itemApiSlugs.indexOf(slug);
    const detail = idx >= 0 ? itemDetailQueries[idx]?.data : undefined;
    return detail?.names ? getLocalizedName(detail.names, itemName, lang) : itemName;
  };
  const getItemSpriteUrl = (itemName: string): string | null => {
    if (itemName === "None") return null;
    const slug = itemName.toLowerCase().replace(/\s+/g, "-");
    const idx = itemApiSlugs.indexOf(slug);
    const detail = idx >= 0 ? itemDetailQueries[idx]?.data : undefined;
    return detail?.sprites?.default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${slug}.png`;
  };

  const result = effectiveAttacker && effectiveDefender && moveDetail ? calculateDamage({
    attacker: effectiveAttacker, defender: effectiveDefender, move: moveDetail,
    attackerLevel: attackerConfig.level,
    defenderLevel: defenderConfig.level,
    attackerNature, defenderNature,
    attackerEvs: attackerConfig.evs,
    defenderEvs: defenderConfig.evs,
    attackerIvs: attackerConfig.ivs,
    defenderIvs: defenderConfig.ivs,
    attackerStages: attackerConfig.stages,
    defenderStages: defenderConfig.stages,
    attackerItem, defenderItem,
    isCritical,
    attackerStatus: attackerConfig.status,
    defenderStatus: defenderConfig.status,
    attackerAccuracyStage: attackerConfig.stages["accuracy"] ?? 0,
    defenderEvasionStage: defenderConfig.stages["evasion"] ?? 0,
    attackerSecondaryStatus: attackerConfig.secondaryStatus,
    defenderSecondaryStatus: defenderConfig.secondaryStatus,
    attackerAbility: attackerConfig.ability || effectiveAttacker.abilities[0]?.ability.name || "",
    defenderAbility: defenderConfig.ability || effectiveDefender.abilities[0]?.ability.name || "",
    weather,
    terrain,
    t,
  }) : null;

  // --- Move Queue ---
  const queueMoveQueries = useQueries({
    queries: moveQueue.map((moveName) => ({
      queryKey: ["move", moveName],
      queryFn: () => fetchMoveDetail(moveName),
      staleTime: Infinity,
      enabled: !!moveName,
    })),
  });

  const queueResults = effectiveAttacker && effectiveDefender
    ? queueMoveQueries.map((q) => {
        if (!q.data) return null;
        return calculateDamage({
          attacker: effectiveAttacker, defender: effectiveDefender, move: q.data,
          attackerLevel: attackerConfig.level, defenderLevel: defenderConfig.level,
          attackerNature, defenderNature,
          attackerEvs: attackerConfig.evs, defenderEvs: defenderConfig.evs,
          attackerIvs: attackerConfig.ivs, defenderIvs: defenderConfig.ivs,
          attackerStages: attackerConfig.stages, defenderStages: defenderConfig.stages,
          attackerItem, defenderItem, isCritical,
          attackerStatus: attackerConfig.status, defenderStatus: defenderConfig.status,
          attackerAccuracyStage: attackerConfig.stages["accuracy"] ?? 0,
          defenderEvasionStage: defenderConfig.stages["evasion"] ?? 0,
          attackerSecondaryStatus: attackerConfig.secondaryStatus,
          defenderSecondaryStatus: defenderConfig.secondaryStatus,
          attackerAbility: attackerConfig.ability || effectiveAttacker.abilities[0]?.ability.name || "",
          defenderAbility: defenderConfig.ability || effectiveDefender.abilities[0]?.ability.name || "",
          weather, terrain,
          t,
        });
      })
    : [];

  const queueTotalMin = queueResults.reduce((s, r) => s + (r?.min ?? 0), 0);
  const queueTotalMax = queueResults.reduce((s, r) => s + (r?.max ?? 0), 0);
  const queueDefHp = queueResults.find((r) => r)?.defenderMaxHp ?? 0;
  const queueTotalMinPct = queueDefHp > 0 ? (queueTotalMin / queueDefHp) * 100 : 0;
  const queueTotalMaxPct = queueDefHp > 0 ? (queueTotalMax / queueDefHp) * 100 : 0;

  const activeTypeGuide = moveDetail?.type.name || selectedTypeGuide;
  const defenderTypes = effectiveDefender?.types.map((t) => t.type.name) ?? [];

  const getCombinedMult = (attackType: string, defTypes: string[]) =>
    defTypes.reduce((m, dt) => m * ((TYPE_EFFECTIVENESS[attackType]?.[dt]) ?? 1), 1);

  const superSuperEffective: string[] = [];
  const superEffective: string[] = [];
  const notEffective: string[] = [];
  const barelyEffective: string[] = [];
  const noEffect: string[] = [];

  if (defenderTypes.length > 0) {
    POKEMON_TYPES.forEach((attackType) => {
      const mult = getCombinedMult(attackType, defenderTypes);
      if (mult >= 4) superSuperEffective.push(attackType);
      else if (mult === 2) superEffective.push(attackType);
      else if (mult === 0.5) notEffective.push(attackType);
      else if (mult === 0.25) barelyEffective.push(attackType);
      else if (mult === 0) noEffect.push(attackType);
    });
  } else {
    const guideTable = TYPE_EFFECTIVENESS[activeTypeGuide] || {};
    Object.entries(guideTable).forEach(([type, mult]) => {
      if (mult === 2) superEffective.push(type);
      else if (mult === 0.5) notEffective.push(type);
      else if (mult === 0) noEffect.push(type);
    });
  }

  const STAT_KEYS = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"];
  const STAT_COLORS: Record<string, string> = {
    hp: "bg-red-400", attack: "bg-orange-400", defense: "bg-yellow-400",
    "special-attack": "bg-blue-400", "special-defense": "bg-green-400", speed: "bg-pink-400",
  };
  const STAT_ACCENT: Record<string, string> = {
    hp: "accent-red-400", attack: "accent-orange-400", defense: "accent-yellow-400",
    "special-attack": "accent-blue-400", "special-defense": "accent-green-400", speed: "accent-pink-400",
  };

  const STATUS_OPTIONS: { value: StatusCondition; label: string }[] = [
    { value: "none", label: t.calc?.none },
    { value: "burn", label: t.calc?.burn },
    { value: "paralysis", label: t.calc?.paralysis },
    { value: "sleep", label: t.calc?.sleep },
    { value: "freeze", label: t.calc?.freeze },
    { value: "poison", label: t.calc?.poison },
  ];
  const SECONDARY_STATUS = [
    { value: "confused", label: t.calc?.confused },
    { value: "infatuated", label: t.calc?.infatuated },
  ];

  const renderPokemonPanel = (
    label: string,
    config: PokemonConfig,
    setConfig: React.Dispatch<React.SetStateAction<PokemonConfig>>,
    pokemon: Pokemon | undefined,
    gradient: string,
    itemSearch: string,
    setItemSearch: (v: string) => void,
    itemOpen: boolean,
    setItemOpen: (v: boolean) => void,
    megaForms: { id: number; name: string }[] = [],
    species?: { names: { name: string; language: { name: string } }[] },
  ) => {
    const totalEvs = STAT_KEYS.reduce((sum, s) => sum + (config.evs[s as keyof typeof config.evs] || 0), 0);
    const baseName = pokemon
      ? (species?.names ? getLocalizedName(species.names, capitalize(pokemon.name), lang) : capitalize(pokemon.name))
      : "";
    const megaSuffix = config.megaId && pokemon
      ? pokemon.name.includes("-mega-x") ? " Mega X"
        : pokemon.name.includes("-mega-y") ? " Mega Y"
        : pokemon.name.includes("-primal") ? (" " + (t.team?.primal || "Primal"))
        : pokemon.name.includes("-mega") ? " Mega"
        : ""
      : "";
    const localizedPokemonName = baseName + megaSuffix;
    return (
      <div className="bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 shadow-lg">
        {/* Header */}
        <div className={`bg-gradient-to-r ${gradient} p-4 flex items-center justify-center rounded-t-3xl`}>
          <h3 className="font-display text-lg font-bold text-white uppercase tracking-wide text-center">{label}</h3>
        </div>
        <div className="p-5 space-y-4">
          {/* Pokemon selector */}
          <PokemonSelector
            value={config.pokemonId}
            onChange={(id) => {
              const champsMega = CHAMPIONS_MEGAS.find((cm) => cm.id === id);
              if (champsMega) {
                setConfig((c) => ({ ...c, pokemonId: champsMega.baseSpeciesId, megaId: champsMega.id, ability: champsMega.ability }));
              } else {
                setConfig((c) => ({ ...c, pokemonId: id, megaId: null, ability: "" }));
              }
            }}
            label={t.calc?.selectPokemon}
          />

          {/* Pokemon preview */}
          {pokemon && (
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-2xl">
              <img src={getOfficialArtwork(pokemon.id)} alt={pokemon.name} className="w-16 h-16 object-contain drop-shadow-md" />
              <div className="flex-1 min-w-0">
                <p className="font-display text-sm font-bold text-foreground uppercase truncate">{localizedPokemonName}</p>
                <div className="flex gap-1 mt-1">
                  {pokemon.types.map((tp) => <TypeBadge key={tp.type.name} type={tp.type.name} size="sm" />)}
                </div>
                <div className="flex gap-0.5 h-1 rounded-full overflow-hidden bg-muted/50 mt-2">
                  {STAT_KEYS.map((stat) => {
                    const base = pokemon.stats.find((s) => s.stat.name === stat)?.base_stat || 0;
                    return <div key={stat} className={`${STAT_COLORS[stat]}`} style={{ width: `${(base / 255) * 100}%`, minWidth: '1px' }} />;
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Mega Evolution */}
          {pokemon && megaForms.length > 0 && (
            <div>
              <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1.5">{t.team?.megaEvolution}</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setConfig((c) => ({ ...c, megaId: null, ability: "" }))}
                  className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-2 ${
                    !config.megaId
                      ? "bg-gradient-to-r from-cyan-500/20 to-pink-500/20 text-foreground border-cyan-500/50 ring-1 ring-cyan-500/30 font-bold"
                      : "bg-card text-muted-foreground border-border/30 hover:border-cyan-500/30 hover:bg-muted/50"
                  }`}
                >
                  <img src={getOfficialArtwork(config.pokemonId!)} alt="" className="w-6 h-6 object-contain" />
                  {t.team?.normal}
                </button>
                {megaForms.map((mega) => {
                  const isActive = config.megaId === mega.id;
                  const megaLabel = mega.name.includes("-mega-x") ? `${t.team?.mega} X`
                    : mega.name.includes("-mega-y") ? `${t.team?.mega} Y`
                    : mega.name.includes("-primal") ? t.team?.primal
                    : t.team?.mega;
                  return (
                    <button
                      key={mega.id}
                      onClick={() => setConfig((c) => ({
                        ...c,
                        megaId: isActive ? null : mega.id,
                        ability: "",
                      }))}
                      className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-2 ${
                        isActive
                          ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-foreground border-purple-500/50 ring-1 ring-purple-500/30 font-bold"
                          : "bg-card text-muted-foreground border-border/30 hover:border-purple-500/30 hover:bg-muted/50"
                      }`}
                    >
                      <img src={getOfficialArtwork(getChampionsMegaSpriteId(mega.id))} alt={mega.name} className="w-6 h-6 object-contain" />
                      {megaLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ability */}
          {pokemon && pokemon.abilities && pokemon.abilities.length > 0 && (
            <div>
              <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.ability}</label>
              <select value={config.ability || pokemon.abilities[0]?.ability.name || ""}
                onChange={(e) => setConfig((c) => ({ ...c, ability: e.target.value }))}
                className="w-full bg-card border border-border/50 px-3 py-2 rounded-xl font-display text-sm text-foreground focus:outline-none focus:border-cyan-500/50"
              >
                {pokemon.abilities.map((a) => (
                  <option key={a.ability.name} value={a.ability.name}>
                    {getLocalizedAbility(a.ability.name)}{a.is_hidden ? ` (${t.calc?.hiddenAbility})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Level */}
          <div>
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.level}</label>
            <input type="number" min={1} max={100} value={config.level}
              onChange={(e) => setConfig((c) => ({ ...c, level: Math.max(1, Math.min(100, parseInt(e.target.value) || 1)) }))}
              className="w-full bg-card border border-border/50 px-3 py-2 rounded-xl font-display text-sm text-foreground focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          {/* Nature */}
          <div>
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.nature}</label>
            <select value={config.nature}
              onChange={(e) => setConfig((c) => ({ ...c, nature: e.target.value }))}
              className="w-full bg-card border border-border/50 px-3 py-2 rounded-xl font-display text-sm text-foreground focus:outline-none focus:border-cyan-500/50"
            >
              {NATURES.map((n) => (
                <option key={n.name} value={n.name}>
                  {getLocalizedNature(n.name, lang)}
                  {n.plus ? ` (+${formatStatName(n.plus)} / -${formatStatName(n.minus!)})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Item */}
          <div className="relative">
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.item}</label>
            <div className="relative">
              <div className="flex items-center gap-2 bg-card border border-border/50 px-3 py-2 rounded-xl">
                {config.item !== "None" && getItemSpriteUrl(config.item) && (
                  <img src={getItemSpriteUrl(config.item)!} alt="" className="w-5 h-5 object-contain flex-shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                )}
                <input
                  type="text"
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                  onFocus={() => setItemOpen(true)}
                  onBlur={() => setTimeout(() => setItemOpen(false), 200)}
                  placeholder={config.item !== "None" ? getLocalizedItemName(config.item) : t.calc?.searchItem}
                  className="flex-1 bg-transparent font-display text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {config.item !== "None" && (
                  <button onClick={() => { setConfig((c) => ({ ...c, item: "None" })); setItemSearch(""); }}
                    className="text-muted-foreground hover:text-red-400">
                    <X size={14} />
                  </button>
                )}
              </div>
              {itemOpen && (
                <div className="absolute z-50 top-full left-0 right-0 mt-1 border border-border/50 bg-card/95 backdrop-blur-xl rounded-xl max-h-48 overflow-y-auto shadow-lg">
                  {GAME_ITEMS.filter((item) => {
                    if (!itemSearch) return true;
                    const locName = getLocalizedItemName(item.name).toLowerCase();
                    const origName = item.name.toLowerCase();
                    return locName.includes(itemSearch.toLowerCase()) || origName.includes(itemSearch.toLowerCase());
                  }).map((item) => (
                    <button
                      key={item.name}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => { setConfig((c) => ({ ...c, item: item.name })); setItemSearch(""); setItemOpen(false); }}
                      className={`w-full text-left px-3 py-1.5 font-display text-xs hover:bg-cyan-500/10 transition-colors flex items-center gap-2 ${
                        config.item === item.name ? "font-bold text-cyan-600" : "text-foreground"
                      }`}
                    >
                      {item.name !== "None" && getItemSpriteUrl(item.name) && (
                        <img src={getItemSpriteUrl(item.name)!} alt="" className="w-5 h-5 object-contain flex-shrink-0"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      )}
                      {getLocalizedItemName(item.name)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* EVs */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.calc?.evs}</label>
              <span className={`font-display text-[10px] font-bold ${totalEvs > 66 ? "text-red-500" : "text-foreground"}`}>{totalEvs}/66</span>
            </div>
            {STAT_KEYS.map((stat) => {
              const val = config.evs[stat as keyof typeof config.evs] || 0;
              const base = pokemon?.stats.find((s) => s.stat.name === stat)?.base_stat ?? 0;
              const iv = config.ivs[stat as keyof typeof config.ivs] ?? 31;
              const nature = NATURES.find((n) => n.name === config.nature);
              const natureMult = nature ? getNatureMultiplier(nature, stat) : 1;
              let computedStat = pokemon ? calculateStat(base, iv, val, config.level, natureMult, stat === "hp") : null;
              if (computedStat !== null && stat !== "hp") {
                const stage = config.stages[stat as keyof typeof config.stages] || 0;
                computedStat = Math.floor(computedStat * getStageMultiplier(stage));
              }
              return (
                <div key={stat} className="flex items-center gap-2 mb-1">
                  <span className="font-display text-[9px] text-muted-foreground w-10 text-right">{formatStatName(stat)}</span>
                  <input type="range" min={0} max={32} step={1} value={val}
                    onChange={(e) => {
                      const newVal = parseInt(e.target.value);
                      const otherTotal = totalEvs - val;
                      const clamped = Math.min(32, Math.min(newVal, 66 - otherTotal));
                      setConfig((c) => ({ ...c, evs: { ...c.evs, [stat]: clamped } }));
                    }}
                    className={`flex-1 h-1 ${STAT_ACCENT[stat]}`}
                  />
                  <span className="font-display text-[9px] text-foreground w-6 text-right font-bold">{val}</span>
                  {computedStat !== null && <span className="font-display text-[9px] text-cyan-400 w-8 text-right font-bold">{computedStat}</span>}
                </div>
              );
            })}
          </div>

          {/* IVs */}
          <div>
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.ivs}</label>
            <div className="grid grid-cols-3 gap-2">
              {STAT_KEYS.map((stat) => (
                <div key={stat} className="flex items-center gap-1">
                  <span className="font-display text-[8px] text-muted-foreground w-8">{formatStatName(stat)}</span>
                  <input type="number" min={0} max={31}
                    value={config.ivs[stat as keyof typeof config.ivs] ?? 31}
                    onChange={(e) => setConfig((c) => ({ ...c, ivs: { ...c.ivs, [stat]: Math.max(0, Math.min(31, parseInt(e.target.value) || 0)) } }))}
                    className="w-12 bg-card border border-border/30 px-1 py-0.5 rounded font-display text-[10px] text-foreground text-center focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Stat Stages */}
          <div>
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.stages}</label>
            <div className="grid grid-cols-3 gap-2">
              {[...STAT_KEYS, "accuracy", "evasion"].map((stat) => (
                <div key={stat} className="flex items-center gap-1">
                  <span className="font-display text-[8px] text-muted-foreground w-8">{stat === "accuracy" ? "ACC" : stat === "evasion" ? "EVA" : formatStatName(stat)}</span>
                  <input type="number" min={-6} max={6}
                    value={config.stages[stat as keyof typeof config.stages] || 0}
                    onChange={(e) => setConfig((c) => ({ ...c, stages: { ...c.stages, [stat]: Math.max(-6, Math.min(6, parseInt(e.target.value) || 0)) } }))}
                    className="w-12 bg-card border border-border/30 px-1 py-0.5 rounded font-display text-[10px] text-foreground text-center focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.status}</label>
            <select value={config.status}
              onChange={(e) => setConfig((c) => ({ ...c, status: e.target.value as StatusCondition }))}
              className="w-full bg-card border border-border/50 px-3 py-1.5 rounded-xl font-display text-xs text-foreground focus:outline-none focus:border-cyan-500/50"
            >
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {/* Secondary Status */}
          <div>
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">{t.calc?.secondaryStatus}</label>
            <div className="flex gap-2">
              {SECONDARY_STATUS.map((s) => {
                const active = config.secondaryStatus.includes(s.value);
                return (
                  <button key={s.value}
                    onClick={() => setConfig((c) => ({
                      ...c,
                      secondaryStatus: active
                        ? c.secondaryStatus.filter((v) => v !== s.value)
                        : [...c.secondaryStatus, s.value],
                    }))}
                    className={`font-display text-[10px] px-2.5 py-1 rounded-full border transition-all ${
                      active
                        ? "bg-cyan-500/20 text-foreground border-cyan-500/50 font-bold"
                        : "bg-card text-muted-foreground border-border/30 hover:border-cyan-500/30"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reset */}
          <button
            onClick={() => setConfig(defaultConfig())}
            className="flex items-center gap-1.5 font-display text-[10px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw size={12} /> {t.calc?.reset}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background selection:bg-cyan-500/30"
      style={{ '--primary': '190 90% 50%', '--primary-foreground': '220 20% 10%' } as React.CSSProperties}
    >
      {/* Hero */}
      <section className="relative flex items-center justify-center overflow-hidden border-b border-cyan-900/20 dark:border-cyan-500/10 py-16">
        <div className="absolute inset-0 overflow-hidden bg-black">
          <img src={slowpokeBg} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.95 }} />
          <div className="absolute inset-0 bg-cyan-950/20 dark:bg-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>
        <div className="relative z-10 text-center px-4">
          <h1 className="font-display text-3xl md:text-5xl font-black tracking-tight leading-[1.1] mb-4 text-white drop-shadow-lg">
            {t.calc?.title}
          </h1>
          <p className="text-base md:text-lg max-w-2xl mx-auto leading-relaxed text-white/90 drop-shadow-md">
            {t.calc?.desc}
          </p>
        </div>
      </section>

      {/* Calculator */}
      <section className="relative max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Attacker Panel */}
          {renderPokemonPanel(
            t.calc?.attacker,
            attackerConfig,
            setAttackerConfig,
            effectiveAttacker,
            "from-red-500/80 to-orange-500/80",
            attackerItemSearch,
            setAttackerItemSearch,
            attackerItemOpen,
            setAttackerItemOpen,
            attackerMegas,
            attackerSpecies,
          )}

          {/* Center: Move Selector + Results */}
          <div className="space-y-6">
            {/* Move Selector */}
            <div className="bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 shadow-lg relative z-10">
              <div className="bg-gradient-to-r from-cyan-500/80 to-pink-500/80 p-4 flex items-center justify-center rounded-t-3xl">
                <h3 className="font-display text-lg font-bold text-white uppercase tracking-wide text-center">{t.calc?.move}</h3>
              </div>
              <div className="p-5 space-y-4">
                {/* Move search */}
                <div className="relative">
                  <div className="flex items-center gap-2 border border-border/50 bg-card px-3 py-2 rounded-xl">
                    <Search size={14} className="text-muted-foreground flex-shrink-0" />
                    <input
                      type="text"
                      value={moveSearch}
                      onChange={(e) => { setMoveSearch(e.target.value); setMoveDropdownOpen(true); }}
                      onFocus={() => setMoveDropdownOpen(true)}
                      onBlur={() => setTimeout(() => setMoveDropdownOpen(false), 200)}
                      placeholder={selectedMoveLabel || t.calc?.searchMove}
                      className="flex-1 bg-transparent font-display text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                      disabled={!effectiveAttacker}
                    />
                    {selectedMoveName && (
                      <button onClick={() => { setSelectedMoveName(null); setMoveSearch(""); }}
                        className="text-muted-foreground hover:text-foreground">
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  {moveDropdownOpen && (attacker || effectiveAttacker) && (
                    <div className="absolute z-50 top-full left-0 right-0 mt-1 border border-border/50 bg-card/95 backdrop-blur-xl rounded-xl max-h-52 overflow-y-auto shadow-lg">
                      {visibleMoves.length === 0 && (
                        <div className="px-3 py-2 text-xs text-muted-foreground font-display">{t.calc?.noMovesFound}</div>
                      )}
                      {visibleMoves.map((m, i) => {
                        const locName = localizedMoveNameByKey.get(m) || capitalize(m.replace(/-/g, " "));
                        return (
                          <button key={m}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => { setSelectedMoveName(m); setMoveSearch(""); setMoveDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-1.5 font-display text-xs hover:bg-cyan-500/10 transition-colors ${
                              selectedMoveName === m ? "font-bold text-cyan-600" : "text-foreground"
                            }`}
                          >
                            {locName}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Selected move details */}
                {moveDetail && (
                  <div className="bg-muted/30 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="font-display text-sm font-bold text-foreground">{selectedMoveLabel}</span>
                      <TypeBadge type={moveDetail.type.name} size="sm" />
                      <span className={`font-display text-[9px] px-1.5 py-0.5 rounded-full border font-bold ${
                        moveDetail.damage_class.name === "physical"
                          ? "bg-orange-500/20 text-orange-400 border-orange-500/30"
                          : moveDetail.damage_class.name === "special"
                            ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                            : "bg-gray-500/20 text-gray-400 border-gray-500/30"
                      }`}>
                        {moveDetail.damage_class.name === "physical" ? t.calc?.physical
                          : moveDetail.damage_class.name === "special" ? t.calc?.special
                          : t.calc?.statusClass}
                      </span>
                      {moveDetail.priority !== 0 && (
                        <span className={`font-display text-[9px] px-1.5 py-0.5 rounded-full border font-bold ${
                          moveDetail.priority > 0 ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"
                        }`}>
                          {t.calc?.priorityLabel}: {moveDetail.priority > 0 ? "+" : ""}{moveDetail.priority}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center">
                        <p className="font-display text-[9px] text-muted-foreground uppercase">{t.calc?.power}</p>
                        <p className="font-display text-lg font-bold text-foreground">{moveDetail.power ?? "—"}</p>
                      </div>
                      <div className="text-center">
                        <p className="font-display text-[9px] text-muted-foreground uppercase">{t.calc?.accuracy}</p>
                        <p className="font-display text-lg font-bold text-foreground">{moveDetail.accuracy ?? "∞"}</p>
                      </div>
                      <div className="text-center">
                        <p className="font-display text-[9px] text-muted-foreground uppercase">{t.calc?.pp}</p>
                        <p className="font-display text-lg font-bold text-foreground">{moveDetail.pp ?? "—"}</p>
                      </div>
                    </div>

                    {/* Move Description */}
                    {(() => {
                      // Prefer localized flavor text; fall back to English effect entry
                      const apiLang = lang === "ja" ? "ja" : lang === "fr" ? "fr" : lang === "es" ? "es" : "en";
                      const flavorEntry = moveDetail.flavor_text_entries
                        ?.filter((f) => f.language.name === apiLang)
                        .pop()
                        ?? moveDetail.flavor_text_entries?.filter((f) => f.language.name === "en").pop();
                      const effectEntry = moveDetail.effect_entries
                        ?.find((e) => e.language.name === apiLang)
                        ?? moveDetail.effect_entries?.find((e) => e.language.name === "en");
                      const desc = flavorEntry?.flavor_text
                        ?? effectEntry?.short_effect?.replace(/\$effect_chance/g, String(moveDetail.effect_chance ?? ""));
                      return desc ? (
                        <div className="border-t border-border/30 pt-2 mt-1">
                          <p className="font-display text-[9px] text-muted-foreground uppercase mb-1">{t.calc?.moveDesc}</p>
                          <p className="font-display text-[10px] text-foreground/80 leading-relaxed">{desc.replace(/\f/g, " ")}</p>
                        </div>
                      ) : null;
                    })()}

                    {/* Secondary Effects */}
                    {moveDetail.meta && (
                      (() => {
                        const meta = moveDetail.meta;
                        const ailmentNameMap: Record<string, string> = {
                          "burn": t.calc?.burn,
                          "paralysis": t.calc?.paralysis,
                          "sleep": t.calc?.sleep,
                          "freeze": t.calc?.freeze,
                          "poison": t.calc?.poison,
                          "bad-poison": t.calc?.poison,
                          "confusion": t.calc?.confused,
                          "infatuation": t.calc?.infatuated,
                        };
                        const localizeAilment = (name: string) =>
                          ailmentNameMap[name] ?? capitalize(name.replace(/-/g, " "));
                        const effects: { label: string; value: string; color: string }[] = [];
                        if (meta.drain < 0) effects.push({ label: t.calc?.recoil, value: `${Math.abs(meta.drain)}%`, color: "text-red-400" });
                        if (meta.drain > 0) effects.push({ label: t.calc?.drain, value: `${meta.drain}%`, color: "text-green-400" });
                        if (meta.healing > 0) effects.push({ label: t.calc?.healing, value: `${meta.healing}%`, color: "text-green-400" });
                        if (meta.ailment.name !== "none" && meta.ailment_chance > 0) {
                          effects.push({ label: t.calc?.ailmentChance, value: `${localizeAilment(meta.ailment.name)} ${meta.ailment_chance}%`, color: "text-yellow-400" });
                        } else if (meta.ailment.name !== "none" && meta.ailment_chance === 0) {
                          const chance = moveDetail.effect_chance ? `${moveDetail.effect_chance}%` : "100%";
                          effects.push({ label: t.calc?.ailmentChance, value: `${localizeAilment(meta.ailment.name)} ${chance}`, color: "text-yellow-400" });
                        }
                        if (meta.flinch_chance > 0) effects.push({ label: t.calc?.flinchChance, value: `${meta.flinch_chance}%`, color: "text-orange-400" });
                        if (meta.crit_rate > 0) effects.push({ label: t.calc?.critBonus, value: `+${meta.crit_rate}`, color: "text-pink-400" });
                        if (meta.min_hits && meta.max_hits) {
                          effects.push({ label: t.calc?.multiHit, value: meta.min_hits === meta.max_hits ? `${meta.min_hits} ${t.calc?.hits}` : `${meta.min_hits}-${meta.max_hits} ${t.calc?.hits}`, color: "text-cyan-400" });
                        }
                        if (moveDetail.stat_changes.length > 0) {
                          moveDetail.stat_changes.forEach((sc) => {
                            const chance = meta.stat_chance > 0 ? ` (${meta.stat_chance}%)` : moveDetail.effect_chance ? ` (${moveDetail.effect_chance}%)` : "";
                            effects.push({ label: t.calc?.statChange, value: `${formatStatName(sc.stat.name)} ${sc.change > 0 ? "+" : ""}${sc.change}${chance}`, color: sc.change > 0 ? "text-green-400" : "text-red-400" });
                          });
                        }
                        return effects.length > 0 ? (
                          <div className="border-t border-border/30 pt-2 mt-2">
                            <p className="font-display text-[9px] text-muted-foreground uppercase mb-1.5">{t.calc?.secondaryEffects}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {effects.map((eff, i) => (
                                <span key={i} className={`font-display text-[9px] px-2 py-0.5 rounded-full bg-muted/50 border border-border/30 ${eff.color}`}>
                                  {eff.label}: {eff.value}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : null;
                      })()
                    )}
                  </div>
                )}

                {/* Critical Hit Toggle */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsCritical((v) => !v)}
                    className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all ${
                      isCritical
                        ? "bg-gradient-to-r from-red-500/20 to-orange-500/20 text-foreground border-red-500/50 ring-1 ring-red-500/30 font-bold"
                        : "bg-card text-muted-foreground border-border/30 hover:border-red-500/30"
                    }`}
                  >
                    {t.calc?.criticalHit}
                  </button>
                </div>

                {/* Weather Selector */}
                <div>
                  <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1.5">{t.calc?.weather}</label>
                  <div className="flex flex-wrap gap-2">
                    {([
                      { value: "none", label: t.calc?.weatherNone },
                      { value: "sun", label: t.calc?.weatherSun },
                      { value: "rain", label: t.calc?.weatherRain },
                      { value: "sand", label: t.calc?.weatherSand },
                      { value: "snow", label: t.calc?.weatherSnow },
                    ] as const).map((w) => (
                      <button
                        key={w.value}
                        onClick={() => setWeather(w.value)}
                        className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all ${
                          weather === w.value
                            ? "bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-foreground border-cyan-500/50 ring-1 ring-cyan-500/30 font-bold"
                            : "bg-card text-muted-foreground border-border/30 hover:border-cyan-500/30"
                        }`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Terrain Selector */}
                <div>
                  <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1.5">{t.calc?.terrain}</label>
                  <div className="flex flex-wrap gap-2">
                    {([
                      { value: "none", label: t.calc?.terrainNone },
                      { value: "electric", label: t.calc?.terrainElectric },
                      { value: "grassy", label: t.calc?.terrainGrassy },
                      { value: "psychic", label: t.calc?.terrainPsychic },
                      { value: "misty", label: t.calc?.terrainMisty },
                    ] as const).map((tr) => (
                      <button
                        key={tr.value}
                        onClick={() => setTerrain(tr.value)}
                        className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all ${
                          terrain === tr.value
                            ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-foreground border-emerald-500/50 ring-1 ring-emerald-500/30 font-bold"
                            : "bg-card text-muted-foreground border-border/30 hover:border-emerald-500/30"
                        }`}
                      >
                        {tr.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add to Move Queue */}
                {selectedMoveName && (
                  <button
                    onClick={() => setMoveQueue((q) => [...q, selectedMoveName])}
                    className="w-full font-display text-xs px-3 py-2 rounded-xl border border-purple-500/30 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 transition-all uppercase tracking-wider font-bold"
                  >
                    + {t.calc?.addToQueue}
                  </button>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 shadow-lg">
              <div className="bg-gradient-to-r from-emerald-500/80 to-teal-500/80 p-4 rounded-t-3xl">
                <h3 className="font-display text-lg font-bold text-white uppercase tracking-wide text-center">{t.calc?.damage}</h3>
              </div>
              <div className="p-5">
                {result ? (
                  <div className="space-y-4">
                    {result.min === 0 && result.max === 0 && moveDetail?.power === null ? (
                      <p className="font-display text-sm text-center text-muted-foreground">{t.calc?.statusMove}</p>
                    ) : (
                      <>
                        {/* Damage Range */}
                        <div className="text-center">
                          <p className="font-display text-[9px] text-muted-foreground uppercase mb-1">{t.calc?.damageRange}</p>
                          <p className="font-display text-3xl font-black text-foreground">
                            {result.min} — {result.max}
                          </p>
                        </div>

                        {/* HP Bar */}
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="font-display text-[9px] text-muted-foreground">{t.calc?.defenderHp} {result.defenderMaxHp}</span>
                            <span className="font-display text-[9px] font-bold text-foreground">
                              {result.minPercent.toFixed(1)}% — {result.maxPercent.toFixed(1)}{t.calc?.hpPercent}
                            </span>
                          </div>
                          <div className="h-4 bg-muted/50 rounded-full overflow-hidden relative">
                            <div
                              className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(0, 100 - result.maxPercent)}%` }}
                            />
                            <div
                              className="absolute top-0 h-full bg-red-500/30 rounded-r-full transition-all duration-500"
                              style={{ left: `${Math.max(0, 100 - result.maxPercent)}%`, width: `${Math.min(100, result.maxPercent - result.minPercent)}%` }}
                            />
                          </div>
                        </div>

                        {/* KO + Effectiveness */}
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div>
                            <p className="font-display text-[9px] text-muted-foreground uppercase">{t.calc?.hitsToKo}</p>
                            <p className={`font-display text-lg font-bold ${
                              result.hitsToKo === 1 ? "text-red-500" : result.hitsToKo <= 2 ? "text-orange-500" : "text-foreground"
                            }`}>
                              {getKoLabel(result.hitsToKo, t)}
                            </p>
                          </div>
                          <div>
                            <p className="font-display text-[9px] text-muted-foreground uppercase">{t.calc?.effectiveness}</p>
                            <p className={`font-display text-lg font-bold ${
                              result.effectiveness >= 4 ? "text-red-600"
                                : result.effectiveness >= 2 ? "text-red-400"
                                : result.effectiveness === 0 ? "text-gray-400"
                                : result.effectiveness < 1 ? "text-green-500"
                                : "text-foreground"
                            }`}>
                              {getEffectivenessLabel(result.effectiveness, t)}
                            </p>
                          </div>
                          <div>
                            <p className="font-display text-[9px] text-muted-foreground uppercase">{t.calc?.hitChance}</p>
                            <p className="font-display text-lg font-bold text-foreground">
                              {(result.hitChance * 100).toFixed(0)}%
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <p className="font-display text-sm text-center text-muted-foreground py-6">
                    {t.calc?.selectBoth}
                  </p>
                )}
              </div>
            </div>

            {/* Move Queue */}
            <div className="bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 shadow-lg">
              <div className="bg-gradient-to-r from-purple-500/80 to-violet-500/80 p-4 rounded-t-3xl flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white uppercase tracking-wide">{t.calc?.moveQueue}</h3>
                {moveQueue.length > 0 && (
                  <button onClick={() => setMoveQueue([])}
                    className="font-display text-[10px] text-white/80 hover:text-white uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/20 hover:border-white/40 transition-all"
                  >
                    {t.calc?.clearQueue}
                  </button>
                )}
              </div>
              <div className="p-5">
                {moveQueue.length === 0 ? (
                  <p className="font-display text-sm text-center text-muted-foreground py-4">{t.calc?.queueEmpty}</p>
                ) : (
                  <div className="space-y-3">
                    {moveQueue.map((moveName, i) => {
                      const qMove = queueMoveQueries[i]?.data;
                      const qResult = queueResults[i];
                      const locName = qMove ? getLocalizedName(qMove.names, moveName, lang) : capitalize(moveName.replace(/-/g, " "));
                      return (
                        <div key={`${moveName}-${i}`} className="flex items-center gap-2 bg-muted/30 rounded-xl p-2">
                          <span className="font-display text-[10px] font-bold text-muted-foreground w-5 text-center">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-display text-xs font-bold text-foreground truncate">{locName}</span>
                              {qMove && <TypeBadge type={qMove.type.name} size="sm" />}
                            </div>
                            {qResult && (
                              <span className="font-display text-[10px] text-muted-foreground">
                                {qResult.min}–{qResult.max} ({qResult.minPercent.toFixed(1)}%–{qResult.maxPercent.toFixed(1)}%)
                              </span>
                            )}
                          </div>
                          <button onClick={() => setMoveQueue((q) => q.filter((_, j) => j !== i))}
                            className="text-muted-foreground hover:text-red-400 transition-colors flex-shrink-0">
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}

                    {/* Queue Total */}
                    {queueResults.some((r) => r) && (
                      <div className="border-t border-border/30 pt-3 space-y-2">
                        <div className="text-center">
                          <p className="font-display text-[9px] text-muted-foreground uppercase mb-1">{t.calc?.totalDamage}</p>
                          <p className="font-display text-2xl font-black text-foreground">
                            {queueTotalMin} — {queueTotalMax}
                          </p>
                          <p className="font-display text-xs text-muted-foreground">
                            {queueTotalMinPct.toFixed(1)}% — {queueTotalMaxPct.toFixed(1)}%
                          </p>
                        </div>
                        <div className="h-4 bg-muted/50 rounded-full overflow-hidden relative">
                          <div
                            className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(0, 100 - Math.min(100, queueTotalMaxPct))}%` }}
                          />
                          <div
                            className="absolute top-0 h-full bg-red-500/30 rounded-r-full transition-all duration-500"
                            style={{ left: `${Math.max(0, 100 - Math.min(100, queueTotalMaxPct))}%`, width: `${Math.min(100, queueTotalMaxPct - queueTotalMinPct)}%` }}
                          />
                        </div>
                        <p className={`font-display text-sm font-bold text-center ${queueTotalMaxPct >= 100 ? "text-red-500" : "text-foreground"}`}>
                          {queueTotalMaxPct >= 100 ? "KO" : `${Math.max(0, 100 - queueTotalMaxPct).toFixed(1)}% HP`}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Defender Panel */}
          {renderPokemonPanel(
            t.calc?.defender,
            defenderConfig,
            setDefenderConfig,
            effectiveDefender,
            "from-blue-500/80 to-indigo-500/80",
            defenderItemSearch,
            setDefenderItemSearch,
            defenderItemOpen,
            setDefenderItemOpen,
            defenderMegas,
            defenderSpecies,
          )}
        </div>

        {/* Type Effectiveness Guide */}
        {effectiveDefender && (
          <div className="mt-8 bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 shadow-lg p-6">
            <h3 className="font-display text-base font-bold text-foreground uppercase tracking-wide mb-4 flex items-center gap-2">
              {t.calc?.typeEffectiveness}
              {effectiveDefender && (
                <span className="font-display text-xs text-muted-foreground font-normal">
                  — {t.calc?.allTypesVs} {defenderSpecies?.names ? getLocalizedName(defenderSpecies.names, capitalize(effectiveDefender.name), lang) : capitalize(effectiveDefender.name)}
                </span>
              )}
            </h3>
            <div className="space-y-3">
              {superSuperEffective.length > 0 && (
                <div>
                  <p className="font-display text-[10px] text-red-600 uppercase tracking-widest mb-1.5 font-bold">{t.calc?.doubleSuperEff}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {superSuperEffective.map((tp) => <TypeBadge key={tp} type={tp} size="sm" />)}
                  </div>
                </div>
              )}
              {superEffective.length > 0 && (
                <div>
                  <p className="font-display text-[10px] text-red-400 uppercase tracking-widest mb-1.5 font-bold">{t.calc?.superEff}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {superEffective.map((tp) => <TypeBadge key={tp} type={tp} size="sm" />)}
                  </div>
                </div>
              )}
              {notEffective.length > 0 && (
                <div>
                  <p className="font-display text-[10px] text-green-500 uppercase tracking-widest mb-1.5 font-bold">{t.calc?.notVeryEff}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {notEffective.map((tp) => <TypeBadge key={tp} type={tp} size="sm" />)}
                  </div>
                </div>
              )}
              {barelyEffective.length > 0 && (
                <div>
                  <p className="font-display text-[10px] text-green-600 uppercase tracking-widest mb-1.5 font-bold">{t.calc?.barelyEff}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {barelyEffective.map((tp) => <TypeBadge key={tp} type={tp} size="sm" />)}
                  </div>
                </div>
              )}
              {noEffect.length > 0 && (
                <div>
                  <p className="font-display text-[10px] text-gray-400 uppercase tracking-widest mb-1.5 font-bold">{t.calc?.noEffect}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {noEffect.map((tp) => <TypeBadge key={tp} type={tp} size="sm" />)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

