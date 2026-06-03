import { formatPokemonId, getSpriteUrl, getOfficialArtwork, PokemonTypeName, fetchPokemonSpecies, getFormattedPokemonName, fetchPokemonForm, fetchPokemon } from "@/lib/pokeapi";
import { CHAMPIONS_MEGAS } from "@/data/championsMegas";
import { TypeBadge } from "./TypeBadge";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/lib/i18n";
import { useState, memo } from "react";

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface PokemonCardProps {
  id: number;
  name: string;
  types: PokemonTypeName[];
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: number) => void;
  onHover: (id: number | null) => void;
  anyHovered: boolean;
}

export const PokemonCard = memo(function PokemonCard({ id, name, types, isSelected, isHovered, onSelect, onHover, anyHovered }: PokemonCardProps) {
  const { lang, t } = useLanguage();
  const [spriteError, setSpriteError] = useState(false);
  const { data: speciesAndForm } = useQuery({
    queryKey: ['speciesAndForm', id, name],
    queryFn: async () => {
      let speciesNames = undefined;
      let formNames = undefined;
      try {
        if (id >= 90000) {
          // Custom Champions mega — fetch base species names from PokeAPI
          const cm = CHAMPIONS_MEGAS.find((e) => e.id === id);
          if (cm) {
            const species = await fetchPokemonSpecies(cm.baseSpeciesId);
            speciesNames = species.names;
          }
        } else if (id < 10000) {
          const species = await fetchPokemonSpecies(id);
          speciesNames = species.names;
        } else {
          const form = await fetchPokemonForm(name);
          formNames = form.form_names;
          const pokemonData = await fetchPokemon(name);
          if (pokemonData && pokemonData.species && pokemonData.species.name) {
            const species = await fetchPokemonSpecies(pokemonData.species.name);
            speciesNames = species.names;
          }
        }
      } catch (e) {
        console.error(e);
      }
      return { speciesNames, formNames };
    },
    staleTime: 1000 * 60 * 60 * 24, // cache for 24 hours
  });
  const displayName = getFormattedPokemonName(id, name, speciesAndForm?.speciesNames, speciesAndForm?.formNames, lang, t);

  const primaryType = types[0];

  const typeColorMap: Record<string, string> = {
    normal: "border-type-normal", fire: "border-type-fire", water: "border-type-water",
    electric: "border-type-electric", grass: "border-type-grass", ice: "border-type-ice",
    fighting: "border-type-fighting", poison: "border-type-poison", ground: "border-type-ground",
    flying: "border-type-flying", psychic: "border-type-psychic", bug: "border-type-bug",
    rock: "border-type-rock", ghost: "border-type-ghost", dragon: "border-type-dragon",
    dark: "border-type-dark", steel: "border-type-steel", fairy: "border-type-fairy",
  };

  const borderClass = (isHovered || isSelected) ? (typeColorMap[primaryType] || "border-foreground") : "border-border";
  const opacityClass = "opacity-100";

  // Champions megas only have official artwork (no pixel sprites)
  const isChampionsMega = id >= 90000;
  const imgSrc = isChampionsMega ? getOfficialArtwork(id) : getSpriteUrl(id);
  const imgClass = isChampionsMega
    ? "w-20 h-20 object-contain mt-2 transition-transform group-hover:scale-110"
    : "w-20 h-20 object-contain pixelated mt-2 transition-transform group-hover:scale-110";

  // Hide the card if its sprite fails to load (e.g. some Mega forms have no sprite)
  if (spriteError) return null;

  return (
    <button
      onClick={() => onSelect(id)}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      className={`relative border ${borderClass} ${opacityClass} bg-card flex flex-col items-center justify-between gap-1 transition-opacity duration-100 cursor-pointer group square-pokemon-card rounded-md`}
      style={{ width: 176, height: 176, minWidth: 176, minHeight: 176, maxWidth: 176, maxHeight: 176, padding: 8, overflow: "hidden" }}
    >
      {id < 10000 && (
        <span className="absolute top-1 right-1 font-display text-[10px] text-muted-foreground font-bold">
          {formatPokemonId(id)}
        </span>
      )}
      <img
        src={imgSrc}
        alt={displayName}
        className={imgClass}
        loading="lazy"
        onError={() => setSpriteError(true)}
      />
      <span className="font-display text-[12px] font-bold text-foreground uppercase tracking-wide truncate w-full text-center px-1">
        {displayName}
      </span>
      <div className="flex flex-wrap justify-center w-full px-1 gap-1">
        {types.map((t) => (
          <TypeBadge key={t} type={t} size="sm" />
        ))}
      </div>
    </button>
  );
});
