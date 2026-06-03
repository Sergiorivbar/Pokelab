import React, { useState, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { X, ChevronDown, Search } from "lucide-react";
import { TypeBadge } from "./TypeBadge";
import {
  getOfficialArtwork, capitalize, formatStatName, getLocalizedName,
  NATURES, POKEMON_TYPES, TYPE_EFFECTIVENESS,
  fetchPokemonSpecies, fetchPokemon, fetchAbilityDetail, fetchMoveDetail, fetchEvolutionChain,
  type Pokemon, type PokemonTypeName, type EvolutionLink,
} from "@/lib/pokeapi";
import { fetchItemList, type ApiNamedResource } from "@/lib/pokeapi-wiki";
import { ItemSprite, useLocalizedItemName } from "@/pages/SummaryItemWithImage";
import { getLocalizedNature } from "@/lib/getLocalizedNature";
import { calculateStat, getNatureMultiplier } from "@/lib/damage-calc";
import { useLanguage } from "@/lib/i18n";
import { getChampionsMegas, buildFakePokemon, getChampionsMegaSpriteId } from "@/data/championsMegas";

const STAT_KEYS = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"];

const STAT_COLORS: Record<string, string> = {
  hp: "bg-red-400",
  attack: "bg-orange-400",
  defense: "bg-yellow-400",
  "special-attack": "bg-blue-400",
  "special-defense": "bg-green-400",
  speed: "bg-pink-400",
};

const STAT_ACCENT: Record<string, string> = {
  hp: "accent-red-400",
  attack: "accent-orange-400",
  defense: "accent-yellow-400",
  "special-attack": "accent-blue-400",
  "special-defense": "accent-green-400",
  speed: "accent-pink-400",
};

export interface TeamMember {
  id: number;
  name: string;
  types: string[];
  nature: string;
  ability: string;
  item: string;
  evs: Record<string, number>;
  moves: string[];
  pokemon: Pokemon;
  megaId?: number | null;
  megaName?: string | null;
  level?: number;
}

interface MegaForm {
  id: number;
  name: string;
}

interface TeamMemberEditorProps {
  member: TeamMember;
  onUpdate: (member: TeamMember) => void;
  onRemove: () => void;
}

// Shared item cache so we only fetch once
let itemCache: ApiNamedResource[] | null = null;
let itemCachePromise: Promise<ApiNamedResource[]> | null = null;

function loadItems(): Promise<ApiNamedResource[]> {
  if (itemCache) return Promise.resolve(itemCache);
  if (!itemCachePromise) {
    itemCachePromise = fetchItemList(2200).then((items) => {
      itemCache = items;
      return items;
    });
  }
  return itemCachePromise;
}

export const TeamMemberEditor: React.FC<TeamMemberEditorProps> = ({ member, onUpdate, onRemove }) => {
  const [open, setOpen] = useState(false);
  const [itemSearch, setItemSearch] = useState("");
  const [itemOpen, setItemOpen] = useState(false);
  const [allItems, setAllItems] = useState<ApiNamedResource[]>([]);
  const [moveSearch, setMoveSearch] = useState("");
  const [editingMoveSlot, setEditingMoveSlot] = useState<number | null>(null);
  const [megaForms, setMegaForms] = useState<MegaForm[]>([]);
  const [loadingMegas, setLoadingMegas] = useState(false);
  const { lang, t } = useLanguage();

  useEffect(() => {
    loadItems().then(setAllItems);
  }, []);

  // Resolve the base species ID from pokemon.species.url (works for megas/forms where member.id is the form ID)
  const speciesKey = member.pokemon?.species?.url
    ? member.pokemon.species.url.split("/").filter(Boolean).pop()!
    : member.id;

  // Load mega forms for this pokemon (PokeAPI + Champions custom megas)
  useEffect(() => {
    let cancelled = false;
    setLoadingMegas(true);
    fetchPokemonSpecies(speciesKey as string | number).then((species) => {
      if (cancelled) return;
      const megas: MegaForm[] = [];
      const seenNames = new Set<string>();
      (species.varieties || []).forEach((v) => {
        if (v.pokemon.name.includes("-mega") || v.pokemon.name.includes("-primal")) {
          const vid = parseInt(v.pokemon.url.split("/").filter(Boolean).pop() || "0");
          if (vid) { megas.push({ id: vid, name: v.pokemon.name }); seenNames.add(v.pokemon.name); }
        }
      });
      // Merge Champions custom megas (avoid duplicates)
      const baseId = typeof speciesKey === "number" ? speciesKey : parseInt(speciesKey);
      for (const cm of getChampionsMegas(baseId)) {
        if (!seenNames.has(cm.name)) {
          megas.push({ id: cm.id, name: cm.name });
        }
      }
      setMegaForms(megas);
      setLoadingMegas(false);
    }).catch(() => { if (!cancelled) setLoadingMegas(false); });
    return () => { cancelled = true; };
  }, [speciesKey]);

  // Fetch localized species name
  const { data: speciesData } = useQuery({
    queryKey: ["pokemonSpecies", speciesKey],
    queryFn: () => fetchPokemonSpecies(speciesKey as string | number),
    staleTime: Infinity,
  });
  const localizedName = speciesData ? getLocalizedName(speciesData.names, member.name, lang) : capitalize(member.name);

  // Fetch localized ability names
  const abilityNames = member.pokemon?.abilities?.map((a) => a.ability.name) || [];
  const abilityQueries = useQueries({
    queries: abilityNames.map((name) => ({
      queryKey: ["abilityDetail", name],
      queryFn: () => fetchAbilityDetail(name),
      staleTime: Infinity,
      enabled: !!name,
    })),
  });
  const getLocalizedAbility = (name: string) => {
    const idx = abilityNames.indexOf(name);
    const detail = idx >= 0 ? abilityQueries[idx]?.data : undefined;
    return detail ? getLocalizedName(detail.names, capitalize(name.replace(/-/g, " ")), lang) : capitalize(name.replace(/-/g, " "));
  };

  // Fetch localized move names for selected moves
  const selectedMoves = member.moves.filter(Boolean);
  const moveQueries = useQueries({
    queries: selectedMoves.map((name) => ({
      queryKey: ["moveDetail", name],
      queryFn: () => fetchMoveDetail(name),
      staleTime: Infinity,
      enabled: !!name,
    })),
  });
  const getLocalizedMove = (name: string) => {
    const idx = selectedMoves.indexOf(name);
    const detail = idx >= 0 ? moveQueries[idx]?.data : undefined;
    return detail ? getLocalizedName(detail.names, capitalize(name.replace(/-/g, " ")), lang) : capitalize(name.replace(/-/g, " "));
  };

  const totalEvs = STAT_KEYS.reduce((sum, s) => sum + (member.evs[s] || 0), 0);

  const filteredItems = itemSearch
    ? allItems.filter((item) => item.name.toLowerCase().includes(itemSearch.toLowerCase()))
    : allItems;

  // Detect if member pokemon is a non-default variety (mega/primal) to fetch base form moves
  const baseVarietyName = useMemo(() => {
    if (!speciesData || !member.pokemon) return null;
    const defaultVar = speciesData.varieties?.find(v => v.is_default);
    if (!defaultVar) return null;
    return member.pokemon.name !== defaultVar.pokemon.name ? defaultVar.pokemon.name : null;
  }, [speciesData, member.pokemon]);

  const { data: baseFormMoves } = useQuery({
    queryKey: ["baseFormMoves", baseVarietyName],
    queryFn: async () => {
      const p = await fetchPokemon(baseVarietyName!);
      return p.moves;
    },
    enabled: !!baseVarietyName,
    staleTime: Infinity,
  });

  // Pre-evolution moves
  const { data: evolutionChain } = useQuery({
    queryKey: ["evolution", speciesData?.evolution_chain?.url],
    queryFn: () => fetchEvolutionChain(speciesData!.evolution_chain.url),
    enabled: !!speciesData?.evolution_chain?.url,
    staleTime: Infinity,
  });

  const preEvoSpecies = useMemo(() => {
    if (!evolutionChain || !speciesData) return [];
    const path: string[] = [];
    const find = (link: EvolutionLink): boolean => {
      if (link.species.name === speciesData.name) return true;
      for (const child of link.evolves_to) {
        if (find(child)) { path.push(link.species.name); return true; }
      }
      return false;
    };
    find(evolutionChain.chain);
    return path;
  }, [evolutionChain, speciesData]);

  const { data: preEvoMoves } = useQuery({
    queryKey: ["preEvoMoves", preEvoSpecies],
    queryFn: async () => {
      const allM: any[] = [];
      for (const name of preEvoSpecies) {
        try { const p = await fetchPokemon(name); allM.push(...p.moves); } catch { /* ignore */ }
      }
      return allM;
    },
    enabled: preEvoSpecies.length > 0,
    staleTime: Infinity,
  });

  // Merge own + base form + pre-evo moves
  const mergedMoveNames = useMemo(() => {
    const seen = new Set<string>();
    const names: string[] = [];
    const addMoves = (moves: any[] | undefined) => {
      if (!moves) return;
      for (const m of moves) {
        if (!seen.has(m.move.name)) { seen.add(m.move.name); names.push(m.move.name); }
      }
    };
    addMoves(member.pokemon?.moves);
    addMoves(baseFormMoves as any);
    addMoves(preEvoMoves as any);
    return names.sort((a, b) => a.localeCompare(b));
  }, [member.pokemon, baseFormMoves, preEvoMoves]);

  const allMoves = mergedMoveNames;

  // Pre-fetch localized names for all moves so the search works in any language
  const moveDetailPreload = useQueries({
    queries: allMoves.map((name) => ({
      queryKey: ["moveDetail", name],
      queryFn: () => fetchMoveDetail(name),
      staleTime: Infinity,
      enabled: allMoves.length > 0,
    })),
  });
  const localizedMoveCacheRef = useRef(new Map<string, string>());
  allMoves.forEach((moveName, index) => {
    const detail = moveDetailPreload[index]?.data;
    if (detail?.names) {
      const locName = getLocalizedName(detail.names, capitalize(moveName.replace(/-/g, " ")), lang);
      localizedMoveCacheRef.current.set(moveName, locName);
    }
  });

  const filteredMoves = moveSearch
    ? allMoves.filter((m) => {
        const search = moveSearch.toLowerCase();
        if (m.includes(search)) return true;
        if (capitalize(m.replace(/-/g, " ")).toLowerCase().includes(search)) return true;
        const cached = localizedMoveCacheRef.current.get(m);
        if (cached && cached.toLowerCase().includes(search)) return true;
        return false;
      })
    : allMoves;

  // Translate dropdown move names
  const visibleDropdownMoves = editingMoveSlot !== null ? filteredMoves.slice(0, 60) : [];
  const getDropdownMoveName = (name: string) => {
    return localizedMoveCacheRef.current.get(name) ?? capitalize(name.replace(/-/g, " "));
  };

  const getWeaknesses = () => {
    const mult: Record<string, number> = {};
    POKEMON_TYPES.forEach((attackType) => {
      let m = 1;
      member.types.forEach((defType) => {
        m *= (TYPE_EFFECTIVENESS[attackType]?.[defType] ?? 1);
      });
      if (m !== 1) mult[attackType] = m;
    });
    return mult;
  };
  const weaknesses = getWeaknesses();
  const selectedNature = NATURES.find((n) => n.name === member.nature);
  const abilities = member.pokemon?.abilities || [];
  const displayId = member.megaId || member.id;
  const displayName = member.megaName || member.name;
  const localizedItemName = useLocalizedItemName(member.item);

  return (
    <div className="group relative bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 hover:border-cyan-500/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] hover:shadow-[0_8px_30px_rgba(6,182,212,0.15)] transition-all duration-300 mb-4">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/10 to-pink-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Header */}
      <div
        className="relative z-10 flex items-center gap-4 p-5 cursor-pointer select-none"
        onClick={() => setOpen((v) => !v)}
      >
        <img
          src={getOfficialArtwork(getChampionsMegaSpriteId(displayId))}
          alt={displayName}
          className="w-20 h-20 object-contain drop-shadow-lg flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display text-xl font-bold text-foreground uppercase tracking-wide truncate">
              {member.megaId ? capitalize(displayName) : localizedName}
            </h3>
            <span className="font-display text-xs text-muted-foreground">#{member.id}</span>
            {member.megaId && (
              <span className="font-display text-[9px] px-1.5 py-0.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border border-purple-500/30 font-bold">
                MEGA
              </span>
            )}
          </div>
          <div className="flex gap-1.5 mb-2">
            {member.types.map((t) => <TypeBadge key={t} type={t} size="sm" />)}
          </div>
          <div className="flex gap-0.5 h-1.5 rounded-full overflow-hidden bg-muted/50 max-w-xs">
            {STAT_KEYS.map((stat) => {
              const base = member.pokemon?.stats?.find((s) => s.stat.name === stat)?.base_stat || 0;
              return (
                <div
                  key={stat}
                  className={`${STAT_COLORS[stat]} transition-all duration-500`}
                  style={{ width: `${(base / 255) * 100}%`, minWidth: '2px' }}
                  title={`${formatStatName(stat)}: ${base}`}
                />
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {member.item !== "None" && (
            <div className="flex items-center gap-1 bg-muted/60 px-2 py-0.5 rounded-full border border-border/30">
              <ItemSprite itemName={member.item} />
              <span className="font-display text-[10px] text-muted-foreground truncate max-w-[80px]">
                {localizedItemName}
              </span>
            </div>
          )}
          <span className="text-muted-foreground transition-transform duration-300" style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)' }}>
            <ChevronDown size={20} />
          </span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="absolute top-3 right-3 text-muted-foreground hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-500/10"
        >
          <X size={16} />
        </button>
      </div>

      {/* Expandable content */}
      {open && (
        <div className="relative z-10 border-t border-border/30 p-5 space-y-6">

          {/* Ability selector */}
          {abilities.length > 0 && (
            <div>
              <h4 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                {t.team.abilities}
              </h4>
              <div className="flex flex-wrap gap-2">
                {abilities.map((a) => {
                  const isSelected = member.ability === a.ability.name;
                  return (
                    <button
                      key={a.ability.name}
                      onClick={() => onUpdate({ ...member, ability: a.ability.name })}
                      className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-cyan-500/20 to-pink-500/20 text-foreground border-cyan-500/50 ring-1 ring-cyan-500/30 font-bold"
                          : a.is_hidden
                            ? "bg-muted/30 text-muted-foreground border-border/30 italic hover:border-cyan-500/30 hover:bg-muted/50"
                            : "bg-card text-muted-foreground border-border/30 hover:border-cyan-500/30 hover:bg-muted/50"
                      }`}
                    >
                      {getLocalizedAbility(a.ability.name)}
                      {a.is_hidden && " (H)"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mega Evolution */}
          {megaForms.length > 0 && (
            <div>
              <h4 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                {t.team.megaEvolution}
              </h4>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onUpdate({ ...member, megaId: null, megaName: null })}
                  className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-2 ${
                    !member.megaId
                      ? "bg-gradient-to-r from-cyan-500/20 to-pink-500/20 text-foreground border-cyan-500/50 ring-1 ring-cyan-500/30 font-bold"
                      : "bg-card text-muted-foreground border-border/30 hover:border-cyan-500/30 hover:bg-muted/50"
                  }`}
                >
                  <img src={getOfficialArtwork(member.id)} alt={member.name} className="w-6 h-6 object-contain" />
                  {t.team.normal}
                </button>
                {megaForms.map((mega) => {
                  const isActive = member.megaId === mega.id;
                  const label = mega.name.includes("-mega-x") ? `${t.team.mega} X`
                    : mega.name.includes("-mega-y") ? `${t.team.mega} Y`
                    : mega.name.includes("-primal") ? t.team.primal
                    : t.team.mega;
                  return (
                    <button
                      key={mega.id}
                      onClick={async () => {
                        if (isActive) {
                          onUpdate({ ...member, megaId: null, megaName: null });
                        } else {
                          // Fetch mega pokemon data for updated types/abilities
                          // Champions custom megas use local data (id >= 90000)
                          try {
                            let megaData: any;
                            const champsMegas = getChampionsMegas(member.id);
                            const champsEntry = champsMegas.find((cm) => cm.id === mega.id);
                            if (champsEntry) {
                              megaData = buildFakePokemon(champsEntry);
                            } else {
                              megaData = await fetchPokemon(mega.id);
                            }
                            onUpdate({
                              ...member,
                              megaId: mega.id,
                              megaName: mega.name,
                              types: megaData.types.map((tp: any) => tp.type.name),
                              ability: megaData.abilities.find((a: any) => !a.is_hidden)?.ability.name || megaData.abilities[0]?.ability.name || member.ability,
                            });
                          } catch {
                            onUpdate({ ...member, megaId: mega.id, megaName: mega.name });
                          }
                        }
                      }}
                      className={`font-display text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-2 ${
                        isActive
                          ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-foreground border-purple-500/50 ring-1 ring-purple-500/30 font-bold"
                          : "bg-card text-muted-foreground border-border/30 hover:border-purple-500/30 hover:bg-muted/50"
                      }`}
                    >
                      <img src={getOfficialArtwork(getChampionsMegaSpriteId(mega.id))} alt={mega.name} className="w-6 h-6 object-contain" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Type weaknesses */}
          <div>
            <h4 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
              {t.team.weaknesses}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(weaknesses)
                .sort(([, a], [, b]) => b - a)
                .map(([type, mult]) => (
                  <div key={type} className="flex items-center gap-1">
                    <TypeBadge type={type} size="sm" />
                    <span className={`font-display text-[10px] font-bold ${
                      mult >= 4 ? "text-red-600" : mult >= 2 ? "text-red-400" : mult === 0 ? "text-gray-400" : "text-green-500"
                    }`}>
                      ×{mult}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Nature */}
          <div>
            <h4 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">{t.team.nature}</h4>
            <select
              value={member.nature}
              onChange={(e) => onUpdate({ ...member, nature: e.target.value })}
              className="w-full bg-card border border-border/50 px-3 py-2 rounded-xl font-display text-sm text-foreground focus:outline-none focus:border-cyan-500/50 transition-colors"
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
          <div className="relative z-30">
            <h4 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">{t.team.item}</h4>
            <div className="relative">
              <div className="flex items-center gap-2 bg-card border border-border/50 px-3 py-2 rounded-xl">
                <Search size={14} className="text-muted-foreground flex-shrink-0" />
                <input
                  type="text"
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                  onFocus={() => setItemOpen(true)}
                  onBlur={() => setTimeout(() => setItemOpen(false), 200)}
                  placeholder={member.item !== "None" ? capitalize(member.item.replace(/-/g, " ")) : t.team.searchItem}
                  className="flex-1 bg-transparent font-display text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {member.item !== "None" && (
                  <button onClick={() => onUpdate({ ...member, item: "None" })} className="text-muted-foreground hover:text-red-400">
                    <X size={14} />
                  </button>
                )}
              </div>
              {itemOpen && (
                <div className="absolute z-40 top-full left-0 right-0 mt-1 border border-border/50 bg-card/95 backdrop-blur-xl rounded-xl max-h-48 overflow-y-auto shadow-lg">
                  {allItems.length === 0 && (
                    <div className="px-3 py-2 text-xs text-muted-foreground font-display">{t.team.loadingItems}</div>
                  )}
                  {filteredItems.slice(0, 60).map((item) => (
                    <button
                      key={item.name}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => { onUpdate({ ...member, item: item.name }); setItemSearch(""); setItemOpen(false); }}
                      className={`w-full text-left px-3 py-1.5 font-display text-xs hover:bg-cyan-500/10 transition-colors flex items-center gap-2 ${
                        member.item === item.name ? "font-bold text-cyan-600" : "text-foreground"
                      }`}
                    >
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item.name}.png`}
                        alt=""
                        className="w-5 h-5 object-contain flex-shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      {capitalize(item.name.replace(/-/g, " "))}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* EVs */}
          <div className="relative z-0">
            <h4 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-1 flex items-center gap-1.5">
              EVs
              <span className="ml-2 text-muted-foreground font-normal normal-case flex items-center gap-1">
                  Lv. <input
                  type="number"
                  min={1}
                  max={100}
                  value={member.level ?? 50}
                  onChange={(e) => onUpdate({ ...member, level: Math.max(1, Math.min(100, parseInt(e.target.value) || 1)) })}
                  className="w-10 bg-card border border-border/30 px-1 py-0 rounded font-display text-[10px] text-foreground text-center focus:outline-none inline-block"
                />
              </span>
              <span className={`ml-auto font-bold ${totalEvs > 66 ? "text-red-500" : "text-foreground"}`}>
                {totalEvs}/66
              </span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-2">
              {STAT_KEYS.map((stat) => {
                const val = member.evs[stat] || 0;
                const base = member.pokemon?.stats.find((s) => s.stat.name === stat)?.base_stat ?? 0;
                const nature = NATURES.find((n) => n.name === member.nature);
                const natureMult = nature ? getNatureMultiplier(nature, stat) : 1;
                const computedStat = member.pokemon ? calculateStat(base, 31, val, member.level ?? 50, natureMult, stat === "hp") : null;
                return (
                  <div key={stat} className="flex items-center gap-2">
                    <span className="font-display text-[10px] text-muted-foreground w-12 text-right">{formatStatName(stat)}</span>
                    <input
                      type="range"
                      min={0}
                      max={32}
                      step={1}
                      value={val}
                      onChange={(e) => {
                        const newVal = parseInt(e.target.value);
                        const otherTotal = totalEvs - val;
                        const clamped = Math.min(32, Math.min(newVal, 66 - otherTotal));
                        onUpdate({ ...member, evs: { ...member.evs, [stat]: clamped } });
                      }}
                      className={`flex-1 h-1.5 ${STAT_ACCENT[stat]}`}
                    />
                    <span className="font-display text-[10px] text-foreground w-7 text-right font-bold">{val}</span>
                    {computedStat !== null && <span className="font-display text-[10px] text-cyan-400 w-8 text-right font-bold">{computedStat}</span>}
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => {
                const resetEvs: Record<string, number> = {};
                STAT_KEYS.forEach((s) => resetEvs[s] = 0);
                onUpdate({ ...member, evs: { ...member.evs, ...resetEvs } });
              }}
              className="mt-2 font-display text-[10px] text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.team.reset}
            </button>
          </div>

          {/* Moves */}
          <div className="relative z-0">
            <h4 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
              {t.team.moves} ({member.moves.filter(Boolean).length}/4)
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className="relative">
                  {editingMoveSlot === slot ? (
                    <div className="bg-card border border-cyan-500/30 rounded-xl p-2 shadow-lg">
                      <div className="flex items-center gap-1 mb-1">
                        <Search size={12} className="text-muted-foreground" />
                        <input
                          type="text"
                          value={moveSearch}
                          onChange={(e) => setMoveSearch(e.target.value)}
                          placeholder={t.team.searchMove}
                          className="flex-1 bg-transparent font-display text-xs text-foreground focus:outline-none"
                          autoFocus
                          onBlur={() => setTimeout(() => { setEditingMoveSlot(null); setMoveSearch(""); }, 200)}
                        />
                      </div>
                      <div className="max-h-28 overflow-y-auto">
                        {filteredMoves.length === 0 && <div className="text-[10px] text-muted-foreground px-1">{t.team.noMovesFound}</div>}
                        {visibleDropdownMoves.map((m) => (
                          <button
                            key={m}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              const newMoves = [...member.moves];
                              newMoves[slot] = m;
                              onUpdate({ ...member, moves: newMoves });
                              setEditingMoveSlot(null);
                              setMoveSearch("");
                            }}
                            className="w-full text-left px-2 py-1 font-display text-[11px] hover:bg-cyan-500/10 rounded transition-colors text-foreground"
                          >
                            {getDropdownMoveName(m)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingMoveSlot(slot)}
                      className="w-full border border-border/50 px-3 py-2 font-display text-xs rounded-xl bg-card hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all text-left"
                    >
                      {member.moves[slot] ? (
                        <span className="text-foreground">{getLocalizedMove(member.moves[slot])}</span>
                      ) : (
                        <span className="text-muted-foreground">{t.team.slot} {slot + 1}</span>
                      )}
                    </button>
                  )}
                  {member.moves[slot] && editingMoveSlot !== slot && (
                    <button
                      onClick={() => {
                        const newMoves = [...member.moves];
                        newMoves[slot] = "";
                        onUpdate({ ...member, moves: newMoves });
                      }}
                      className="absolute top-1 right-1 text-muted-foreground hover:text-red-400 transition-colors p-0.5"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
