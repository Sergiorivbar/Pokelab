import { useState, useRef, useEffect } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { fetchPokemonList, fetchPokemonSpecies, getOfficialArtwork, getLocalizedName, capitalize } from "@/lib/pokeapi";
import { useLanguage } from "@/lib/i18n";
import { Search, X } from "lucide-react";

interface PokemonSelectorProps {
  value: number | null;
  onChange: (id: number) => void;
  label: string;
}

export function PokemonSelector({ value, onChange, label }: PokemonSelectorProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { t, lang } = useLanguage();

  const { data: pokemonList = [] } = useQuery({
    queryKey: ["pokemonList", "v5"],
    queryFn: () => fetchPokemonList(),
    staleTime: Infinity,
  });

  const filtered = query
    ? pokemonList.filter((p) =>
        p.name.includes(query.toLowerCase()) || String(p.id).includes(query)
      )
    : pokemonList;

  const showDropdown = focused && filtered.length > 0;
  const visibleFiltered = filtered.slice(0, 50);

  const selectedPokemon = value ? pokemonList.find((p) => p.id === value) : null;

  // Fetch species for visible dropdown items (for localized names)
  // Skip IDs >= 10000 (megas/forms) — they don't have species endpoints
  const speciesQueries = useQueries({
    queries: visibleFiltered.map((p) => ({
      queryKey: ["pokemonSpecies", p.id],
      queryFn: () => fetchPokemonSpecies(p.id),
      staleTime: Infinity,
      enabled: showDropdown && p.id < 10000,
    })),
  });

  // Fetch species for selected pokemon
  const { data: selectedSpecies } = useQuery({
    queryKey: ["pokemonSpecies", value],
    queryFn: () => fetchPokemonSpecies(value!),
    enabled: !!value && value < 10000,
    staleTime: Infinity,
  });

  const getVisibleLocalizedName = (index: number, fallback: string) => {
    const species = speciesQueries[index]?.data;
    return species?.names ? getLocalizedName(species.names, capitalize(fallback), lang) : capitalize(fallback);
  };

  const selectedLocalizedName = selectedPokemon
    ? (selectedSpecies?.names ? getLocalizedName(selectedSpecies.names, capitalize(selectedPokemon.name), lang) : capitalize(selectedPokemon.name))
    : null;

  return (
    <div className="relative" ref={containerRef}>
      <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
        {label}
      </label>
      <div className="flex items-center gap-2 border border-border/50 bg-card px-3 py-2 rounded-xl">
        <Search size={14} className="text-muted-foreground flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          placeholder={selectedLocalizedName || t.team.searchPokemon}
          className="flex-1 bg-transparent font-display text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground">
            <X size={14} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 border border-border/50 bg-card/95 backdrop-blur-xl rounded-xl max-h-52 overflow-y-auto shadow-lg">
          {visibleFiltered.map((p, i) => (
            <button
              key={p.id}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { onChange(p.id); setQuery(""); setFocused(false); }}
              className="w-full text-left px-3 py-1.5 font-display text-xs text-foreground hover:bg-cyan-500/10 flex items-center gap-2 transition-colors"
            >
              <img src={getOfficialArtwork(p.id)} className="w-6 h-6 object-contain" alt="" />
              <span className="uppercase">{getVisibleLocalizedName(i, p.name)}</span>
              <span className="text-muted-foreground ml-auto text-[10px]">#{String(p.id).padStart(4, "0")}</span>
            </button>
          ))}
          {filtered.length > 50 && (
            <div className="px-3 py-1.5 text-[10px] text-muted-foreground font-display text-center">
              +{filtered.length - 50} {t.team.more}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
