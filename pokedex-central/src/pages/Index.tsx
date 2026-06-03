import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPokemonList, fetchAllPokemonTypes, PokemonTypeName, POKEMON_GENERATIONS, LEGENDARY_IDS } from "@/lib/pokeapi";
import { CHAMPIONS_MEGAS } from "@/data/championsMegas";
import { PokemonCard } from "@/components/PokemonCard";
import { PokemonDetail } from "@/components/PokemonDetail";
import { SearchFilters } from "@/components/SearchFilters";
import { useParams, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/lib/i18n";

const PAGE_SIZE = 120;

export default function Index() {
  const { pokemonKey } = useParams();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();
  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const [selectedTypes, setSelectedTypes] = useState<PokemonTypeName[]>([]);
  const [selectedVariants, setSelectedVariants] = useState<string[]>([]);
  const [selectedGen, setSelectedGen] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState("id");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [page, setPage] = useState(0);

  const { data: pokemonList = [] } = useQuery({
    queryKey: ["pokemonList", "v5"],
    queryFn: () => fetchPokemonList(),
    staleTime: Infinity,
  });

  const { data: pokemonTypes = new Map(), isLoading: typesLoading } = useQuery({
    queryKey: ["allPokemonTypes"],
    queryFn: fetchAllPokemonTypes,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (!pokemonKey || pokemonList.length === 0) return;

    const raw = pokemonKey.trim().toLowerCase().replace("#", "");
    const maybeId = Number(raw);
    const match = Number.isInteger(maybeId) && maybeId > 0
      ? pokemonList.find((p) => p.id === maybeId)
      : pokemonList.find((p) => p.name.toLowerCase() === raw);

    if (match) setSelectedId(match.id);
  }, [pokemonKey, pokemonList]);

  const filteredPokemon = useMemo(() => {
    let list = pokemonList;

    if (selectedGen !== null) {
      const gen = POKEMON_GENERATIONS[selectedGen];
      list = list.filter((p) => {
        // For custom Champions megas (id >= 90000), check their base species ID
        if (p.id >= 90000) {
          const cm = CHAMPIONS_MEGAS.find((e) => e.id === p.id);
          if (cm) return cm.baseSpeciesId >= gen.range[0] && cm.baseSpeciesId <= gen.range[1];
          return false;
        }
        return p.id >= gen.range[0] && p.id <= gen.range[1];
      });
    }

    if (search) {
      const q = search.toLowerCase().replace("#", "").trim();

      // Build a reverse map: translated form name -> slug(s)
      // This lets the user search "primigenio" and find primal forms, etc.
      const formNamesT = t.pokedex.formNames;
      const formSlugs: [string, string][] = [
        [(formNamesT.mega || "mega").toLowerCase(), "mega"],
        [(formNamesT.primal || "primal").toLowerCase(), "primal"],
        [(formNamesT.gmax || "gigantamax").toLowerCase(), "gmax"],
        [(formNamesT.alola || "alola").toLowerCase(), "alola"],
        [(formNamesT.galar || "galar").toLowerCase(), "galar"],
        [(formNamesT.hisui || "hisui").toLowerCase(), "hisui"],
        [(formNamesT.paldea || "paldea").toLowerCase(), "paldea"],
      ];

      list = list.filter((p) => {
        if (p.name.includes(q)) return true;
        if (String(p.id).includes(q)) return true;
        // Check translated form name against slug in raw name
        for (const [translated, slug] of formSlugs) {
          if (translated.includes(q) || q.includes(translated)) {
            if (p.name.includes(slug)) return true;
          }
        }
        return false;
      });
    }

    if (selectedTypes.length > 0) {
      list = list.filter((p) => {
        const types = pokemonTypes.get(p.id);
        if (!types || types.length === 0) return false;
        // AND logic: the Pokémon must have ALL selected types
        return selectedTypes.every((t) => types.includes(t));
      });
    }

    if (selectedVariants.length > 0) {
      // Build a set of base legendary names to match forms (e.g. "kyurem" matches "kyurem-black")
      const legendaryNames = new Set(
        pokemonList.filter((p) => LEGENDARY_IDS.has(p.id)).map((p) => p.name)
      );

      list = list.filter((p) => {
        // Find if its base name matches a legendary
        const baseName = p.name.split("-")[0];
        const isLegendary = legendaryNames.has(baseName) || legendaryNames.has(p.name);

        const variant = selectedVariants[0];
        
        switch (variant) {
          case "mega": return p.name.includes("-mega");
          case "gmax": return p.name.includes("-gmax") || p.name.includes("-gigantamax");
          case "legendary": return isLegendary;
          case "alola": return p.name.includes("-alola");
          case "galar": return p.name.includes("-galar");
          case "hisui": return p.name.includes("-hisui") || (p.id >= 899 && p.id <= 905);
          case "paldea": return p.name.includes("-paldea");
          default: return false;
        }
      });
    }

    if (sortBy === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [pokemonList, search, selectedTypes, selectedGen, selectedVariants, sortBy, pokemonTypes, t]);

  // Reset page when filters change
  useMemo(() => setPage(0), [search, selectedTypes, selectedGen, selectedVariants, sortBy]);

  const totalPages = Math.ceil(filteredPokemon.length / PAGE_SIZE);
  const pagedPokemon = filteredPokemon.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleTypeToggle = useCallback((type: PokemonTypeName) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }, []);

  const handleVariantToggle = useCallback((variant: string) => {
    setSelectedVariants((prev) => prev.includes(variant) ? [] : [variant]);
  }, []);

  const handleSelect = useCallback((id: number) => setSelectedId(id), []);
  const handleHover = useCallback((id: number | null) => setHoveredId(id), []);

  // Referencia para el div scrollable
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <SearchFilters
        search={search}
        onSearchChange={setSearch}
        selectedTypes={selectedTypes}
        onTypeToggle={handleTypeToggle}
        selectedVariants={selectedVariants}
        onVariantToggle={handleVariantToggle}
        selectedGen={selectedGen}
        onGenChange={setSelectedGen}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      <div
        className="flex-1 overflow-y-auto p-3 flex flex-col"
        ref={scrollRef}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">
            {filteredPokemon.length} {t.pokedex.specimens}{typesLoading && ` · ${t.pokedex.loadingTypes}`}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-1 font-display text-[10px]">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-2 py-0.5 border border-border text-muted-foreground hover:text-foreground disabled:opacity-30"
              >
                {t.pokedex.prev}
              </button>
              <span className="text-muted-foreground px-2">
                {page + 1}/{totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="px-2 py-0.5 border border-border text-muted-foreground hover:text-foreground disabled:opacity-30"
              >
                {t.pokedex.next}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(176px,176px))] justify-center gap-2 bg-border/40">
          {pagedPokemon.map((p) => (
            <PokemonCard
              key={p.id}
              id={p.id}
              name={p.name}
              types={(pokemonTypes.get(p.id) as PokemonTypeName[]) || []}
              isSelected={selectedId === p.id}
              isHovered={hoveredId === p.id}
              onSelect={handleSelect}
              onHover={handleHover}
              anyHovered={hoveredId !== null}
            />
          ))}
        </div>
      </div>

      {selectedId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300 p-4 md:p-8" onClick={() => setSelectedId(null)}>
          <div 
            className="w-full max-w-[600px] h-full max-h-[90vh] bg-card rounded-3xl overflow-hidden shadow-2xl relative border border-border/50 animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <PokemonDetail 
              pokemonId={selectedId} 
              onClose={() => setSelectedId(null)} 
              onSelectPokemon={setSelectedId}
            />
          </div>
        </div>
      )}
    </div>
  );
}
