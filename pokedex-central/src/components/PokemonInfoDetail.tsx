import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { capitalize, fetchAbilityDetail, fetchMoveDetail, getLocalizedName, getPokeApiLanguageCodes, PokemonTypeName } from "@/lib/pokeapi";
import { TypeBadge } from "../components/TypeBadge";
import physicalIcon from "../assets/move-class/physical.png";
import specialIcon from "../assets/move-class/special.png";
import statusIcon from "../assets/move-class/status.png";
import { useLanguage } from "@/lib/i18n";

interface PokemonInfoDetailProps {
  item: {
    type: "ability" | "move";
    name: string;
    url: string;
  };
  onBack: () => void;
}

function formatEffectText(text?: string, lang?: string) {
  if (!text) {
    if (lang === "es") return "No hay descripción disponible en tu idioma.";
    if (lang === "fr") return "Aucune description disponible dans votre langue.";
    return "No description available in your language.";
  }
  return text.replace(/\$effect_chance/g, "effect chance").replace(/[\n\f]/g, " ").trim();
}

export function PokemonInfoDetail({ item, onBack }: PokemonInfoDetailProps) {
  const { lang } = useLanguage();
  const moveQuery = useQuery({
    queryKey: ["moveDetail", item.url],
    queryFn: () => fetchMoveDetail(item.url),
    enabled: item.type === "move" && !!item.url,
    retry: false,
  });

  const abilityQuery = useQuery({
    queryKey: ["abilityDetail", item.url],
    queryFn: () => fetchAbilityDetail(item.url),
    enabled: item.type === "ability" && !!item.url,
    retry: false,
  });

  const isLoading = moveQuery.isLoading || abilityQuery.isLoading;
  const isError = moveQuery.isError || abilityQuery.isError;
  const move = item.type === "move" ? moveQuery.data : null;
  const ability = item.type === "ability" ? abilityQuery.data : null;
  const langCodes = getPokeApiLanguageCodes(lang);

  // Logging para depuración de idiomas disponibles
  if (process.env.NODE_ENV !== "production") {
    if (move?.effect_entries) {
      // eslint-disable-next-line no-console
      console.log("Move effect_entries languages:", move.effect_entries.map(e => e.language.name));
    }
    if (ability?.effect_entries) {
      // eslint-disable-next-line no-console
      console.log("Ability effect_entries languages:", ability.effect_entries.map(e => e.language.name));
    }
    if (ability?.flavor_text_entries) {
      // eslint-disable-next-line no-console
      console.log("Ability flavor_text_entries languages:", ability.flavor_text_entries.map(e => e.language.name));
    }
  }

  // Buscar traducción priorizando el idioma actual, luego inglés, luego cualquier idioma
  let moveEffect =
    move?.effect_entries.find((e) => e.language.name === lang)?.short_effect
    || move?.flavor_text_entries?.find((e) => e.language.name === lang)?.flavor_text
    || move?.effect_entries.find((e) => e.language.name === "en")?.short_effect
    || move?.flavor_text_entries?.find((e) => e.language.name === "en")?.flavor_text
    || move?.effect_entries[0]?.short_effect
    || move?.flavor_text_entries?.[0]?.flavor_text
    || null;

  let abilityEffect = ability?.effect_entries.find((e) => e.language.name === lang)?.effect
    || ability?.effect_entries.find((e) => e.language.name === lang)?.short_effect
    || ability?.flavor_text_entries.find((e) => e.language.name === lang)?.flavor_text
    || ability?.effect_entries.find((e) => e.language.name === "en")?.effect
    || ability?.effect_entries.find((e) => e.language.name === "en")?.short_effect
    || ability?.flavor_text_entries.find((e) => e.language.name === "en")?.flavor_text
    || ability?.effect_entries[0]?.effect
    || ability?.effect_entries[0]?.short_effect
    || ability?.flavor_text_entries[0]?.flavor_text
    || null;

  const titleName = item.type === "move"
    ? getLocalizedName(move?.names, item.name, lang)
    : getLocalizedName(ability?.names, item.name, lang);

  // Traducción de etiquetas
  const labelType = {
    en: "TYPE", es: "TIPO", fr: "TYPE", ja: "タイプ"
  }[lang] || "TYPE";
  const labelClass = {
    en: "CLASS", es: "CLASE", fr: "CLASSE", ja: "分類"
  }[lang] || "CLASS";
  const labelPower = {
    en: "POWER", es: "POTENCIA", fr: "PUISSANCE", ja: "威力"
  }[lang] || "POWER";
  const labelAccuracy = {
    en: "ACCURACY", es: "PRECISIÓN", fr: "PRÉCISION", ja: "命中"
  }[lang] || "ACCURACY";
  const labelPP = {
    en: "PP", es: "PP", fr: "PP", ja: "PP"
  }[lang] || "PP";
  const labelPriority = {
    en: "PRIORITY", es: "PRIORIDAD", fr: "PRIORITÉ", ja: "優先度"
  }[lang] || "PRIORITY";
  const labelEffect = {
    en: "Effect", es: "Efecto", fr: "Effet", ja: "効果"
  }[lang] || "Effect";
  const labelGeneration = {
    en: "GENERATION", es: "GENERACIÓN", fr: "GÉNÉRATION", ja: "世代"
  }[lang] || "GENERATION";
  const labelBack = {
    en: "Back", es: "Volver", fr: "Retour", ja: "戻る"
  }[lang] || "Back";

  // Pokéball-inspired: modern card with red header, black band, white body
  return (
    <div className="max-w-lg mx-auto rounded-2xl shadow-2xl border-2 border-black bg-white animate-fade-in overflow-hidden">
      {/* Header rojo */}
      <div className="bg-red-500 px-6 py-4 flex items-center justify-between border-b-4 border-black relative">
        <div>
          <div className="font-display text-xs text-white uppercase tracking-widest mb-1 drop-shadow">
            {item.type === "move"
              ? (lang === "es" ? "Movimiento" : lang === "fr" ? "Attaque" : lang === "ja" ? "わざ" : "Move")
              : (lang === "es" ? "Habilidad" : lang === "fr" ? "Talent" : lang === "ja" ? "とくせい" : "Ability")}
          </div>
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white mb-0 drop-shadow">
            {titleName || capitalize(item.name)}
          </h3>
        </div>
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs font-display uppercase tracking-widest text-white hover:text-black bg-black/30 rounded-full px-3 py-1 border border-white shadow"
          style={{ outline: "none" }}
        >
          <ArrowLeft size={18} />
        </button>
      </div>
      {/* Banda negra */}
      <div className="h-2 bg-black w-full" />
      {/* Cuerpo blanco */}
      <div className="p-6 space-y-4">
        {isLoading && (
          <div className="text-xs font-body text-muted-foreground italic">Cargando detalles...</div>
        )}

        {isError && (
          <div className="flex items-center gap-2 text-xs font-body text-destructive">
            <CircleAlert size={16} />
            No se pudieron cargar los detalles. Puede que la API no tenga información para este movimiento o habilidad.
          </div>
        )}

        {!isLoading && !isError && item.type === "move" && move && (
          <div className="space-y-2 w-full">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-display items-center">
              <div className="text-black">{labelType}</div>
              <div className="flex items-center h-9">
                <TypeBadge type={move.type.name as PokemonTypeName} size="md" />
              </div>
              <div className="text-black">{labelClass}</div>
              <div className="flex items-center h-9">
                {move.damage_class.name === "physical" && (
                  <img src={physicalIcon} alt="Physical" title="Physical" className="inline align-middle" style={{ width: 36, height: "auto", aspectRatio: "1/1", objectFit: "contain" }} />
                )}
                {move.damage_class.name === "special" && (
                  <img src={specialIcon} alt="Special" title="Special" className="inline align-middle" style={{ width: 36, height: "auto", aspectRatio: "1/1", objectFit: "contain" }} />
                )}
                {move.damage_class.name === "status" && (
                  <img src={statusIcon} alt="Status" title="Status" className="inline align-middle" style={{ width: 36, height: "auto", aspectRatio: "1/1", objectFit: "contain" }} />
                )}
              </div>
              <div className="text-black">{labelPower}</div>
              <div className="text-black">{move.power ?? "—"}</div>
              <div className="text-black">{labelAccuracy}</div>
              <div className="text-black">{move.accuracy ?? "—"}</div>
              <div className="text-black">{labelPP}</div>
              <div className="text-black">{move.pp}</div>
              <div className="text-black">{labelPriority}</div>
              <div className={move.priority > 0 ? "font-bold text-green-600" : move.priority < 0 ? "font-bold text-red-600" : "text-black"}>
                {move.priority > 0 ? `+${move.priority}` : String(move.priority)}
              </div>
            </div>
            <div>
              <div className="font-display text-xs text-black uppercase tracking-widest mb-1">{labelEffect}</div>
              <p className="text-sm font-body text-black leading-relaxed bg-gray-100 rounded-md p-2 shadow-inner min-h-[48px]">
                {formatEffectText(moveEffect, lang)}
              </p>
            </div>
          </div>
        )}

        {!isLoading && !isError && item.type === "ability" && ability && (
          <div className="space-y-2 w-full">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-display">
              <div className="text-black">{labelGeneration}</div>
              <div className="text-black">{capitalize(ability.generation.name)}</div>
            </div>
            <div>
              <div className="font-display text-xs text-black uppercase tracking-widest mb-1">{labelEffect}</div>
              <p className="text-sm font-body text-black leading-relaxed bg-gray-100 rounded-md p-2 shadow-inner min-h-[48px]">
                {formatEffectText(abilityEffect, lang)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
