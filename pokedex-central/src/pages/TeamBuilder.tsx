import { useState, useEffect } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import {
  fetchPokemon, fetchMoveDetail, fetchPokemonSpecies, fetchAbilityDetail,
  capitalize, getOfficialArtwork, getTypeColor, getLocalizedName,
  POKEMON_TYPES, TYPE_EFFECTIVENESS, type PokemonTypeName
} from "@/lib/pokeapi";
import { SAMPLE_TEAMS } from "@/lib/sampleTeams";
import { DEFAULT_EVS } from "@/lib/damage-calc";
import { TypeBadge } from "@/components/TypeBadge";
import { PokemonSelector } from "@/components/PokemonSelector";
import { TeamMemberEditor, type TeamMember } from "@/components/TeamMemberEditor";
import { Plus, Save, FolderOpen } from "lucide-react";
import { ItemSprite, useLocalizedItemName } from "@/pages/SummaryItemWithImage";
import { CHAMPIONS_MEGAS, buildFakePokemon } from "@/data/championsMegas";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { teamsApi, type TeamResponse } from "@/lib/api";
import { toast } from "sonner";

function defaultEvs() {
  return { ...DEFAULT_EVS };
}

function SummaryCard({ member, moveTypes }: { member: TeamMember; moveTypes: Record<string, string> }) {
  const { lang, t } = useLanguage();
  const summaryId = member.megaId || member.id;
  const summaryName = member.megaName || member.name;
  const localizedItemName = useLocalizedItemName(member.item);

  const speciesKey = (() => {
    const url = member.pokemon?.species?.url;
    if (url) {
      const parts = url.split('/').filter(Boolean);
      return parseInt(parts[parts.length - 1]);
    }
    return member.id < 10000 ? member.id : null;
  })();
  const { data: speciesData } = useQuery({
    queryKey: ["pokemonSpecies", speciesKey],
    queryFn: () => fetchPokemonSpecies(speciesKey!),
    staleTime: Infinity,
    enabled: !!speciesKey,
  });
  const localizedPokemonName = speciesData ? getLocalizedName(speciesData.names, member.name, lang) : capitalize(member.name);

  const { data: abilityData } = useQuery({
    queryKey: ["abilityDetail", member.ability],
    queryFn: () => fetchAbilityDetail(member.ability),
    staleTime: Infinity,
    enabled: !!member.ability,
  });
  const localizedAbility = abilityData ? getLocalizedName(abilityData.names, capitalize(member.ability.replace(/-/g, " ")), lang) : capitalize(member.ability.replace(/-/g, " "));

  const selectedMoves = member.moves.filter(Boolean);
  const moveDetailQueries = useQueries({
    queries: selectedMoves.map((name) => ({
      queryKey: ["moveDetail", name],
      queryFn: () => fetchMoveDetail(name),
      staleTime: Infinity,
      enabled: !!name,
    })),
  });
  const getLocalizedMove = (name: string) => {
    const idx = selectedMoves.indexOf(name);
    const detail = idx >= 0 ? moveDetailQueries[idx]?.data : undefined;
    return detail ? getLocalizedName(detail.names, capitalize(name.replace(/-/g, " ")), lang) : capitalize(name.replace(/-/g, " "));
  };

  return (
    <div className="relative bg-gradient-to-br from-cyan-600 to-pink-600 dark:from-cyan-700 dark:to-pink-800 rounded-xl overflow-hidden shadow-md border border-cyan-500/30">
      <div className="flex items-center justify-between px-3 pt-2 pb-1.5 border-b border-white/15">
        <h4 className="font-display text-xs font-black text-white uppercase tracking-wider truncate">
          {member.megaId ? capitalize(summaryName) : localizedPokemonName}
        </h4>
        <div className="flex gap-1 flex-shrink-0 ml-1">
          {member.types.map((tp) => (<TypeBadge key={tp} type={tp} size="sm" />))}
        </div>
      </div>
      <div className="flex">
        <div className="flex-1 px-3 py-2 space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <span className="font-display text-[9px] uppercase tracking-wider text-white/50 block">{t.team.abilities}</span>
              <span className="font-display text-[11px] text-white font-semibold truncate block">
                {member.ability ? localizedAbility : "—"}
              </span>
            </div>
            <div className="flex-1 min-w-0 text-right">
              <span className="font-display text-[9px] uppercase tracking-wider text-white/50 block">{t.team.item}</span>
              <div className="flex items-center justify-end gap-1">
                {member.item !== "None" && <ItemSprite itemName={member.item} />}
                <span className="font-display text-[11px] text-white font-semibold truncate">
                  {member.item !== "None" ? localizedItemName : "—"}
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-0.5">
            {[0, 1, 2, 3].map((slot) => {
              const moveName = member.moves[slot];
              const moveType = moveName ? moveTypes[moveName] : undefined;
              return (
                <div key={slot} className="flex items-center gap-1.5">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0 border border-white/20"
                    style={{ backgroundColor: moveType ? getTypeColor(moveType) : "rgba(255,255,255,0.15)" }}
                  />
                  <span className={`font-display text-[10px] ${moveName ? "text-white font-medium" : "text-white/30"}`}>
                    {moveName ? getLocalizedMove(moveName) : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="w-20 flex-shrink-0 flex items-end justify-center pb-1 pr-1">
          <img
            src={getOfficialArtwork(summaryId)}
            alt={summaryName}
            className="w-16 h-16 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
          />
        </div>
      </div>
    </div>
  );
}

export default function TeamBuilder() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [addingSlot, setAddingSlot] = useState(false);
  const [moveTypes, setMoveTypes] = useState<Record<string, string>>({});
  const [showCoverage, setShowCoverage] = useState(true);
  const { t } = useLanguage();
  const { user, token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [teamName, setTeamName] = useState("");
  const [editingTeamId, setEditingTeamId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedTeams, setSavedTeams] = useState<TeamResponse[]>([]);
  const [showLoadMenu, setShowLoadMenu] = useState(false);
  const [teamFormat, setTeamFormat] = useState("singles");

  // Load team from ?load=id query param
  useEffect(() => {
    const loadId = searchParams.get("load");
    if (!loadId || !token) return;
    const id = parseInt(loadId);
    if (isNaN(id)) return;
    teamsApi(token).get(id).then(async (saved) => {
      setTeamName(saved.name);
      setEditingTeamId(saved.id);
      setTeamFormat(saved.format || "singles");
      try {
        const members: any[] = JSON.parse(saved.membersJson);
        const loaded: TeamMember[] = [];
        for (const m of members) {
          const data = await fetchPokemon(m.id);
          loaded.push({
            id: m.id,
            name: m.name,
            types: m.types,
            nature: m.nature || "Hardy",
            ability: m.ability || "",
            item: m.item || "None",
            evs: m.evs || defaultEvs(),
            moves: m.moves || ["", "", "", ""],
            pokemon: data,
            level: m.level || 50,
            megaId: m.megaId || null,
            megaName: m.megaName || null,
          });
        }
        setTeam(loaded);
      } catch { /* ignore parse errors */ }
      setSearchParams({}, { replace: true });
    }).catch(() => {
      toast.error("Failed to load team");
      setSearchParams({}, { replace: true });
    });
  }, []);

  // Fetch saved teams list for load menu
  useEffect(() => {
    if (token) {
      teamsApi(token).list().then(setSavedTeams).catch(() => {});
    }
  }, [token]);

  const handleSaveTeam = async () => {
    if (!token) {
      toast.error("Log in to save teams");
      return;
    }
    if (team.length === 0) {
      toast.error("Add Pokémon to your team first");
      return;
    }
    const name = teamName.trim() || "My Team";
    const membersJson = JSON.stringify(team.map((m) => ({
      id: m.id,
      name: m.name,
      types: m.types,
      nature: m.nature,
      ability: m.ability,
      item: m.item,
      evs: m.evs,
      moves: m.moves,
      level: m.level,
      megaId: m.megaId,
      megaName: m.megaName,
    })));
    setSaving(true);
    try {
      if (editingTeamId) {
        await teamsApi(token).update(editingTeamId, name, membersJson, teamFormat);
        toast.success((t.team as any).teamUpdated);
      } else {
        const created = await teamsApi(token).create(name, membersJson, teamFormat);
        setEditingTeamId(created.id);
        toast.success((t.team as any).teamSaved);
      }
      teamsApi(token).list().then(setSavedTeams).catch(() => {});
    } catch {
      toast.error("Failed to save team");
    } finally {
      setSaving(false);
    }
  };

  const handleLoadTeam = async (saved: TeamResponse) => {
    setShowLoadMenu(false);
    setTeamName(saved.name);
    setEditingTeamId(saved.id > 0 ? saved.id : null); // Don't track ID if it's a sample team
    setTeamFormat(saved.format || "singles");
    try {
      const members: any[] = JSON.parse(saved.membersJson);
      const loaded: TeamMember[] = [];
      for (const m of members) {
        const data = await fetchPokemon(m.id);
        loaded.push({
          id: m.id,
          name: m.name,
          types: m.types,
          nature: m.nature || "Hardy",
          ability: m.ability || "",
          item: m.item || "None",
          evs: m.evs || defaultEvs(),
          moves: m.moves || ["", "", "", ""],
          pokemon: data,
          level: m.level || 50,
          megaId: m.megaId || null,
          megaName: m.megaName || null,
        });
      }
      setTeam(loaded);
    } catch {
      toast.error("Failed to load team");
    }
  };

  const handleNewTeam = () => {
    setTeam([]);
    setTeamName("");
    setEditingTeamId(null);
    setTeamFormat("singles");
    setShowLoadMenu(false);
  };

  // Fetch move types for summary cards
  useEffect(() => {
    const moveNames = new Set(team.flatMap((m) => m.moves.filter(Boolean)));
    const missing = [...moveNames].filter((name) => !moveTypes[name]);
    if (missing.length === 0) return;
    let cancelled = false;
    Promise.all(
      missing.map((name) =>
        fetchMoveDetail(name).then((d) => [name, d.type.name] as [string, string]).catch(() => null)
      )
    ).then((results) => {
      if (cancelled) return;
      const update: Record<string, string> = {};
      results.forEach((r) => { if (r) update[r[0]] = r[1]; });
      setMoveTypes((prev) => ({ ...prev, ...update }));
    });
    return () => { cancelled = true; };
  }, [team]);

  const addToTeam = async (id: number) => {
    if (team.length >= 6) return;
    // Champions mega selected directly → load base pokemon + set mega
    const champsMega = CHAMPIONS_MEGAS.find((cm) => cm.id === id);
    const baseId = champsMega ? champsMega.baseSpeciesId : id;
    if (team.some((m) => m.id === baseId)) return;
    const data = await fetchPokemon(baseId);
    const megaFakeData = champsMega ? buildFakePokemon(champsMega) : null;
    setTeam((prev) => [...prev, {
      id: data.id,
      name: data.name,
      types: champsMega ? champsMega.types as string[] : data.types.map((tp) => tp.type.name as PokemonTypeName),
      nature: "Hardy",
      ability: champsMega ? champsMega.ability : (data.abilities.find((a) => !a.is_hidden)?.ability.name || data.abilities[0]?.ability.name || ""),
      item: "None",
      evs: defaultEvs(),
      moves: ["", "", "", ""],
      pokemon: data,
      level: 50,
      megaId: champsMega ? champsMega.id : null,
      megaName: champsMega ? champsMega.name : null,
    }]);
    setAddingSlot(false);
  };

  const updateMember = (index: number, member: TeamMember) => {
    setTeam((prev) => prev.map((m, i) => i === index ? member : m));
  };

  const removeMember = (index: number) => {
    setTeam((prev) => prev.filter((_, i) => i !== index));
  };

  // Type coverage from team STAB types
  const coverage = new Set<string>();
  const weaknesses = new Map<string, number>();
  team.forEach((member) => {
    member.types.forEach((type) => {
      Object.entries(TYPE_EFFECTIVENESS[type] || {}).forEach(([defType, mult]) => {
        if (mult === 2) coverage.add(defType);
      });
    });
    // Defensive weaknesses
    POKEMON_TYPES.forEach((atkType) => {
      let mult = 1;
      member.types.forEach((defType) => {
        mult *= (TYPE_EFFECTIVENESS[atkType]?.[defType] ?? 1);
      });
      if (mult >= 2) weaknesses.set(atkType, (weaknesses.get(atkType) || 0) + 1);
    });
  });

  const uncovered = team.length > 0
    ? POKEMON_TYPES.filter((t) => !coverage.has(t))
    : [];

  return (
    <div
      className="min-h-screen bg-background selection:bg-cyan-500/30"
      style={{ '--primary': '190 90% 50%', '--primary-foreground': '220 20% 10%' } as React.CSSProperties}
    >
      <section className="relative flex items-start justify-center overflow-hidden bg-background">
        <div className="relative z-10 w-full max-w-[90rem] mx-auto px-4 py-12 md:py-16">

          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="font-display text-3xl md:text-5xl font-black tracking-tight leading-[1.1] mb-3 text-foreground">
              {t.team.title}
            </h1>
            <p className="text-base md:text-lg max-w-2xl mx-auto leading-relaxed text-muted-foreground">
              {t.team.desc}
            </p>

            {/* Save / Load controls */}
            {user && (
              <div className="flex items-center justify-center gap-3 mt-6 flex-wrap">
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder={(t.team as any).teamNamePlaceholder || "Team name…"}
                  className="px-4 py-2 rounded-xl bg-card border border-border text-sm font-medium text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan-500/50 w-48"
                />
                <select
                  value={teamFormat}
                  onChange={(e) => setTeamFormat(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-card border border-border text-sm font-medium text-foreground outline-none focus:border-cyan-500/50 cursor-pointer"
                >
                  <option value="singles">{(t.team as any)?.formats?.singles || "Singles (6v6)"}</option>
                  <option value="vgc">{(t.team as any)?.formats?.vgc || "VGC (Doubles)"}</option>
                  <option value="smogonOu">{(t.team as any)?.formats?.smogonOu || "Smogon OU"}</option>
                  <option value="smogonUu">{(t.team as any)?.formats?.smogonUu || "Smogon UU"}</option>
                  <option value="ubers">{(t.team as any)?.formats?.ubers || "Ubers"}</option>
                  <option value="other">{(t.team as any)?.formats?.other || "Other"}</option>
                </select>
                <button
                  onClick={handleSaveTeam}
                  disabled={saving || team.length === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold shadow-md disabled:opacity-40 disabled:cursor-not-allowed hover:from-blue-600 hover:to-purple-600 transition-all"
                >
                  <Save className="w-4 h-4" />
                  {editingTeamId ? (t.team as any).update : (t.team as any).save}
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowLoadMenu((v) => !v)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border text-sm font-medium text-foreground hover:border-cyan-500/30 transition-all"
                  >
                    <FolderOpen className="w-4 h-4" />
                    {(t.team as any).load}
                  </button>
                  {showLoadMenu && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-xl z-50 py-2 max-h-80 overflow-y-auto">
                      <div className="px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        {(t.team as any).sampleTeams || "Sample Teams"}
                      </div>
                      {SAMPLE_TEAMS.map((st) => (
                        <button
                          key={st.id}
                          onClick={() => handleLoadTeam(st)}
                          className="w-full text-left px-4 py-2 hover:bg-muted text-sm transition-colors text-primary font-medium flex items-center justify-between"
                        >
                          <span className="truncate flex-1">{st.name}</span>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded ml-2 shrink-0 border border-border/50">
                            {(t.team as any)?.formats?.[st.format] || st.format}
                          </span>
                        </button>
                      ))}
                      
                      <div className="h-px bg-border my-2" />
                      
                      <div className="px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        {(t.team as any).load}
                      </div>
                      <button
                        onClick={handleNewTeam}
                        className="w-full text-left px-4 py-2.5 text-sm font-medium text-cyan-500 hover:bg-muted/50 border-b border-border"
                      >
                        {(t.team as any).newTeam}
                      </button>
                      {savedTeams.length === 0 ? (
                        <p className="px-4 py-3 text-xs text-muted-foreground">{(t.team as any).noSavedTeams}</p>
                      ) : (
                        savedTeams.map((st) => (
                          <button
                            key={st.id}
                            onClick={() => handleLoadTeam(st)}
                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors ${editingTeamId === st.id ? "font-bold text-cyan-500" : "text-foreground"}`}
                          >
                            {st.name}
                            <span className="text-xs text-muted-foreground ml-2">
                              {new Date(st.updatedAt).toLocaleDateString()}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Team column */}
            <div className="flex-1 min-w-0 relative z-20">
              <div className="space-y-0">
                {team.map((member, i) => (
                  <TeamMemberEditor
                    key={member.id}
                    member={member}
                    onUpdate={(m) => updateMember(i, m)}
                    onRemove={() => removeMember(i)}
                  />
                ))}
              </div>

              {team.length < 6 && (
                <div className="bg-card/50 backdrop-blur-md rounded-3xl border border-dashed border-border/50 hover:border-cyan-500/30 transition-all duration-300">
                  {addingSlot ? (
                    <div className="p-5">
                      <PokemonSelector
                        value={null}
                        onChange={(id) => addToTeam(id)}
                        label={`${t.team.addPokemonSlot} ${team.length + 1})`}
                      />
                      <button
                        onClick={() => setAddingSlot(false)}
                        className="mt-3 px-4 py-1.5 bg-muted/50 border border-border/50 rounded-xl font-display text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {t.team.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setAddingSlot(true)}
                      className="w-full py-8 flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-full border-2 border-dashed border-muted-foreground/30 group-hover:border-cyan-500/50 flex items-center justify-center transition-colors">
                        <Plus size={20} />
                      </div>
                      <span className="font-display text-xs">{t.team.addPokemon}</span>
                    </button>
                  )}
                </div>
              )}

              {team.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <p className="font-display text-sm">{t.team.addToStart}</p>
                </div>
              )}
            </div>

            {/* Sidebar - Team Summary */}
            {team.length > 0 && (
              <div className="lg:w-[42rem] flex-shrink-0">
                <div className="sticky top-24 space-y-4">
                  <div className="bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] p-5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {team.map((member) => (
                        <SummaryCard key={member.id} member={member} moveTypes={moveTypes} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Coverage section - toggleable */}
          {team.length > 0 && (
            <div className="mt-8 relative z-0">
              <button
                onClick={() => setShowCoverage((v) => !v)}
                className="font-display text-sm font-bold text-foreground flex items-center gap-2 mb-4 hover:text-cyan-500 transition-colors"
              >
                {t.team.coverageTitle}
                <span className="font-display text-[10px] text-muted-foreground font-normal ml-1">
                  ({showCoverage ? t.team.hide : t.team.show})
                </span>
              </button>

              {showCoverage && (
                <div className="bg-card/80 backdrop-blur-md rounded-3xl border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] p-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Super effective coverage */}
                    <div>
                      <p className="font-display text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                        {t.team.superEffective} ({coverage.size}/{POKEMON_TYPES.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {POKEMON_TYPES.map((type) => (
                          <div key={type} className={`transition-opacity ${coverage.has(type) ? "opacity-100" : "opacity-20"}`}>
                            <TypeBadge type={type} size="sm" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Uncovered types */}
                    <div>
                      <p className="font-display text-[10px] uppercase tracking-widest text-red-400 mb-2">
                        {t.team.uncovered} ({uncovered.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {uncovered.length > 0
                          ? uncovered.map((type) => <TypeBadge key={type} type={type} size="sm" />)
                          : <span className="font-display text-[10px] text-green-500">{t.team.fullCoverage}</span>
                        }
                      </div>
                    </div>

                    {/* Team weaknesses */}
                    <div>
                      <p className="font-display text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                        {t.team.teamWeaknesses}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {weaknesses.size > 0
                          ? [...weaknesses.entries()]
                              .sort(([, a], [, b]) => b - a)
                              .map(([type, count]) => (
                                <div key={type} className="flex items-center gap-1">
                                  <TypeBadge type={type} size="sm" />
                                  <span className={`font-display text-[10px] font-bold ${count >= 3 ? "text-red-500" : "text-muted-foreground"}`}>
                                    ×{count}
                                  </span>
                                </div>
                              ))
                          : <span className="font-display text-[10px] text-muted-foreground">—</span>
                        }
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
