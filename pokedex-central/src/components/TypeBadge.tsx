import { capitalize, getLocalizedTypeName, PokemonTypeName } from "@/lib/pokeapi";
import { useLanguage } from "@/lib/i18n";

const typeColorClasses: Record<string, string> = {
  normal: "bg-type-normal",
  fire: "bg-type-fire",
  water: "bg-type-water",
  electric: "bg-type-electric",
  grass: "bg-type-grass",
  ice: "bg-type-ice",
  fighting: "bg-type-fighting",
  poison: "bg-type-poison",
  ground: "bg-type-ground",
  flying: "bg-type-flying",
  psychic: "bg-type-psychic",
  bug: "bg-type-bug",
  rock: "bg-type-rock",
  ghost: "bg-type-ghost",
  dragon: "bg-type-dragon",
  dark: "bg-type-dark",
  steel: "bg-type-steel",
  fairy: "bg-type-fairy",
};

interface TypeBadgeProps {
  type: PokemonTypeName | string;
  size?: "sm" | "md";
  onClick?: () => void;
  active?: boolean;
}

export function TypeBadge({ type, size = "sm", onClick, active = true }: TypeBadgeProps) {
  const { t } = useLanguage();
  const safeType = (typeof type === "string" && typeColorClasses[type]) ? type : "normal";
  const colorClass = typeColorClasses[safeType] || "bg-muted";
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs";
  const localizedName = getLocalizedTypeName(safeType as PokemonTypeName, t);

  return (
    <span
      onClick={onClick}
      className={`${colorClass} ${sizeClass} font-display font-medium uppercase tracking-wider inline-block
        ${onClick ? "cursor-pointer hover:brightness-110" : ""}
        ${active ? "opacity-100" : "opacity-30"}
        text-background rounded-sm transition-all`}
    >
      {localizedName}
    </span>
  );
}
