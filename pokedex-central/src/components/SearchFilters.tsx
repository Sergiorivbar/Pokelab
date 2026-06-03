import { POKEMON_TYPES, POKEMON_GENERATIONS, PokemonTypeName } from "@/lib/pokeapi";
import { TypeBadge } from "./TypeBadge";
import { Search, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { memo } from "react";

interface SearchFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedTypes: PokemonTypeName[];
  onTypeToggle: (type: PokemonTypeName) => void;
  selectedVariants?: string[];
  onVariantToggle?: (variant: string) => void;
  selectedGen: number | null;
  onGenChange: (gen: number | null) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

export const SearchFilters = memo(function SearchFilters({
  search, onSearchChange,
  selectedTypes, onTypeToggle,
  selectedVariants = [], onVariantToggle,
  selectedGen, onGenChange,
  sortBy, onSortChange,
}: SearchFiltersProps) {
  const { t } = useLanguage();

  return (
    <div className="w-52 flex-shrink-0 border-r border-border bg-sidebar p-3 flex flex-col gap-4 overflow-y-auto">
      {/* Search */}
      <div>
        <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
          {t.pokedex.search}
        </label>
        <div className="relative">
          <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.pokedex.searchPlaceholder}
            className="w-full bg-muted border border-border px-2 pl-7 pr-7 py-1.5 font-display text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground hover:bg-black/10 dark:hover:bg-white/10 rounded-sm p-0.5"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Generations filter */}
      <div>
        <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
          {t.pokedex.generation}
        </label>
        <div className="flex flex-col gap-0.5 mb-1">
          <button
            onClick={() => onGenChange(null)}
            className={`text-left font-display text-[11px] px-2 py-1 border transition-colors duration-100 ${selectedGen === null ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
          >
            {t.pokedex.allGenerations}
          </button>
        </div>
        <div className="flex flex-col gap-0.5">
          {POKEMON_GENERATIONS.map((gen, idx) => (
            <button
              key={gen.name}
              onClick={() => onGenChange(selectedGen === idx ? null : idx)}
              className={`text-left font-display text-[11px] px-2 py-1 border transition-colors duration-100 ${selectedGen === idx ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              {t.pokedex?.generations?.[idx] || gen.name} ({gen.range[0]}-{gen.range[1]})
            </button>
          ))}
        </div>
      </div>

      {/* Variants filter */}
      {onVariantToggle && (
        <div>
          <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
            {t.pokedex?.variantFilter || "FILTROS"}
          </label>
          <div className="flex flex-col gap-0.5">
            {[
              { id: "mega", label: t.pokedex?.formNames?.mega || "Mega" },
              { id: "gmax", label: t.pokedex?.formNames?.gmax || "Gigamax" },
              { id: "legendary", label: t.pokedex?.legendary || "Legendarios" },
              { id: "alola", label: t.pokedex?.filterForms?.alola || "Alola" },
              { id: "galar", label: t.pokedex?.filterForms?.galar || "Galar" },
              { id: "hisui", label: t.pokedex?.filterForms?.hisui || "Hisui" },
              { id: "paldea", label: t.pokedex?.filterForms?.paldea || "Paldea" }
            ].map((variant) => (
              <button
                key={variant.id}
                onClick={() => onVariantToggle(variant.id)}
                className={`font-display text-[11px] text-left px-2 py-1 border transition-colors duration-100
                  ${selectedVariants.includes(variant.id) ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                {variant.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Type filter */}
      <div>
        <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
          {t.pokedex.typeFilter}
        </label>
        <div className="flex flex-wrap gap-0.5">
          {POKEMON_TYPES.map((type) => (
            <TypeBadge
              key={type}
              type={type}
              size="sm"
              active={selectedTypes.length === 0 || selectedTypes.includes(type)}
              onClick={() => onTypeToggle(type)}
            />
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
          {t.pokedex.sortFilter}
        </label>
        <div className="flex flex-col gap-0.5">
          {[
            { value: "id", label: t.pokedex.sortByNumber },
            { value: "name", label: t.pokedex.sortByName },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => onSortChange(opt.value)}
              className={`font-display text-[11px] text-left px-2 py-1 border transition-colors duration-100
                ${sortBy === opt.value ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});
