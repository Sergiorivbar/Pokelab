import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  GYM_LEADERS, ELITE_FOUR, CHAMPIONS, REGIONS, PROFESSORS, EVIL_TEAMS, POKEMON_GAMES, CITY_GUIDES,
  GymLeader, EliteFourMember, Champion, Professor, EvilTeam, PokemonGame,
  fetchRegion, fetchItemList, fetchItemDetail,
} from "@/lib/pokeapi-wiki";
import {
  capitalize, PokemonTypeName, POKEMON_TYPES, TYPE_EFFECTIVENESS,
  fetchPokemon, fetchMoveList, fetchMoveDetail, fetchAbilityList, fetchAbilityDetail,
  getLocalizedName, getOfficialArtwork, NATURES,
} from "@/lib/pokeapi";
import { TypeBadge } from "@/components/TypeBadge";
import {
  Search, MapPin, Shield, Crown, Globe, ChevronDown, ChevronUp,
  GraduationCap, Skull, Gamepad2, Sparkles, Calendar, BookOpen, FlaskConical,
  Swords, BarChart3, Package, Building2, Zap, Dna, X, ArrowUpDown, Star, Flame, Megaphone
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";

type Tab = "overview" | "games" | "leaders" | "elite4" | "champions" | "professors" | "villains" | "regions" | "mechanics" | "types" | "items" | "moves" | "abilities" | "natures" | "cities";

const CITY_REGION_SOURCES = [
  { name: "Kanto", generation: "Gen I", apiNames: ["kanto"] },
  { name: "Johto", generation: "Gen II", apiNames: ["johto"] },
  { name: "Hoenn", generation: "Gen III", apiNames: ["hoenn"] },
  { name: "Sinnoh", generation: "Gen IV", apiNames: ["sinnoh"] },
  { name: "Unova", generation: "Gen V", apiNames: ["unova"] },
  { name: "Kalos", generation: "Gen VI", apiNames: ["kalos"] },
  { name: "Alola", generation: "Gen VII", apiNames: ["alola"] },
  { name: "Galar", generation: "Gen VIII", apiNames: ["galar"] },
  { name: "Hisui", generation: "Gen VIII", apiNames: ["hisui"] },
];

function cityBannerDataUrl(city: string, region: string) {
  const svg = `
  <svg xmlns='http://www.w3.org/2000/svg' width='1200' height='480' viewBox='0 0 1200 480'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='#1f2937'/>
        <stop offset='60%' stop-color='#334155'/>
        <stop offset='100%' stop-color='#0f172a'/>
      </linearGradient>
    </defs>
    <rect width='1200' height='480' fill='url(#g)'/>
    <circle cx='180' cy='120' r='120' fill='rgba(239,68,68,0.20)'/>
    <circle cx='1050' cy='80' r='160' fill='rgba(56,189,248,0.18)'/>
    <circle cx='980' cy='410' r='210' fill='rgba(250,204,21,0.15)'/>
    <text x='52' y='392' fill='#e5e7eb' font-family='Segoe UI, Arial' font-size='54' font-weight='700'>${city}</text>
    <text x='55' y='435' fill='#cbd5e1' font-family='Segoe UI, Arial' font-size='24'>${region}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function normalizeRegionName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const EXTRA_CITY_REGIONS = [
  { region: "Kanto", generation: "Gen I", color: "22303c" },
  { region: "Kanto", generation: "Gen I", color: "253341" },
  { region: "Kanto", generation: "Gen I", color: "2b3242" },
  { region: "Kanto", generation: "Gen I", color: "30344a" },
  { region: "Kanto", generation: "Gen I", color: "1f3b52" },
  { region: "Johto", generation: "Gen II", color: "374151" },
  { region: "Johto", generation: "Gen II", color: "2f3f56" },
  { region: "Johto", generation: "Gen II", color: "35495d" },
  { region: "Hoenn", generation: "Gen III", color: "1d4255" },
  { region: "Hoenn", generation: "Gen III", color: "3b4958" },
  { region: "Hoenn", generation: "Gen III", color: "2e4d5b" },
  { region: "Sinnoh", generation: "Gen IV", color: "27435a" },
  { region: "Sinnoh", generation: "Gen IV", color: "4a2f45" },
  { region: "Sinnoh", generation: "Gen IV", color: "3f4452" },
  { region: "Unova", generation: "Gen V", color: "3c4b5c" },
  { region: "Unova", generation: "Gen V", color: "2f4c58" },
  { region: "Unova", generation: "Gen V", color: "334a49" },
  { region: "Unova", generation: "Gen V", color: "3d4b45" },
  { region: "Kalos", generation: "Gen VI", color: "3c3f5a" },
  { region: "Kalos", generation: "Gen VI", color: "314d62" },
  { region: "Kalos", generation: "Gen VI", color: "4a3b4f" },
  { region: "Kalos", generation: "Gen VI", color: "2f4b68" },
  { region: "Alola", generation: "Gen VII", color: "2f5a66" },
  { region: "Alola", generation: "Gen VII", color: "315165" },
  { region: "Alola", generation: "Gen VII", color: "374c5f" },
  { region: "Alola", generation: "Gen VII", color: "2f475f" },
  { region: "Galar", generation: "Gen VIII", color: "2d4f57" },
  { region: "Galar", generation: "Gen VIII", color: "304f59" },
  { region: "Galar", generation: "Gen VIII", color: "3c4555" },
  { region: "Galar", generation: "Gen VIII", color: "26495a" },
  { region: "Paldea", generation: "Gen IX", color: "334554" },
  { region: "Paldea", generation: "Gen IX", color: "3d4f54" },
  { region: "Paldea", generation: "Gen IX", color: "305261" },
  { region: "Paldea", generation: "Gen IX", color: "2d5561" },
  { region: "Paldea", generation: "Gen IX", color: "3b4d5e" },
  { region: "Paldea", generation: "Gen IX", color: "355a4f" },
];

export default function Wiki() {
  const [tab, setTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [filterRegion, setFilterRegion] = useState<string | null>(null);
  const [expandedRegion, setExpandedRegion] = useState<string | null>(null);
  const [selectedItemUrl, setSelectedItemUrl] = useState<string | null>(null);
  const [selectedMoveName, setSelectedMoveName] = useState<string | null>(null);
  const [selectedAbilityName, setSelectedAbilityName] = useState<string | null>(null);
  const [moveSearch, setMoveSearch] = useState("");
  const [abilitySearch, setAbilitySearch] = useState("");
  const { t, lang } = useLanguage();

  const GENERATION_GUIDE = t.wiki.generationData;
  const BATTLE_MECHANICS = t.wiki.mechanicsData;
  const COMPETITIVE_ROLES = t.wiki.rolesData;
  const MAJOR_ITEMS = t.wiki.itemsData;
  const EXTRA_CITY_GUIDES = useMemo(() =>
    t.wiki.cityData.map((cd, i) => {
      const meta = EXTRA_CITY_REGIONS[i];
      return {
        name: cd.name,
        region: meta.region,
        generation: meta.generation,
        image: `https://placehold.co/1200x480/${meta.color}/e5e7eb?text=${encodeURIComponent(cd.name)}`,
        description: cd.description,
        keyNpcs: cd.keyNpcs,
        obtainableItems: cd.obtainableItems,
        notablePokemon: cd.notablePokemon,
      };
    }), [t.wiki.cityData]);

  const { data: allRegionData = [] } = useQuery({
    queryKey: ["wikiAllRegionData"],
    queryFn: async () => {
      const settled = await Promise.allSettled(
        CITY_REGION_SOURCES.flatMap((region) =>
          region.apiNames.map(async (apiName) => ({
            region,
            data: await fetchRegion(apiName),
          }))
        )
      );
      return settled
        .filter((entry): entry is PromiseFulfilledResult<{ region: { name: string; generation: string; apiNames: string[] }; data: Awaited<ReturnType<typeof fetchRegion>> }> => entry.status === "fulfilled")
        .map((entry) => entry.value);
    },
    enabled: tab === "cities",
    staleTime: Infinity,
  });

  useEffect(() => {
    if (tab === "cities") setFilterRegion(null);
  }, [tab]);

  const TABS: { key: Tab; label: string; icon: typeof Shield; color: string }[] = [
    { key: "overview", label: t.wiki.tabs.overview, icon: BookOpen, color: "text-primary" },
    { key: "games", label: t.wiki.tabs.games, icon: Gamepad2, color: "text-type-electric" },
    { key: "leaders", label: t.wiki.tabs.leaders, icon: Shield, color: "text-type-fighting" },
    { key: "elite4", label: t.wiki.tabs.elite4, icon: Crown, color: "text-type-psychic" },
    { key: "champions", label: t.wiki.tabs.champions, icon: Crown, color: "text-champion" },
    { key: "professors", label: t.wiki.tabs.professors, icon: GraduationCap, color: "text-type-grass" },
    { key: "villains", label: t.wiki.tabs.villains, icon: Skull, color: "text-type-ghost" },
    { key: "regions", label: t.wiki.tabs.regions, icon: Globe, color: "text-type-water" },
    { key: "mechanics", label: t.wiki.tabs.mechanics, icon: FlaskConical, color: "text-type-fire" },
    { key: "types", label: t.wiki.tabs.types, icon: Swords, color: "text-type-dragon" },
    { key: "items", label: t.wiki.tabs.items, icon: Package, color: "text-type-steel" },
    { key: "moves", label: t.wiki.tabs.moves || "MOVES", icon: Zap, color: "text-type-electric" },
    { key: "abilities", label: t.wiki.tabs.abilities || "ABILITIES", icon: Dna, color: "text-type-psychic" },
    { key: "natures", label: t.wiki.tabs.natures || "NATURES", icon: ArrowUpDown, color: "text-type-grass" },
    { key: "cities", label: t.wiki.tabs.cities, icon: Building2, color: "text-type-ground" },
  ];

  const { data: allItems = [] } = useQuery({
    queryKey: ["wikiItemList"],
    queryFn: () => fetchItemList(2200),
    staleTime: Infinity,
    enabled: tab === "items",
  });

  const { data: selectedItemDetail, isLoading: loadingItemDetail } = useQuery({
    queryKey: ["wikiItemDetail", selectedItemUrl],
    queryFn: () => fetchItemDetail(selectedItemUrl!),
    enabled: !!selectedItemUrl,
    staleTime: Infinity,
  });

  // --- Moves tab ---
  const { data: allMoves = [] } = useQuery({
    queryKey: ["wikiMoveList"],
    queryFn: () => fetchMoveList(950),
    staleTime: Infinity,
    enabled: tab === "moves",
  });

  const { data: selectedMoveDetail, isLoading: loadingMoveDetail } = useQuery({
    queryKey: ["wikiMoveDetail", selectedMoveName],
    queryFn: () => fetchMoveDetail(selectedMoveName!),
    enabled: !!selectedMoveName,
    staleTime: Infinity,
  });

  // --- Abilities tab ---
  const { data: allAbilities = [] } = useQuery({
    queryKey: ["wikiAbilityList"],
    queryFn: () => fetchAbilityList(400),
    staleTime: Infinity,
    enabled: tab === "abilities",
  });

  const { data: selectedAbilityDetail, isLoading: loadingAbilityDetail } = useQuery({
    queryKey: ["wikiAbilityDetail", selectedAbilityName],
    queryFn: () => fetchAbilityDetail(selectedAbilityName!),
    enabled: !!selectedAbilityName,
    staleTime: Infinity,
  });

  const availableRegionNames = useMemo(() => {
    const set = new Set<string>();

    if (tab === "leaders") GYM_LEADERS.forEach((l) => set.add(l.region));
    if (tab === "elite4") ELITE_FOUR.forEach((l) => set.add(l.region));
    if (tab === "champions") CHAMPIONS.forEach((c) => set.add(c.region));
    if (tab === "professors") PROFESSORS.forEach((p) => set.add(p.region));
    if (tab === "villains") EVIL_TEAMS.forEach((v) => v.region.split("/").forEach((r) => set.add(r.trim())));
    if (tab === "cities") {
      CITY_REGION_SOURCES.forEach((r) => set.add(r.name));
      CITY_GUIDES.forEach((c) => set.add(c.region));
      EXTRA_CITY_GUIDES.forEach((c) => set.add(c.region));
    }

    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tab, EXTRA_CITY_GUIDES]);

  useEffect(() => {
    if (filterRegion && !availableRegionNames.includes(filterRegion)) {
      setFilterRegion(null);
    }
  }, [filterRegion, availableRegionNames]);

  const filteredLeaders = useMemo(() => {
    let list = GYM_LEADERS;
    if (filterRegion) list = list.filter((l) => l.region === filterRegion);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((l) => l.name.toLowerCase().includes(q) || l.type.includes(q) || l.region.toLowerCase().includes(q) || l.badge.toLowerCase().includes(q));
    }
    return list;
  }, [search, filterRegion]);

  const filteredElite = useMemo(() => {
    let list = ELITE_FOUR;
    if (filterRegion) list = list.filter((l) => l.region === filterRegion);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((l) => l.name.toLowerCase().includes(q) || l.type.includes(q));
    }
    return list;
  }, [search, filterRegion]);

  const filteredChampions = useMemo(() => {
    let list = CHAMPIONS;
    if (filterRegion) list = list.filter((c) => c.region === filterRegion);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
    }
    return list;
  }, [search, filterRegion]);

  const filteredProfessors = useMemo(() => {
    let list = PROFESSORS;
    if (filterRegion) list = list.filter((p) => p.region === filterRegion);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.region.toLowerCase().includes(q) || p.specialty.toLowerCase().includes(q));
    }
    return list;
  }, [search, filterRegion]);

  const filteredVillains = useMemo(() => {
    let list = EVIL_TEAMS;
    if (filterRegion) list = list.filter((t) => t.region.includes(filterRegion!));
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((t) => t.name.toLowerCase().includes(q) || t.leader.toLowerCase().includes(q));
    }
    return list;
  }, [search, filterRegion]);

  const filteredGames = useMemo(() => {
    let list = POKEMON_GAMES;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((g) => g.title.toLowerCase().includes(q) || g.region.toLowerCase().includes(q) || g.generation.toLowerCase().includes(q));
    }
    return list;
  }, [search]);

  const filteredApiItems = useMemo(() => {
    if (!search) return allItems;
    const q = search.toLowerCase();
    return allItems.filter((i) => i.name.includes(q));
  }, [allItems, search]);

  const filteredMoves = useMemo(() => {
    let list = allMoves;
    const q = (search || moveSearch).toLowerCase();
    if (q) list = list.filter((m) => m.name.includes(q));
    return list;
  }, [allMoves, search, moveSearch]);

  const filteredAbilities = useMemo(() => {
    let list = allAbilities;
    const q = (search || abilitySearch).toLowerCase();
    if (q) list = list.filter((a) => a.name.includes(q));
    return list;
  }, [allAbilities, search, abilitySearch]);

  const filteredNatures = useMemo(() => {
    if (!search) return NATURES;
    const q = search.toLowerCase();
    return NATURES.filter((n) => n.name.toLowerCase().includes(q));
  }, [search]);

  const filteredCities = useMemo(() => {
    const cityRegex = /(city|town|village|plateau|polis|burg|port|harbor|harbour)/;
    const nonCityRegex = /(route|road|cave|forest|mount|island|sea|river|lake|bay|desert|tunnel|path|meadow|field|tower|lab|mine|ruins|gate|house|mansion|dojo|station|zone|area)/;
    const normalizeName = (raw: string) => capitalize(raw.replace(/-/g, " "));
    const normalizeKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

    const allGuides = [...CITY_GUIDES, ...EXTRA_CITY_GUIDES];

    const resolveGuide = (displayName: string, regionName: string) => {
      const keyA = normalizeKey(displayName);
      return allGuides.find((g) => {
        if (normalizeRegionName(g.region) !== normalizeRegionName(regionName)) return false;
        const keyB = normalizeKey(g.name);
        return keyA === keyB || keyA.includes(keyB) || keyB.includes(keyA);
      });
    };

    const apiCities = allRegionData.flatMap(({ region, data }) =>
      data.locations
        .filter((loc) => cityRegex.test(loc.name) && !nonCityRegex.test(loc.name))
        .map((loc) => {
          const displayName = normalizeName(loc.name);
          const guide = resolveGuide(displayName, region.name);

          return {
            name: guide?.name || displayName,
            region: region.name,
            generation: region.generation,
            description: guide?.description || t.wiki.cityFallbackDesc.replace("{region}", region.name),
            keyNpcs: guide?.keyNpcs || [t.wiki.npcsFallback],
            obtainableItems: guide?.obtainableItems || [t.wiki.itemsFallback],
            notablePokemon: guide?.notablePokemon || [],
            image: guide?.image || cityBannerDataUrl(guide?.name || displayName, region.name),
            source: "api" as const,
          };
        })
    );

    const merged = apiCities
      .concat(
        allGuides.filter((g) => !apiCities.some((c) => c.name.toLowerCase() === g.name.toLowerCase() && c.region === g.region))
          .map((g) => ({
            name: g.name,
            region: g.region,
            generation: g.generation,
            description: g.description,
            keyNpcs: g.keyNpcs,
            obtainableItems: g.obtainableItems,
            notablePokemon: g.notablePokemon,
            image: g.image || cityBannerDataUrl(g.name, g.region),
            source: "guide" as const,
          }))
      )
      .sort((a, b) => `${a.region}-${a.name}`.localeCompare(`${b.region}-${b.name}`));

    let list = merged;
    if (filterRegion) list = list.filter((c) => normalizeRegionName(c.region) === normalizeRegionName(filterRegion));
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((c) =>
        c.name.toLowerCase().includes(q)
        || c.region.toLowerCase().includes(q)
        || c.description.toLowerCase().includes(q)
        || c.keyNpcs.some((n) => n.toLowerCase().includes(q))
        || c.obtainableItems.some((i) => i.toLowerCase().includes(q))
      );
    }
    return list;
  }, [allRegionData, search, filterRegion, EXTRA_CITY_GUIDES]);

  const filteredMechanics = useMemo(() => {
    if (!search) return BATTLE_MECHANICS;
    const q = search.toLowerCase();
    return BATTLE_MECHANICS.filter((m) =>
      m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q) || m.detail.toLowerCase().includes(q)
    );
  }, [search, BATTLE_MECHANICS]);

  const filteredRoles = useMemo(() => {
    if (!search) return COMPETITIVE_ROLES;
    const q = search.toLowerCase();
    return COMPETITIVE_ROLES.filter((r) =>
      r.role.toLowerCase().includes(q) || r.purpose.toLowerCase().includes(q) || r.examples.some((e) => e.toLowerCase().includes(q))
    );
  }, [search, COMPETITIVE_ROLES]);

  const filteredItems = useMemo(() => {
    if (!search) return MAJOR_ITEMS;
    const q = search.toLowerCase();
    return MAJOR_ITEMS.filter((i) =>
      i.item.toLowerCase().includes(q) || i.use.toLowerCase().includes(q) || i.tags.some((tg) => tg.toLowerCase().includes(q))
    );
  }, [search, MAJOR_ITEMS]);

  const typeProfiles = useMemo(() => {
    return POKEMON_TYPES.map((atkType) => {
      const matchup = TYPE_EFFECTIVENESS[atkType] || {};
      const strong = Object.entries(matchup).filter(([, mult]) => mult === 2).map(([t]) => t);
      const weak = Object.entries(matchup).filter(([, mult]) => mult === 0.5).map(([t]) => t);
      const immune = Object.entries(matchup).filter(([, mult]) => mult === 0).map(([t]) => t);
      const defensiveWeakTo = POKEMON_TYPES.filter((defAgainst) => (TYPE_EFFECTIVENESS[defAgainst]?.[atkType] || 1) === 2);
      const defensiveResists = POKEMON_TYPES.filter((defAgainst) => (TYPE_EFFECTIVENESS[defAgainst]?.[atkType] || 1) === 0.5);
      const defensiveImmuneTo = POKEMON_TYPES.filter((defAgainst) => (TYPE_EFFECTIVENESS[defAgainst]?.[atkType] || 1) === 0);

      return {
        atkType,
        strong,
        weak,
        immune,
        defensiveWeakTo,
        defensiveResists,
        defensiveImmuneTo,
      };
    });
  }, []);

  const filteredTypeProfiles = useMemo(() => {
    if (!search) return typeProfiles;
    const q = search.toLowerCase();
    return typeProfiles.filter((t) =>
      t.atkType.includes(q)
      || t.strong.some((x) => x.includes(q))
      || t.weak.some((x) => x.includes(q))
      || t.defensiveWeakTo.some((x) => x.includes(q))
      || t.defensiveResists.some((x) => x.includes(q))
    );
  }, [search, typeProfiles]);

  const wikiStats = useMemo(() => {
    const uniqueRegions = new Set([
      ...GYM_LEADERS.map((l) => l.region),
      ...ELITE_FOUR.map((e) => e.region),
      ...CHAMPIONS.map((c) => c.region),
      ...PROFESSORS.map((p) => p.region),
    ]);

    return {
      games: POKEMON_GAMES.length,
      leaders: GYM_LEADERS.length,
      elite: ELITE_FOUR.length,
      champions: CHAMPIONS.length,
      professors: PROFESSORS.length,
      villains: EVIL_TEAMS.length,
      regions: uniqueRegions.size,
      generations: new Set(POKEMON_GAMES.map((g) => g.generation)).size,
    };
  }, []);

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-52 flex-shrink-0 border-r border-border bg-sidebar p-3 flex flex-col gap-4 overflow-y-auto">
        <div>
          <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
            {t.wiki.search}
          </label>
          <div className="relative">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.wiki.searchPlaceholder}
              className="w-full bg-muted border border-border px-2 pl-7 py-1.5 rounded-md font-display text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
            />
          </div>
        </div>

        <div>
          <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
            {t.wiki.section}
          </label>
          <div className="flex flex-col gap-0.5">
            {TABS.map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`font-display text-[11px] text-left px-2 py-1.5 rounded-md flex items-center gap-2 transition-all duration-150
                  ${tab === key ? "bg-accent text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-accent/50"}`}
              >
                <Icon size={12} className={tab === key ? color : ""} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {(["leaders", "elite4", "champions", "professors", "villains", "cities"] as Tab[]).includes(tab) && (
          <div>
            <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
              {t.wiki.region}
            </label>
            <div className="flex flex-col gap-0.5">
              <button
                onClick={() => setFilterRegion(null)}
                className={`font-display text-[11px] text-left px-2 py-1 rounded-md transition-colors duration-100
                  ${filterRegion === null ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-accent/50"}`}
              >
                {t.wiki.all}
              </button>
              {availableRegionNames.map((r) => (
                <button
                  key={r}
                  onClick={() => setFilterRegion(r)}
                  className={`font-display text-[11px] text-left px-2 py-1 rounded-md transition-colors duration-100
                    ${filterRegion === r ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-accent/50"}`}
                >
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {tab === "games" && (
          <div>
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <Gamepad2 size={14} className="text-type-electric" />
              {t.wiki.mainGames} · {filteredGames.length}
            </h2>
            <div className="flex flex-col gap-2">
              {filteredGames.map((game, i) => (
                <GameCard key={i} game={game} />
              ))}
            </div>
          </div>
        )}

        {tab === "overview" && (
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <BookOpen size={14} className="text-primary" />
              {t.wiki.globalEncyclopedia}
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-2">
              {[
                { label: t.wiki.tabs.games, value: wikiStats.games },
                { label: t.wiki.gymLeaders, value: wikiStats.leaders },
                { label: t.wiki.eliteFourTitle, value: wikiStats.elite },
                { label: t.wiki.championsTitle, value: wikiStats.champions },
                { label: t.wiki.professorsTitle, value: wikiStats.professors },
                { label: t.wiki.villainTeams, value: wikiStats.villains },
                { label: t.wiki.regionsTitle, value: wikiStats.regions },
                { label: t.wiki.generation, value: wikiStats.generations },
              ].map((s) => (
                <div key={s.label} className="bg-card border border-border rounded-lg p-3">
                  <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{s.label}</div>
                  <div className="font-display text-xl font-bold text-foreground mt-1">{s.value}</div>
                </div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                <BarChart3 size={12} className="text-primary" />
                {t.wiki.genTimeline}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                {GENERATION_GUIDE.filter((g) => !search || `${g.gen} ${g.region} ${g.gimmick} ${g.highlights.join(" ")}`.toLowerCase().includes(search.toLowerCase())).map((g) => (
                  <div key={g.gen} className="border border-border rounded-md p-3 bg-muted/30">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-foreground">{g.gen}</span>
                      <span className="font-display text-[10px] text-muted-foreground">{g.years}</span>
                    </div>
                    <div className="font-display text-[11px] text-primary mt-0.5">{g.region}</div>
                    <p className="font-body text-xs text-muted-foreground mt-2">{g.gimmick}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {g.highlights.map((h) => (
                        <span key={h} className="font-display text-[10px] px-1.5 py-0.5 rounded border border-border bg-card text-foreground/80">{h}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "leaders" && (
          <div>
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <Shield size={14} className="text-type-fighting" />
              {t.wiki.gymLeaders} · {filteredLeaders.length}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2">
              {filteredLeaders.map((leader, i) => (
                <LeaderCard key={`${leader.name}-${i}`} leader={leader} />
              ))}
            </div>
          </div>
        )}

        {tab === "elite4" && (
          <div>
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <Crown size={14} className="text-type-psychic" />
              {t.wiki.eliteFourTitle} · {filteredElite.length}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2">
              {filteredElite.map((member, i) => (
                <EliteCard key={`${member.name}-${i}`} member={member} />
              ))}
            </div>
          </div>
        )}

        {tab === "champions" && (
          <div>
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <Crown size={14} className="text-champion" />
              {t.wiki.championsTitle} · {filteredChampions.length}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-2">
              {filteredChampions.map((champ, i) => (
                <ChampionCard key={`${champ.name}-${i}`} champion={champ} />
              ))}
            </div>
          </div>
        )}

        {tab === "professors" && (
          <div>
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <GraduationCap size={14} className="text-type-grass" />
              {t.wiki.professorsTitle} · {filteredProfessors.length}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-2">
              {filteredProfessors.map((prof, i) => (
                <ProfessorCard key={i} professor={prof} />
              ))}
            </div>
          </div>
        )}

        {tab === "villains" && (
          <div>
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <Skull size={14} className="text-type-ghost" />
              {t.wiki.villainTeams} · {filteredVillains.length}
            </h2>
            <div className="flex flex-col gap-2">
              {filteredVillains.map((team, i) => (
                <VillainCard key={i} team={team} />
              ))}
            </div>
          </div>
        )}

        {tab === "regions" && (
          <div>
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <Globe size={14} className="text-type-water" />
              {t.wiki.regionsTitle} · {REGIONS.length}
            </h2>
            <div className="flex flex-col gap-2">
              {REGIONS.map((region) => (
                <RegionCard
                  key={region.name}
                  region={region}
                  isExpanded={expandedRegion === region.name}
                  onToggle={() => setExpandedRegion(expandedRegion === region.name ? null : region.name)}
                />
              ))}
            </div>
          </div>
        )}

        {tab === "mechanics" && (
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <FlaskConical size={14} className="text-type-fire" />
              {t.wiki.battleMechanics}
            </h2>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
              {filteredMechanics.map((m) => (
                <div key={m.name} className="bg-card border border-border rounded-lg p-4">
                  <div className="font-display text-sm font-bold text-foreground">{m.name}</div>
                  <p className="font-body text-xs text-muted-foreground mt-1">{m.desc}</p>
                  <p className="font-body text-xs text-foreground/80 mt-2">{m.detail}</p>
                </div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">{t.wiki.competitiveRoles}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                {filteredRoles.map((r) => (
                  <div key={r.role} className="border border-border rounded-md p-3 bg-muted/30">
                    <div className="font-display text-xs font-bold text-foreground">{r.role}</div>
                    <p className="font-body text-xs text-muted-foreground mt-1">{r.purpose}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {r.examples.map((e) => (
                        <span key={e} className="font-display text-[10px] bg-card border border-border rounded px-1.5 py-0.5">{e}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">{t.wiki.keyMetaItems}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2">
                {filteredItems.map((i) => (
                  <div key={i.item} className="border border-border rounded-md p-3 bg-muted/30">
                    <div className="font-display text-xs font-bold text-foreground">{i.item}</div>
                    <p className="font-body text-xs text-muted-foreground mt-1">{i.use}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {i.tags.map((t) => (
                        <span key={t} className="font-display text-[10px] bg-primary/10 text-primary border border-primary/20 rounded px-1.5 py-0.5">{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "types" && (
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Swords size={14} className="text-type-dragon" />
              {t.wiki.typeEncyclopedia}
            </h2>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
              {filteredTypeProfiles.map((profile) => (
                <div key={profile.atkType} className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TypeBadge type={profile.atkType as PokemonTypeName} size="sm" />
                    <span className="font-display text-sm font-bold text-foreground">{capitalize(profile.atkType)}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div className="border border-border rounded-md p-2 bg-muted/30">
                      <div className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">{t.wiki.attack}</div>
                      <TypeListRow title={t.wiki.superEffective} types={profile.strong} tone="success" />
                      <TypeListRow title={t.wiki.notVeryEffective} types={profile.weak} tone="muted" />
                      <TypeListRow title={t.wiki.noEffect} types={profile.immune} tone="danger" />
                    </div>
                    <div className="border border-border rounded-md p-2 bg-muted/30">
                      <div className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">{t.wiki.defense}</div>
                      <TypeListRow title={t.wiki.weakTo} types={profile.defensiveWeakTo} tone="danger" />
                      <TypeListRow title={t.wiki.resists} types={profile.defensiveResists} tone="success" />
                      <TypeListRow title={t.wiki.immuneTo} types={profile.defensiveImmuneTo} tone="primary" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "items" && (
          <div className="flex flex-col gap-3 h-full">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Package size={14} className="text-type-steel" />
              {t.wiki.pokemonItems} · {filteredApiItems.length}
            </h2>
            <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-2 min-h-[520px]">
              <div className="bg-card border border-border rounded-lg p-2 overflow-y-auto max-h-[70vh]">
                <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest px-2 py-1">{t.wiki.fullList}</div>
                <div className="space-y-0.5">
                  {filteredApiItems.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => setSelectedItemUrl(item.url)}
                      className={`w-full text-left px-2 py-1.5 rounded-md font-display text-[11px] transition-colors ${selectedItemUrl === item.url ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`}
                    >
                      {capitalize(item.name)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-card border border-border rounded-lg p-4">
                {!selectedItemUrl && (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-body text-sm">{t.wiki.selectItem}</div>
                )}

                {selectedItemUrl && loadingItemDetail && (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-body text-sm">{t.wiki.loading}</div>
                )}

                {selectedItemDetail && (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 rounded-md border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
                        {selectedItemDetail.sprites?.default ? (
                          <img
                            src={selectedItemDetail.sprites.default}
                            alt={selectedItemDetail.name}
                            className="w-12 h-12 object-contain image-rendering-pixelated"
                            loading="lazy"
                          />
                        ) : (
                          <Package size={18} className="text-muted-foreground" />
                        )}
                      </div>
                      <div>
                      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.item}</div>
                      <h3 className="font-display text-lg font-bold text-foreground">{capitalize(selectedItemDetail.name)}</h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <InfoBox label="ID" value={String(selectedItemDetail.id)} />
                      <InfoBox label={t.wiki.cost} value={String(selectedItemDetail.cost)} />
                      <InfoBox label={t.wiki.category} value={capitalize(selectedItemDetail.category.name)} />
                      <InfoBox label={t.wiki.fling} value={selectedItemDetail.fling_power ? String(selectedItemDetail.fling_power) : "-"} />
                    </div>

                    <div className="space-y-2">
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.shortDescription}</div>
                        <p className="font-body text-sm text-foreground/90 mt-1">
                          {selectedItemDetail.effect_entries.find((e) => e.language.name === "en")?.short_effect || t.wiki.noDescription}
                        </p>
                      </div>

                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.fullDescription}</div>
                        <p className="font-body text-sm text-muted-foreground mt-1 leading-relaxed">
                          {selectedItemDetail.effect_entries.find((e) => e.language.name === "en")?.effect || t.wiki.noExtendedDescription}
                        </p>
                      </div>

                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.flavorText}</div>
                        <p className="font-body text-sm text-muted-foreground mt-1 leading-relaxed">
                          {(selectedItemDetail.flavor_text_entries.find((e) => e.language.name === "en")?.text || t.wiki.noText).replace(/[\n\f]/g, " ")}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══ MOVES TAB ═══ */}
        {tab === "moves" && (
          <div className="flex flex-col gap-3 h-full">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Zap size={14} className="text-type-electric" />
              {t.wiki.tabs.moves || "MOVES"} · {filteredMoves.length}
            </h2>
            <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-2 min-h-[520px]">
              {/* Move list */}
              <div className="bg-card border border-border rounded-lg p-2 overflow-y-auto max-h-[70vh]">
                <div className="px-2 py-1 mb-1">
                  <div className="relative">
                    <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={moveSearch}
                      onChange={(e) => setMoveSearch(e.target.value)}
                      placeholder={t.wiki.searchMoves || "Search moves..."}
                      className="w-full bg-muted border border-border px-2 pl-7 py-1.5 rounded-md font-display text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                    />
                  </div>
                </div>
                <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest px-2 py-1">{t.wiki.fullList}</div>
                <div className="space-y-0.5">
                  {filteredMoves.map((m) => (
                    <button
                      key={m.name}
                      onClick={() => setSelectedMoveName(m.name)}
                      className={`w-full text-left px-2 py-1.5 rounded-md font-display text-[11px] transition-colors ${selectedMoveName === m.name ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`}
                    >
                      {capitalize(m.name)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Move detail */}
              <div className="bg-card border border-border rounded-lg p-4">
                {!selectedMoveName && (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-body text-sm">{t.wiki.selectMove}</div>
                )}

                {selectedMoveName && loadingMoveDetail && (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-body text-sm">{t.wiki.loading}</div>
                )}

                {selectedMoveDetail && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-lg border border-border bg-muted/40 flex items-center justify-center">
                        <Zap size={24} className="text-type-electric" />
                      </div>
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.move}</div>
                        <h3 className="font-display text-lg font-bold text-foreground">
                          {getLocalizedName(selectedMoveDetail.names, capitalize(selectedMoveDetail.name), lang)}
                        </h3>
                        <div className="font-display text-[10px] text-muted-foreground">
                          {capitalize(selectedMoveDetail.name)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <InfoBox label={t.wiki.type} value={capitalize(selectedMoveDetail.type.name)} />
                      <InfoBox label={t.wiki.power} value={selectedMoveDetail.power ? String(selectedMoveDetail.power) : "—"} />
                      <InfoBox label={t.wiki.accuracy} value={selectedMoveDetail.accuracy ? `${selectedMoveDetail.accuracy}%` : "—"} />
                      <InfoBox label={t.wiki.pp} value={selectedMoveDetail.pp ? String(selectedMoveDetail.pp) : "—"} />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      <InfoBox label={t.wiki.category} value={capitalize(selectedMoveDetail.damage_class.name)} />
                      <InfoBox label={t.wiki.priority} value={String(selectedMoveDetail.priority)} />
                      <InfoBox label="ID" value={String(selectedMoveDetail.id)} />
                    </div>

                    <div className="flex gap-2 items-center">
                      <TypeBadge type={selectedMoveDetail.type.name as PokemonTypeName} size="sm" />
                      <span className="font-display text-[10px] px-2 py-0.5 rounded border border-border bg-muted text-muted-foreground uppercase">
                        {selectedMoveDetail.damage_class.name}
                      </span>
                    </div>

                    {selectedMoveDetail.effect_entries.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.effect}</div>
                        <p className="font-body text-sm text-foreground/90 mt-1">
                          {selectedMoveDetail.effect_entries.find((e) => e.language.name === "en")?.short_effect?.replace(/\$effect_chance/g, String(selectedMoveDetail.effect_chance ?? "")) || t.wiki.noDescription}
                        </p>
                      </div>
                    )}

                    {selectedMoveDetail.flavor_text_entries.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.description}</div>
                        <p className="font-body text-sm text-muted-foreground mt-1 leading-relaxed">
                          {(selectedMoveDetail.flavor_text_entries.find((e) => e.language.name === (lang === "es" ? "es" : lang === "fr" ? "fr" : lang === "ja" ? "ja" : "en"))?.flavor_text
                            || selectedMoveDetail.flavor_text_entries.find((e) => e.language.name === "en")?.flavor_text
                            || t.wiki.noText).replace(/[\n\f]/g, " ")}
                        </p>
                      </div>
                    )}

                    {selectedMoveDetail.meta && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-1">{t.wiki.advancedDetails}</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {selectedMoveDetail.meta.ailment.name !== "none" && <InfoBox label={t.wiki.status} value={capitalize(selectedMoveDetail.meta.ailment.name)} />}
                          {selectedMoveDetail.meta.ailment_chance > 0 && <InfoBox label={t.wiki.statusChance} value={`${selectedMoveDetail.meta.ailment_chance}%`} />}
                          {selectedMoveDetail.meta.crit_rate > 0 && <InfoBox label={t.wiki.critRate} value={`+${selectedMoveDetail.meta.crit_rate}`} />}
                          {selectedMoveDetail.meta.drain !== 0 && <InfoBox label={t.wiki.drain} value={`${selectedMoveDetail.meta.drain}%`} />}
                          {selectedMoveDetail.meta.flinch_chance > 0 && <InfoBox label={t.wiki.flinchChance} value={`${selectedMoveDetail.meta.flinch_chance}%`} />}
                          {selectedMoveDetail.meta.healing !== 0 && <InfoBox label={t.wiki.healing} value={`${selectedMoveDetail.meta.healing}%`} />}
                          {(selectedMoveDetail.meta.min_hits || selectedMoveDetail.meta.max_hits) && <InfoBox label={t.wiki.hits} value={`${selectedMoveDetail.meta.min_hits ?? 1}-${selectedMoveDetail.meta.max_hits ?? 1}`} />}
                        </div>
                      </div>
                    )}

                    {selectedMoveDetail.stat_changes.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-1">{t.wiki.statChanges}</div>
                        <div className="flex flex-wrap gap-1">
                          {selectedMoveDetail.stat_changes.map((sc) => (
                            <span key={sc.stat.name} className={`font-display text-[10px] px-2 py-0.5 rounded border ${sc.change > 0 ? "bg-type-grass/15 text-type-grass border-type-grass/20" : "bg-destructive/10 text-destructive border-destructive/20"}`}>
                              {capitalize(sc.stat.name)} {sc.change > 0 ? `+${sc.change}` : sc.change}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Pokemon that learn this move */}
                    {selectedMoveDetail.learned_by_pokemon && selectedMoveDetail.learned_by_pokemon.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-2">
                          {t.wiki.pokemonLearning} · {selectedMoveDetail.learned_by_pokemon.length}
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-1.5 max-h-[300px] overflow-y-auto pr-1">
                          {selectedMoveDetail.learned_by_pokemon
                            .filter((p) => {
                              const parts = p.url.split("/").filter(Boolean);
                              const id = parseInt(parts[parts.length - 1]);
                              return id <= 1025;
                            })
                            .map((p) => {
                              const parts = p.url.split("/").filter(Boolean);
                              const id = parseInt(parts[parts.length - 1]);
                              return (
                                <Link
                                  key={p.name}
                                  to={`/pokedex/${p.name}`}
                                  className="flex items-center gap-2 p-1.5 rounded-md border border-border bg-muted/30 hover:border-primary/40 hover:bg-accent/50 transition-colors"
                                >
                                  <img src={getOfficialArtwork(id)} alt={p.name} className="w-8 h-8 object-contain" loading="lazy" />
                                  <div className="min-w-0">
                                    <div className="font-display text-[10px] text-muted-foreground">#{String(id).padStart(4, "0")}</div>
                                    <div className="font-display text-[11px] font-bold text-foreground truncate">{capitalize(p.name)}</div>
                                  </div>
                                </Link>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══ ABILITIES TAB ═══ */}
        {tab === "abilities" && (
          <div className="flex flex-col gap-3 h-full">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Dna size={14} className="text-type-psychic" />
              {t.wiki.tabs.abilities || "ABILITIES"} · {filteredAbilities.length}
            </h2>
            <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-2 min-h-[520px]">
              <div className="bg-card border border-border rounded-lg p-2 overflow-y-auto max-h-[70vh]">
                <div className="px-2 py-1 mb-1">
                  <div className="relative">
                    <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={abilitySearch}
                      onChange={(e) => setAbilitySearch(e.target.value)}
                      placeholder={t.wiki.searchAbilities || "Search abilities..."}
                      className="w-full bg-muted border border-border px-2 pl-7 py-1.5 rounded-md font-display text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                    />
                  </div>
                </div>
                <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest px-2 py-1">{t.wiki.fullList}</div>
                <div className="space-y-0.5">
                  {filteredAbilities.map((a) => (
                    <button
                      key={a.name}
                      onClick={() => setSelectedAbilityName(a.name)}
                      className={`w-full text-left px-2 py-1.5 rounded-md font-display text-[11px] transition-colors ${selectedAbilityName === a.name ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`}
                    >
                      {capitalize(a.name)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-card border border-border rounded-lg p-4">
                {!selectedAbilityName && (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-body text-sm">{t.wiki.selectAbility}</div>
                )}

                {selectedAbilityName && loadingAbilityDetail && (
                  <div className="h-full flex items-center justify-center text-muted-foreground font-body text-sm">{t.wiki.loading}</div>
                )}

                {selectedAbilityDetail && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-lg border border-border bg-muted/40 flex items-center justify-center">
                        <Dna size={24} className="text-type-psychic" />
                      </div>
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.ability}</div>
                        <h3 className="font-display text-lg font-bold text-foreground">
                          {getLocalizedName(selectedAbilityDetail.names, capitalize(selectedAbilityDetail.name), lang)}
                        </h3>
                        <div className="font-display text-[10px] text-muted-foreground">
                          {capitalize(selectedAbilityDetail.name)} · {capitalize(selectedAbilityDetail.generation.name)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <InfoBox label="ID" value={String(selectedAbilityDetail.id)} />
                      <InfoBox label={t.wiki.generation} value={capitalize(selectedAbilityDetail.generation.name)} />
                    </div>

                    {selectedAbilityDetail.effect_entries.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.effect}</div>
                        <p className="font-body text-sm text-foreground/90 mt-1">
                          {selectedAbilityDetail.effect_entries.find((e) => e.language.name === "en")?.short_effect || t.wiki.noDescription}
                        </p>
                      </div>
                    )}

                    {selectedAbilityDetail.effect_entries.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.fullDescription}</div>
                        <p className="font-body text-sm text-muted-foreground mt-1 leading-relaxed">
                          {selectedAbilityDetail.effect_entries.find((e) => e.language.name === "en")?.effect || t.wiki.noExtendedDescription}
                        </p>
                      </div>
                    )}

                    {selectedAbilityDetail.flavor_text_entries.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.flavorText}</div>
                        <p className="font-body text-sm text-muted-foreground mt-1 leading-relaxed">
                          {(selectedAbilityDetail.flavor_text_entries.find((e) => e.language.name === (lang === "es" ? "es" : lang === "fr" ? "fr" : lang === "ja" ? "ja" : "en"))?.flavor_text
                            || selectedAbilityDetail.flavor_text_entries.find((e) => e.language.name === "en")?.flavor_text
                            || t.wiki.noText).replace(/[\n\f]/g, " ")}
                        </p>
                      </div>
                    )}

                    {/* Pokemon with this ability */}
                    {selectedAbilityDetail.pokemon && selectedAbilityDetail.pokemon.length > 0 && (
                      <div>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-2">
                          {t.wiki.pokemonWithAbility} · {selectedAbilityDetail.pokemon.length}
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-1.5 max-h-[300px] overflow-y-auto pr-1">
                          {selectedAbilityDetail.pokemon
                            .filter((p) => {
                              const parts = p.pokemon.url.split("/").filter(Boolean);
                              const id = parseInt(parts[parts.length - 1]);
                              return id <= 1025;
                            })
                            .map((p) => {
                              const parts = p.pokemon.url.split("/").filter(Boolean);
                              const id = parseInt(parts[parts.length - 1]);
                              return (
                                <Link
                                  key={p.pokemon.name}
                                  to={`/pokedex/${p.pokemon.name}`}
                                  className="flex items-center gap-2 p-1.5 rounded-md border border-border bg-muted/30 hover:border-primary/40 hover:bg-accent/50 transition-colors"
                                >
                                  <img src={getOfficialArtwork(id)} alt={p.pokemon.name} className="w-8 h-8 object-contain" loading="lazy" />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1">
                                      <div className="font-display text-[10px] text-muted-foreground">#{String(id).padStart(4, "0")}</div>
                                      {p.is_hidden && <span className="font-display text-[8px] px-1 py-0 rounded bg-type-psychic/15 text-type-psychic border border-type-psychic/20">H</span>}
                                    </div>
                                    <div className="font-display text-[11px] font-bold text-foreground truncate">{capitalize(p.pokemon.name)}</div>
                                  </div>
                                </Link>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══ NATURES TAB ═══ */}
        {tab === "natures" && (
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <ArrowUpDown size={14} className="text-type-grass" />
              {t.wiki.tabs.natures || "NATURES"} · {filteredNatures.length}
            </h2>

            <div className="bg-card border border-border rounded-lg p-4">
              <div className="grid grid-cols-[35px_1fr_100px_100px] gap-2 px-2 py-1 bg-muted/50 rounded font-display text-[9px] text-muted-foreground uppercase text-center mb-1">
                <span className="text-left">#</span>
                <span className="text-left">{t.wiki.nature}</span>
                <span className="text-type-grass">{t.wiki.increases}</span>
                <span className="text-destructive">{t.wiki.decreases}</span>
              </div>
              <div className="space-y-0.5">
                {filteredNatures.map((n, i) => {
                  const isNeutral = !n.plus || !n.minus || n.plus === n.minus;
                  return (
                    <div key={n.name} className={`grid grid-cols-[35px_1fr_100px_100px] gap-2 px-2 py-2 rounded-md items-center text-[11px] ${isNeutral ? "bg-muted/20" : "bg-card hover:bg-muted/30"} transition-colors`}>
                      <span className="font-display text-muted-foreground">{i + 1}</span>
                      <span className="font-display font-bold text-foreground">{capitalize(n.name)}</span>
                      <span className={`text-center font-display ${isNeutral ? "text-muted-foreground" : "text-type-grass font-medium"}`}>
                        {isNeutral ? "—" : capitalize(n.plus!)}
                      </span>
                      <span className={`text-center font-display ${isNeutral ? "text-muted-foreground" : "text-destructive font-medium"}`}>
                        {isNeutral ? "—" : capitalize(n.minus!)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === "cities" && (
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-sm text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Building2 size={14} className="text-type-ground" />
              {t.wiki.detectedCities} · {filteredCities.length}
            </h2>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              {filteredCities.map((city) => (
                <div key={`${city.region}-${city.name}`} className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="relative w-full h-40 border-b border-border overflow-hidden">
                    <img src={city.image} alt={city.name} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--background)/0.85),hsl(var(--background)/0.15))]" />
                    <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between">
                    <div>
                      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{city.region} · {city.generation}</div>
                      <div className="font-display text-xl font-bold text-foreground mt-1">{city.name}</div>
                    </div>
                    <Building2 size={26} className="text-primary/70" />
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-foreground">{city.name}</h3>
                        <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">{city.region} · {city.generation}</div>
                      </div>
                      <span className="font-display text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">{city.source === "api" ? "API" : "GUIDE"}</span>
                    </div>

                    <p className="font-body text-xs text-muted-foreground leading-relaxed">{city.description}</p>

                    <div>
                      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.relevantNpcs}</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {city.keyNpcs.map((npc) => (
                          <span key={npc} className="font-display text-[10px] px-1.5 py-0.5 rounded border border-border bg-muted text-foreground/80">{npc}</span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.obtainableItems}</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {city.obtainableItems.map((item) => (
                          <span key={item} className="font-display text-[10px] px-1.5 py-0.5 rounded border border-type-steel/25 bg-type-steel/10 text-type-steel">{item}</span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.notablePokemon}</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {city.notablePokemon.map((p) => (
                          <PokemonLinkChip key={p} name={p} tone="neutral" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border rounded-md p-2 bg-muted/30">
      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{label}</div>
      <div className="font-display text-xs text-foreground mt-1">{value}</div>
    </div>
  );
}

function PokemonLinkChip({ name, tone = "neutral" }: { name: string; tone?: "neutral" | "champion" | "danger" | "grass" | "dragon" }) {
  const toneClass = {
    neutral: "bg-muted text-foreground/70 border-border hover:border-primary/40",
    champion: "bg-champion/10 text-champion border-champion/20 hover:border-champion/40",
    danger: "bg-destructive/10 text-destructive border-destructive/20 hover:border-destructive/40",
    grass: "bg-type-grass/15 text-type-grass border-type-grass/20 hover:border-type-grass/40",
    dragon: "bg-type-dragon/15 text-type-dragon border-type-dragon/20 hover:border-type-dragon/40",
  }[tone];

  return (
    <Link
      to={`/pokedex/${encodeURIComponent(name.toLowerCase())}`}
      className={`font-display text-[10px] px-1.5 py-0.5 rounded border transition-colors ${toneClass}`}
    >
      {name}
    </Link>
  );
}

const TRAINER_SPRITE_NAMES: Record<string, string> = {
  "Lt. Surge": "ltsurge",
  "Crasher Wake": "crasherwake",
  "Tate & Liza": "tateandliza-gen3",
  "Cilan/Chili/Cress": "cilan",
  "Drayden/Iris": "drayden",
  "Lorelei": "lorelei-gen1",
  "Agatha": "agatha-gen1",
  "Prof. Oak": "oak",
  "Prof. Elm": "elm",
  "Prof. Birch": "birch",
  "Prof. Rowan": "rowan",
  "Prof. Juniper": "juniper",
  "Prof. Sycamore": "sycamore",
  "Prof. Kukui": "kukui",
  "Prof. Magnolia": "magnolia",
  "Prof. Sada / Turo": "sada",
  "N / Ghetsis": "ghetsis",
  "Varios jefes": "penny",
};

function getTrainerSprite(name: string): string {
  const slug = TRAINER_SPRITE_NAMES[name] || name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `https://play.pokemonshowdown.com/sprites/trainers/${slug}.png`;
}

function TrainerSprite({ name, size = 48 }: { name: string; size?: number }) {
  const [error, setError] = useState(false);
  const url = getTrainerSprite(name);

  if (error) {
    return (
      <div
        className="flex items-center justify-center bg-muted/60 rounded text-muted-foreground font-display font-bold"
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        {name.replace(/^Prof\.\s*/, "").charAt(0)}
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={name}
      className="object-contain drop-shadow-sm"
      style={{ width: size, height: size }}
      loading="lazy"
      onError={() => setError(true)}
    />
  );
}

const TEAM_STYLES: Record<string, { bg: string; color: string; icon?: "skull" | "star" | "flame" | "megaphone" | "shield"; letter?: string }> = {
  "Team Rocket": { bg: "bg-red-900/80", color: "text-red-300", letter: "R" },
  "Team Aqua": { bg: "bg-blue-900/80", color: "text-blue-300", icon: "shield", letter: "A" },
  "Team Magma": { bg: "bg-red-800/80", color: "text-orange-300", icon: "flame" },
  "Team Galactic": { bg: "bg-indigo-900/80", color: "text-indigo-300", letter: "G" },
  "Team Plasma": { bg: "bg-sky-900/80", color: "text-sky-300", icon: "shield", letter: "P" },
  "Team Flare": { bg: "bg-orange-900/80", color: "text-orange-300", icon: "flame" },
  "Team Skull": { bg: "bg-purple-900/80", color: "text-purple-300", icon: "skull" },
  "Team Yell": { bg: "bg-pink-900/80", color: "text-pink-300", icon: "megaphone" },
  "Team Star": { bg: "bg-yellow-900/80", color: "text-yellow-300", icon: "star" },
};

function TeamSymbol({ teamName }: { teamName: string }) {
  const style = TEAM_STYLES[teamName] || { bg: "bg-muted", color: "text-muted-foreground", letter: "?" };
  const iconMap = { skull: Skull, star: Star, flame: Flame, megaphone: Megaphone, shield: Shield };
  const IconComponent = style.icon ? iconMap[style.icon] : null;

  return (
    <div className={`w-14 h-14 rounded-lg border border-border ${style.bg} flex flex-col items-center justify-center gap-0.5`}>
      {IconComponent && !style.letter && <IconComponent size={28} className={style.color} />}
      {IconComponent && style.letter && (
        <>
          <IconComponent size={16} className={style.color} />
          <span className={`font-display font-black text-sm leading-none ${style.color}`}>{style.letter}</span>
        </>
      )}
      {!IconComponent && style.letter && (
        <span className={`font-display font-black text-2xl italic ${style.color}`}>{style.letter}</span>
      )}
    </div>
  );
}

type BattleRole = "leader" | "elite" | "champion" | "villain";

function parseGenerationNumber(generation: string) {
  const match = generation.match(/\d+/);
  return match ? Number(match[0]) : 1;
}

function inferBattleLevel(role: BattleRole, generation: string, slot: number, teamSize: number) {
  const genNum = parseGenerationNumber(generation);
  const roleBase = {
    leader: 10,
    elite: 45,
    champion: 55,
    villain: 20,
  }[role];

  const genBonus = (genNum - 1) * 2;
  const slotBonus = Math.floor((slot / Math.max(teamSize - 1, 1)) * 12);
  return Math.min(100, roleBase + genBonus + slotBonus);
}

function inferBattleItem(level: number, role: BattleRole) {
  if (role === "champion") return "Choice Scarf";
  if (role === "elite") return level >= 56 ? "Life Orb" : "Sitrus Berry";
  if (role === "villain") return level >= 45 ? "Black Sludge" : "Oran Berry";
  return level >= 40 ? "Sitrus Berry" : "Oran Berry";
}

function BattlePokemonChip({
  trainer,
  pokemonName,
  role,
  generation,
  slot,
  teamSize,
  tone,
}: {
  trainer: string;
  pokemonName: string;
  role: BattleRole;
  generation: string;
  slot: number;
  teamSize: number;
  tone?: "neutral" | "champion" | "danger" | "grass" | "dragon";
}) {
  const [open, setOpen] = useState(false);
  const level = inferBattleLevel(role, generation, slot, teamSize);
  const item = inferBattleItem(level, role);

  const { data: pokemonData } = useQuery({
    queryKey: ["battlePokemonLoadout", trainer, pokemonName, level],
    queryFn: () => fetchPokemon(pokemonName.toLowerCase()),
    enabled: open,
    staleTime: Infinity,
  });

  const moves = useMemo(() => {
    if (!pokemonData) return [] as string[];

    // Find latest version group available for this Pokémon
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
    const available = new Set<string>();
    for (const m of pokemonData.moves) {
      for (const v of m.version_group_details) {
        if ((v as any).version_group?.name) available.add((v as any).version_group.name);
      }
    }
    const latestVG = VERSION_PRIORITY.find((vg) => available.has(vg));

    const levelMoves = pokemonData.moves
      .map((m) => {
        let details = m.version_group_details;
        if (latestVG) {
          const inLatest = details.filter((v) => (v as any).version_group?.name === latestVG);
          if (inLatest.length > 0) details = inLatest;
        }
        const detail = details
          .filter((v) => v.move_learn_method.name === "level-up" && v.level_learned_at <= level)
          .sort((a, b) => b.level_learned_at - a.level_learned_at)[0];
        return detail ? { name: m.move.name, lvl: detail.level_learned_at } : null;
      })
      .filter((m): m is { name: string; lvl: number } => !!m)
      .sort((a, b) => b.lvl - a.lvl);

    const unique: string[] = [];
    for (const move of levelMoves) {
      if (!unique.includes(move.name)) unique.push(move.name);
      if (unique.length === 4) break;
    }

    if (unique.length < 4) {
      const fallback = pokemonData.moves.slice(0, 8).map((m) => m.move.name);
      for (const f of fallback) {
        if (!unique.includes(f)) unique.push(f);
        if (unique.length === 4) break;
      }
    }

    return unique;
  }, [pokemonData, level]);

  return (
    <div className="inline-block">
      <div className="flex items-center gap-1">
        <Link
          to={`/pokedex/${encodeURIComponent(pokemonName.toLowerCase())}`}
          className="font-display text-[10px] px-1.5 py-0.5 rounded border transition-colors bg-muted text-foreground/80 border-border hover:border-primary/40"
        >
          {pokemonName}
        </Link>
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="font-display text-[10px] px-1.5 py-0.5 rounded border border-primary/20 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          Lv.{level}
        </button>
      </div>
      {open && (
        <BattleLoadoutPopover pokemonName={pokemonName} item={item} moves={moves} />
      )}
    </div>
  );
}

function BattleLoadoutPopover({ pokemonName, item, moves }: { pokemonName: string; item: string; moves: string[] }) {
  const { t } = useLanguage();
  return (
    <div className="mt-1 border border-border rounded-md p-2 bg-card min-w-[220px] shadow-sm">
      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.combatLoadout}</div>
      <div className="font-display text-[11px] text-foreground mt-1">{t.wiki.object}: <span className="text-primary">{item}</span></div>
      <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mt-2">{t.wiki.moves2}</div>
      <div className="flex flex-wrap gap-1 mt-1">
        {moves.length === 0 && <span className="font-display text-[10px] text-muted-foreground">{t.wiki.loading}</span>}
        {moves.map((move) => (
          <span key={move} className="font-display text-[10px] px-1.5 py-0.5 rounded border border-primary/25 bg-primary/10 text-primary">
            {capitalize(move)}
          </span>
        ))}
      </div>
    </div>
  );
}

function TypeListRow({
  title,
  types,
  tone,
}: {
  title: string;
  types: string[];
  tone: "success" | "danger" | "muted" | "primary";
}) {
  const toneClass = {
    success: "bg-type-grass/15 text-type-grass border-type-grass/20",
    danger: "bg-destructive/10 text-destructive border-destructive/20",
    muted: "bg-muted text-muted-foreground border-border",
    primary: "bg-primary/10 text-primary border-primary/20",
  }[tone];

  return (
    <div className="mt-1.5">
      <div className="font-display text-[10px] text-muted-foreground">{title}</div>
      <div className="flex flex-wrap gap-1 mt-1">
        {types.length === 0 && (
          <span className="font-display text-[10px] text-muted-foreground">-</span>
        )}
        {types.map((type) => (
          <span key={type} className={`font-display text-[10px] px-1.5 py-0.5 rounded border ${toneClass}`}>
            {capitalize(type)}
          </span>
        ))}
      </div>
    </div>
  );
}

function GameCard({ game }: { game: PokemonGame }) {
  return (
    <div className="bg-card rounded-lg border border-border p-4 flex flex-col gap-2 hover:border-primary/30 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gamepad2 size={14} className="text-type-electric" />
          <span className="font-display text-sm font-bold text-foreground">{game.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-display text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">{game.generation}</span>
          <span className="font-display text-[10px] text-muted-foreground flex items-center gap-1">
            <Calendar size={10} />{game.year}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-4 text-[10px] font-display text-muted-foreground">
        <span><MapPin size={10} className="inline mr-1" />{game.region}</span>
        <span>{game.platform}</span>
      </div>
      {game.newMechanic && (
        <div className="flex items-center gap-1">
          <Sparkles size={10} className="text-type-fairy" />
          <span className="font-display text-[10px] text-type-fairy">{game.newMechanic}</span>
        </div>
      )}
      <div className="flex flex-wrap gap-1 mt-1">
        {game.legendaries.map((l, i) => (
          <PokemonLinkChip key={i} name={l} tone="dragon" />
        ))}
      </div>
    </div>
  );
}

function LeaderCard({ leader }: { leader: GymLeader }) {
  return (
    <div className="bg-card rounded-lg border border-border p-4 flex gap-3 hover:border-primary/30 transition-colors">
      <div className="flex-shrink-0 w-14 h-14 rounded-lg border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
        <TrainerSprite name={leader.name} size={48} />
      </div>
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TypeBadge type={leader.type as PokemonTypeName} size="sm" />
            <span className="font-display text-sm font-bold text-foreground">{leader.name}</span>
          </div>
          <span className="font-display text-[10px] text-muted-foreground">{leader.region}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display text-[10px] text-muted-foreground uppercase">
            <Shield size={10} className="inline mr-1" />
            {leader.badge} Badge
          </span>
          <span className="font-display text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded">{leader.generation}</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {leader.pokemon.map((p, i) => (
            <BattlePokemonChip
              key={i}
              trainer={leader.name}
              pokemonName={p}
              role="leader"
              generation={leader.generation}
              slot={i}
              teamSize={leader.pokemon.length}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function EliteCard({ member }: { member: EliteFourMember }) {
  return (
    <div className="bg-card rounded-lg border border-border p-4 flex gap-3 hover:border-primary/30 transition-colors">
      <div className="flex-shrink-0 w-14 h-14 rounded-lg border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
        <TrainerSprite name={member.name} size={48} />
      </div>
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TypeBadge type={member.type as PokemonTypeName} size="sm" />
            <span className="font-display text-sm font-bold text-foreground">{member.name}</span>
          </div>
        <span className="font-display text-[10px] text-muted-foreground">{member.region} · {member.generation}</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {member.pokemon.map((p, i) => (
            <BattlePokemonChip
              key={i}
              trainer={member.name}
              pokemonName={p}
              role="elite"
              generation={member.generation}
              slot={i}
              teamSize={member.pokemon.length}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChampionCard({ champion }: { champion: Champion }) {
  return (
    <div className="bg-card rounded-lg border border-border p-4 flex gap-3 hover:border-champion/30 transition-colors">
      <div className="flex-shrink-0 w-14 h-14 rounded-lg border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
        <TrainerSprite name={champion.name} size={48} />
      </div>
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
          <Crown size={14} className="text-champion" />
          <span className="font-display text-sm font-bold text-foreground">{champion.name}</span>
          </div>
          <span className="font-display text-[10px] text-muted-foreground">{champion.region} · {champion.generation}</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {champion.pokemon.map((p, i) => (
            <BattlePokemonChip
              key={i}
              trainer={champion.name}
              pokemonName={p}
              role="champion"
              generation={champion.generation}
              slot={i}
              teamSize={champion.pokemon.length}
              tone="champion"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfessorCard({ professor }: { professor: Professor }) {
  const { t } = useLanguage();
  return (
    <div className="bg-card rounded-lg border border-border p-4 flex gap-3 hover:border-type-grass/30 transition-colors">
      <div className="flex-shrink-0 w-14 h-14 rounded-lg border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
        <TrainerSprite name={professor.name} size={48} />
      </div>
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap size={14} className="text-type-grass" />
            <span className="font-display text-sm font-bold text-foreground">{professor.name}</span>
          </div>
          <span className="font-display text-[10px] text-muted-foreground">{professor.region} · {professor.generation}</span>
        </div>
        <p className="font-body text-xs text-muted-foreground">{professor.specialty}</p>
        <div>
          <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.starters}</span>
          <div className="flex gap-1 mt-1">
            {professor.startersPokemon.map((s) => (
              <PokemonLinkChip key={s} name={s} tone="grass" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function VillainCard({ team }: { team: EvilTeam }) {
  const { t } = useLanguage();
  return (
    <div className="bg-card rounded-lg border border-border p-4 flex gap-3 hover:border-type-ghost/30 transition-colors">
      <TeamSymbol teamName={team.name} />
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skull size={14} className="text-destructive" />
            <span className="font-display text-sm font-bold text-foreground">{team.name}</span>
          </div>
          <span className="font-display text-[10px] text-muted-foreground">{team.region} · {team.generation}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-display text-[10px] text-muted-foreground">{t.wiki.leader}:</span>
          <span className="font-display text-xs text-foreground font-bold">{team.leader}</span>
        </div>
        <p className="font-body text-xs text-muted-foreground leading-relaxed">{team.goal}</p>
        <div className="flex flex-wrap gap-1 mt-1">
          {team.leaderPokemon.map((p, i) => (
            <BattlePokemonChip
              key={i}
              trainer={team.name}
              pokemonName={p}
              role="villain"
              generation={team.generation}
              slot={i}
              teamSize={team.leaderPokemon.length}
              tone="danger"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function RegionCard({
  region,
  isExpanded,
  onToggle,
}: {
  region: typeof REGIONS[number];
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const { t } = useLanguage();
  const { data: regionData } = useQuery({
    queryKey: ["region", region.apiName],
    queryFn: () => fetchRegion(region.apiName),
    enabled: isExpanded,
    staleTime: Infinity,
  });

  const regionLeaders = GYM_LEADERS.filter((l) => l.region === region.name);
  const regionChampion = CHAMPIONS.find((c) => c.region === region.name);
  const regionProfessor = PROFESSORS.find((p) => p.region === region.name);
  const regionVillain = EVIL_TEAMS.find((t) => t.region.includes(region.name));

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between hover:bg-accent transition-colors"
      >
        <div className="flex items-center gap-3">
          <MapPin size={14} className="text-type-water" />
          <span className="font-display text-sm font-bold text-foreground">{region.name}</span>
          <span className="font-display text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">{region.generation}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display text-[10px] text-muted-foreground">
            {regionLeaders.length} {t.wiki.gyms}
          </span>
          {isExpanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-border pt-3">
          {/* Starters */}
          <div>
            <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.starters}</span>
            <div className="flex gap-1 mt-1">
              {region.starters.map((s) => (
                <PokemonLinkChip key={s} name={s} tone="grass" />
              ))}
            </div>
          </div>

          {/* Professor */}
          {regionProfessor && (
            <div>
              <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.professor}</span>
              <div className="flex items-center gap-2 mt-1">
                <GraduationCap size={12} className="text-type-grass" />
                <span className="font-display text-xs text-foreground font-bold">{regionProfessor.name}</span>
                <span className="font-body text-[10px] text-muted-foreground">— {regionProfessor.specialty}</span>
              </div>
            </div>
          )}

          {/* Champion */}
          {regionChampion && (
            <div>
              <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.champion}</span>
              <div className="flex items-center gap-2 mt-1">
                <Crown size={12} className="text-champion" />
                <span className="font-display text-xs text-foreground font-bold">{regionChampion.name}</span>
                <div className="flex gap-1 flex-wrap">
                  {regionChampion.pokemon.map((p, i) => (
                    <BattlePokemonChip
                      key={i}
                      trainer={regionChampion.name}
                      pokemonName={p}
                      role="champion"
                      generation={regionChampion.generation}
                      slot={i}
                      teamSize={regionChampion.pokemon.length}
                      tone="champion"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Villain */}
          {regionVillain && (
            <div>
              <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.villainTeams}</span>
              <div className="flex items-center gap-2 mt-1">
                <Skull size={12} className="text-destructive" />
                <span className="font-display text-xs text-foreground font-bold">{regionVillain.name}</span>
                <span className="font-body text-[10px] text-muted-foreground">— {regionVillain.leader}</span>
              </div>
            </div>
          )}

          {/* Gym Leaders */}
          {regionLeaders.length > 0 && (
            <div>
              <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">{t.wiki.gymLeaders}</span>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-1 mt-1">
                {regionLeaders.map((l, i) => (
                  <div key={i} className="flex items-center gap-2 bg-muted rounded p-2 border border-border">
                    <TypeBadge type={l.type as PokemonTypeName} size="sm" />
                    <span className="font-display text-[11px] text-foreground font-bold">{l.name}</span>
                    <span className="font-display text-[10px] text-muted-foreground ml-auto">{l.badge}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Locations from API */}
          {regionData && regionData.locations && (
            <div>
              <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">
                {t.wiki.detectedCities} · {regionData.locations.length}
              </span>
              <div className="flex flex-wrap gap-1 mt-1 max-h-40 overflow-y-auto">
                {regionData.locations.slice(0, 50).map((loc) => (
                  <span key={loc.name} className="font-display text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded border border-border">
                    {capitalize(loc.name)}
                  </span>
                ))}
                {regionData.locations.length > 50 && (
                  <span className="font-display text-[10px] text-muted-foreground px-1.5 py-0.5">
                    +{regionData.locations.length - 50}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
