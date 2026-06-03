import { useQuery, useQueries } from "@tanstack/react-query";
import {
  fetchPokemon,
  fetchPokemonSpecies,
  fetchEvolutionChain,
  fetchPokemonForm,
  fetchPokemonEncounters,
  fetchMoveDetail,
  fetchAbilityDetail,
  fetchChainVarieties,
  formatPokemonId,
  formatStatName,
  capitalize,
  getSpriteUrl,
  getHomeSprite,
  getAnimatedSpriteUrl,
  getAnimatedHomeSprite,
  EvolutionLink,
  PokemonTypeName,
  TYPE_EFFECTIVENESS,
  POKEMON_TYPES,
  NATURES,
  getLocalizedNatureName,
  getLocalizedName,
  getLocalizedFlavorText,
  getFormattedPokemonName,
  AbilityDetail,
  MoveDetail
} from "@/lib/pokeapi";
import { TypeBadge } from "./TypeBadge";
import { Info, MapPin, X, History, ChevronRight, Zap, Play, Box, Sparkles, TrendingUp, TrendingDown, Swords, Search } from "lucide-react";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useLanguage, Lang } from "@/lib/i18n";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import physicalImg from "@/assets/move-class/physical.png";
import specialImg from "@/assets/move-class/special.png";
import statusImg from "@/assets/move-class/status.png";
import { CHAMPIONS_MEGAS, buildFakePokemon } from "@/data/championsMegas";
import { FORM_DESCRIPTIONS } from "@/data/formDescriptions";

const MOVE_CLASS_IMG: Record<string, string> = {
  physical: physicalImg,
  special: specialImg,
  status: statusImg,
};

const getFallbackDescription = (name: string, baseName: string, lang: Lang) => {
  if (name.includes("-mega")) {
    const texts = {
      es: `La energía de la megaevolución ha inundado el cuerpo de ${baseName}, desatando su verdadero poder oculto.`,
      en: `Mega Evolution energy has flooded ${baseName}'s body, unleashing its true hidden power.`,
      fr: `L'énergie de la Méga-Évolution a inondé le corps de ${baseName}, libérant son véritable pouvoir caché.`,
      ja: `メガシンカのエネルギーが${baseName}の体を満たし、真の隠された力を解き放った。`
    };
    return texts[lang];
  }
  if (name.includes("-primal")) {
    const texts = {
      es: `Mediante la regresión primigenia, ${baseName} ha recuperado su abrumador poder ancestral.`,
      en: `Through Primal Reversion, ${baseName} has recovered its overwhelming ancestral power.`,
      fr: `Grâce à la Primo-Résurgence, ${baseName} a recouvré sa puissance ancestrale écrasante.`,
      ja: `ゲンシカイキにより、${baseName}は圧倒的な本来の力を取り戻した。`
    };
    return texts[lang];
  }
  if (name.includes("-gmax")) {
    const texts = {
      es: `La energía Gigamax ha hecho que ${baseName} alcance un tamaño colosal, alterando su apariencia por completo.`,
      en: `Gigantamax energy has caused ${baseName} to grow to a colossal size, completely altering its appearance.`,
      fr: `L'énergie Gigamax a fait atteindre à ${baseName} une taille colossale, modifiant complètement son apparence.`,
      ja: `キョダイマックスのエネルギーにより、${baseName}は巨大化し、その姿を完全に変えた。`
    };
    return texts[lang];
  }
  if (name.includes("-alola")) {
    const texts = {
      es: `Esta forma de ${baseName} se ha adaptado a los microclimas tropicales de la región de Alola, desarrollando nuevas habilidades para sobrevivir.`,
      en: `This form of ${baseName} has adapted to the tropical microclimates of the Alola region, developing new abilities to survive.`,
      fr: `Cette forme de ${baseName} s'est adaptée aux microclimats tropicaux de la région d'Alola, développant de nouvelles capacités pour survivre.`,
      ja: `アローラ地方の熱帯の環境に適応した${baseName}の姿。生き残るために新しい能力を発達させた。`
    };
    return texts[lang];
  }
  if (name.includes("-galar")) {
    const texts = {
      es: `Adaptado al duro entorno de la región de Galar, este ${baseName} ha despertado un instinto de combate único en su especie.`,
      en: `Adapted to the harsh environment of the Galar region, this ${baseName} has awakened a combat instinct unique to its species.`,
      fr: `Adapté au rude environnement de la région de Galar, ce ${baseName} a éveillé un instinct de combat unique à son espèce.`,
      ja: `ガラル地方の過酷な環境に適応した${baseName}。種として独自の闘争本能が覚醒している。`
    };
    return texts[lang];
  }
  if (name.includes("-hisui")) {
    const texts = {
      es: `Descrita en los antiguos textos de la región de Hisui, esta forma de ${baseName} sobrevivía en un mundo salvaje donde humanos y Pokémon aún no convivían.`,
      en: `Described in the ancient texts of the Hisui region, this form of ${baseName} survived in a wild world where humans and Pokémon did not yet coexist.`,
      fr: `Décrite dans les textes anciens de la région de Hisui, cette forme de ${baseName} survivait dans un monde sauvage où les humains et les Pokémon ne coexistaient pas encore.`,
      ja: `ヒスイ地方の古文書に記される${baseName}の姿。人間とポケモンがまだ共存していなかった野生の世界を生き抜いていた。`
    };
    return texts[lang];
  }
  if (name.includes("-paldea")) {
    const texts = {
      es: `La variada geografía de la región de Paldea ha propiciado que ${baseName} evolucione en esta forma especial para dominar ecosistemas locales.`,
      en: `The varied geography of the Paldea region has led ${baseName} to evolve into this special form to dominate local ecosystems.`,
      fr: `La géographie variée de la région de Paldea a conduit ${baseName} à évoluer sous cette forme spéciale pour dominer les écosystèmes locaux.`,
      ja: `パルデア地方の多様な地形により、${baseName}はこの特別な姿へと進化し、地域の生態系に適応した。`
    };
    return texts[lang];
  }
  const generic = {
    es: `Esta es una forma alternativa de ${baseName}.`,
    en: `This is an alternative form of ${baseName}.`,
    fr: `Il s'agit d'une forme alternative de ${baseName}.`,
    ja: `これは${baseName}の別の姿である。`
  };
  return generic[lang];
};

interface PokemonDetailProps {
  pokemonId: number;
  onClose: () => void;
  onSelectPokemon?: (id: number) => void;
}

const STAT_MAX = 255;

function StatBar({ name, value }: { name: string; value: number }) {
  const { t } = useLanguage();
  const pct = (value / STAT_MAX) * 100;

  // Color based on value
  let color = "bg-muted-foreground";
  if (value >= 150) color = "bg-type-dragon";
  else if (value >= 100) color = "bg-type-grass";
  else if (value >= 70) color = "bg-type-electric";
  else if (value >= 50) color = "bg-type-fire";
  else color = "bg-type-fighting";

  return (
    <div className="flex items-center gap-3 font-display text-[11px] group">
      <span className="w-16 text-muted-foreground text-right uppercase tracking-tighter">{formatStatName(name)}</span>
      <span className="w-8 text-foreground font-bold text-right">{value}</span>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-1000 ease-out rounded-full`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function EffectivenessGrid({ types, abilities = [] }: { types: PokemonTypeName[], abilities?: string[] }) {
  const { t } = useLanguage();

  const defensiveMultipliers = useMemo(() => {
    const results: Record<string, number> = {};
    const ABILITY_MODIFIERS: Record<string, Record<string, number>> = {
      "levitate": { "ground": 0 },
      "water-absorb": { "water": 0 },
      "dry-skin": { "water": 0 },
      "storm-drain": { "water": 0 },
      "volt-absorb": { "electric": 0 },
      "lightning-rod": { "electric": 0 },
      "motor-drive": { "electric": 0 },
      "flash-fire": { "fire": 0 },
      "well-baked-body": { "fire": 0 },
      "sap-sipper": { "grass": 0 },
      "earth-eater": { "ground": 0 },
      "thick-fat": { "fire": 0.5, "ice": 0.5 },
      "purifying-salt": { "ghost": 0.5 },
      "heatproof": { "fire": 0.5 },
      "water-bubble": { "fire": 0.5 },
      "fluffy": { "fire": 2 },
    };

    POKEMON_TYPES.forEach(type => results[type] = 1);
    types.forEach(pokingType => {
      POKEMON_TYPES.forEach(atkType => {
        const mult = TYPE_EFFECTIVENESS[atkType]?.[pokingType] ?? 1;
        results[atkType] *= mult;
      });
    });

    // Apply ability modifiers
    POKEMON_TYPES.forEach(atkType => {
      abilities.forEach(ability => {
        if (ABILITY_MODIFIERS[ability]?.[atkType] !== undefined) {
          results[atkType] *= ABILITY_MODIFIERS[ability][atkType];
        }
      });
      // Wonder Guard: immune to any direct attack that's not super effective (mult < 2)
      if (abilities.includes("wonder-guard") && results[atkType] < 2) {
        results[atkType] = 0;
      }
    });

    return results;
  }, [types, abilities]);

  const offensiveStrengths = useMemo(() => {
    const strongAgainst = new Set<string>();
    const weakAgainst = new Set<string>();
    const immuneAgainst = new Set<string>();

    types.forEach(type => {
      const matchup = TYPE_EFFECTIVENESS[type] || {};
      Object.entries(matchup).forEach(([defType, mult]) => {
        if (mult === 2) strongAgainst.add(defType);
        if (mult === 0.5) weakAgainst.add(defType);
        if (mult === 0) immuneAgainst.add(defType);
      });
    });

    return { strong: Array.from(strongAgainst), weak: Array.from(weakAgainst), immune: Array.from(immuneAgainst) };
  }, [types]);

  const groupedDefensive = useMemo(() => {
    const groups: Record<number, string[]> = { 4: [], 2: [], 1: [], 0.5: [], 0.25: [], 0: [] };
    Object.entries(defensiveMultipliers).forEach(([type, mult]) => {
      if (groups[mult]) groups[mult].push(type);
    });
    return groups;
  }, [defensiveMultipliers]);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="font-display text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <Swords size={12} /> {t.pokedex.effectiveness} (DEF)
        </h3>
        <div className="grid gap-3 p-3 bg-muted/20 rounded-xl border border-border/50">
          {[4, 2, 1, 0.5, 0.25, 0].map(mult => {
            const multTypes = groupedDefensive[mult];
            if (multTypes.length === 0) return null;
            let label = ""; let color = "";
            if (mult === 4) { label = t.pokedex.doubleSuperEff; color = "text-red-500"; }
            else if (mult === 2) { label = t.pokedex.superEff; color = "text-orange-500"; }
            else if (mult === 1) { label = t.pokedex.neutral; color = "text-muted-foreground opacity-50"; }
            else if (mult === 0.5) { label = t.pokedex.notVeryEff; color = "text-blue-500"; }
            else if (mult === 0.25) { label = t.pokedex.barelyEff; color = "text-cyan-600"; }
            else if (mult === 0) { label = t.pokedex.noEffect; color = "text-muted-foreground"; }
            return (
              <div key={mult} className="space-y-1">
                <div className={`font-display text-[9px] uppercase font-bold ${color}`}>{label}</div>
                <div className="flex flex-wrap gap-1">
                  {multTypes.map(type => <TypeBadge key={type} type={type as PokemonTypeName} size="sm" />)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <Zap size={12} /> {t.pokedex.effectiveness} (ATK)
        </h3>
        <div className="grid gap-3 p-3 bg-muted/20 rounded-xl border border-border/50">
          {offensiveStrengths.strong.length > 0 && (
            <div className="space-y-1">
              <div className="font-display text-[9px] uppercase font-bold text-green-500">{t.pokedex.offensiveStrong}</div>
              <div className="flex flex-wrap gap-1">
                {offensiveStrengths.strong.map(type => <TypeBadge key={type} type={type as PokemonTypeName} size="sm" />)}
              </div>
            </div>
          )}
          {offensiveStrengths.weak.length > 0 && (
            <div className="space-y-1">
              <div className="font-display text-[9px] uppercase font-bold text-muted-foreground">{t.pokedex.offensiveWeak}</div>
              <div className="flex flex-wrap gap-1">
                {offensiveStrengths.weak.map(type => <TypeBadge key={type} type={type as PokemonTypeName} size="sm" />)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LocalizedEvoItem({ name, lang, separator }: { name: string; lang: Lang; separator: string }) {
  const { data: item } = useQuery({
    queryKey: ["item", name],
    queryFn: () => fetch(`https://pokeapi.co/api/v2/item/${name}`).then(r => r.json()),
    staleTime: Infinity,
  });
  const localizedName = getLocalizedName(item?.names, name, lang);
  return <span>{separator}{localizedName}</span>;
}

function EvolutionSection({ chain, onSelect }: { chain: EvolutionLink; onSelect?: (id: number) => void }) {
  const { t, lang } = useLanguage();

  // Fetch all varieties in the chain to find Megas
  const { data: allVarieties = [] } = useQuery({
    queryKey: ["chain-varieties", chain.species.name],
    queryFn: () => fetchChainVarieties(chain),
  });

  const renderLink = (link: EvolutionLink, isRoot = false) => {
    const id = parseInt(link.species.url.split("/").filter(Boolean).pop()!);
    const evolvesTo = link.evolves_to;

    // Filter to ONLY Megas and Primals (exclude costumes, starters, totems)
    const speciesVarieties = allVarieties.filter(v => {
      if (v.is_default || !v.pokemon.name.includes(link.species.name)) return false;
      const n = v.pokemon.name;
      const allowedForms = ["-mega", "-primal", "-gmax"];
      return allowedForms.some(f => n.includes(f));
    });

    const methodText = (details: any) => {
      if (!details) return "";
      const parts: string[] = [];
      if (details.trigger.name === "level-up") {
        if (details.min_level) parts.push(`${t.pokedex.evoMethods.level} ${details.min_level}`);
        if (details.min_happiness) parts.push(t.pokedex.evoMethods.friendship);
        if (details.known_move) parts.push(`${t.pokedex.evoMethods.move}: ${capitalize(details.known_move.name)}`);
        if (details.location) parts.push(t.pokedex.evoMethods.location);
        if (details.time_of_day) {
          const timeT = t.pokedex.evoMethods.timeOfDay?.[details.time_of_day as keyof typeof t.pokedex.evoMethods.timeOfDay];
          parts.push(timeT || capitalize(details.time_of_day));
        }
        if (details.held_item) {
          parts.push(`__ITEM_HELD__${details.held_item.name}`);
        }
        if (details.item) parts.push(capitalize(details.item.name));
        if (parts.length === 0) parts.push(t.pokedex.evoMethods.other);
      } else if (details.trigger.name === "use-item") {
        const rawItem = details.item?.name || "";
        parts.push(`__ITEM__${rawItem}`);
      } else if (details.trigger.name === "trade") {
        parts.push(t.pokedex.evoMethods.trade);
        if (details.held_item) {
          parts.push(`__ITEM_HELD__${details.held_item.name}`);
        }
      } else {
        parts.push(t.pokedex.evoMethods.other);
      }
      return parts.join(" + ");
    };

    return (
      <div key={link.species.name} className="flex flex-col items-center">
        <div className="flex items-center gap-2">
          {!isRoot && (
            <div className="flex flex-col items-center gap-1 mx-2">
              <ChevronRight className="text-muted-foreground" size={16} />
              <span className="text-[9px] text-muted-foreground font-display uppercase font-bold bg-muted px-1 rounded">
                {methodText(link.evolution_details[0]).split("+").map((part, i) => {
                  const trimmed = part.trim();
                  if (trimmed.startsWith("__ITEM_HELD__")) {
                    const itemName = trimmed.replace("__ITEM_HELD__", "");
                    return <LocalizedEvoItem key={i} name={itemName} lang={lang} separator={i > 0 ? " + " : `${t.pokedex.evoMethods.held}: `} />;
                  }
                  if (trimmed.startsWith("__ITEM__")) {
                    const itemName = trimmed.replace("__ITEM__", "");
                    return <LocalizedEvoItem key={i} name={itemName} lang={lang} separator={i > 0 ? " + " : ""} />;
                  }
                  return <span key={i}>{i > 0 ? " + " : ""}{trimmed}</span>;
                })}
              </span>
            </div>
          )}
          <button
            onClick={() => onSelect?.(id)}
            className="flex flex-col items-center p-2 rounded-lg bg-muted/40 border border-border/50 hover:bg-muted/60 transition-colors group"
          >
            <img
              src={getSpriteUrl(id)}
              alt={link.species.name}
              className="w-16 h-16 object-contain pixelated"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = '1';
                  img.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
                }
              }}
            />
            <span className="font-display text-[10px] font-bold uppercase mt-1 group-hover:text-primary transition-colors text-center leading-tight w-full truncate">
              {capitalize(link.species.name)}
            </span>
          </button>

          {/* Special case: Megas/Forms for this stage */}
          {speciesVarieties.length > 0 && (
            <div className="flex flex-col gap-2 ml-4 pl-4 border-l border-border/50">
              {speciesVarieties.map(v => {
                const parts = v.pokemon.name.split("-");
                const formSlug = parts[parts.length - 1]; // e.g. "mega", "primal", "gmax"
                // Extract translated name from i18n formNames if available, fallback to the slug
                const formTitle = t.pokedex.formNames?.[formSlug as keyof typeof t.pokedex.formNames] || formSlug;
                const vId = parseInt(v.pokemon.url.split("/").filter(Boolean).pop()!);
                // Only show Mega Stone icon for Megas and Primals
                const isMegaOrPrimal = formSlug === "mega" || formSlug === "primal";
                const stoneImg = formSlug === "primal" ? (v.pokemon.name.includes("groudon") ? "red-orb" : "blue-orb") : "key-stone";

                return (
                  <div key={v.pokemon.name} className="flex items-center gap-2">
                    <History className="text-primary/40" size={12} />
                    <button
                      onClick={() => onSelect?.(vId)}
                      className="flex items-center gap-2 p-1.5 rounded bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors text-[9px] font-display font-bold uppercase"
                    >
                      <img src={getSpriteUrl(vId)} className="w-6 h-6 object-contain pixelated" />
                      <span className="flex items-center gap-1.5">
                        {isMegaOrPrimal && <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${stoneImg}.png`} className="w-4 h-4 object-contain pixelated" alt="Mega Stone" />}
                        {formTitle}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {evolvesTo.length > 0 && (
          <div className="flex flex-col gap-4 mt-4">
            {evolvesTo.map(child => renderLink(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <h3 className="font-display text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
        <History size={12} /> {t.pokedex.evolution}
      </h3>
      <div className="flex flex-col items-center py-4 bg-muted/20 rounded-xl border border-dashed border-border overflow-x-auto no-scrollbar">
        <div className="min-w-max px-4">
          {renderLink(chain, true)}
        </div>
      </div>
    </div>
  );
}

function AbilitySection({ name, isHidden, onSelect }: { name: string; isHidden: boolean; onSelect?: (id: string, type: 'ability') => void }) {
  const { lang, t } = useLanguage();
  const { data: ability } = useQuery({
    queryKey: ["ability", name],
    queryFn: () => fetchAbilityDetail(name),
  });

  const localizedName = getLocalizedName(ability?.names, name, lang);

  return (
    <button
      onClick={() => onSelect?.(name, 'ability')}
      className="group flex items-center justify-between p-3 bg-muted/20 rounded-xl border border-border/50 hover:bg-muted/40 transition-all text-left w-full"
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold font-display uppercase group-hover:text-primary transition-colors">
            {localizedName}
          </span>
          {isHidden && (
            <Badge variant="outline" className="text-[8px] h-4 px-1 uppercase tracking-tighter opacity-70">
              {t.pokedex.hidden}
            </Badge>
          )}
        </div>
      </div>
      <ChevronRight size={14} className="text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

function MoveRow({ moveName, level, onSelect }: { moveName: string; level: number; onSelect?: (id: string, type: 'move') => void }) {
  const { lang } = useLanguage();
  const { data: move } = useQuery({
    queryKey: ["move", moveName],
    queryFn: () => fetchMoveDetail(moveName),
  });

  const localizedName = getLocalizedName(move?.names, moveName, lang);
  const classImg = move ? MOVE_CLASS_IMG[move.damage_class.name] : undefined;

  return (
    <button
      onClick={() => onSelect?.(moveName, 'move')}
      className="grid grid-cols-[35px_1fr_28px_45px_30px_30px_30px] gap-2 px-2 py-2 border-b border-border/50 items-center hover:bg-muted/30 transition-colors rounded group text-[10px] text-left w-full"
    >
      <span className="font-display text-muted-foreground">{level > 0 ? level : "—"}</span>
      <div className="flex flex-col">
        <span className="font-display font-bold group-hover:text-primary transition-colors">{localizedName}</span>
      </div>
      <div className="flex justify-center">
        {classImg && (
          <img
            src={classImg}
            alt={move?.damage_class.name}
            title={move?.damage_class.name}
            className="h-[18px] w-auto object-contain rounded-sm"
          />
        )}
      </div>
      <div className="flex justify-center">
        {move && <TypeBadge type={move.type.name as PokemonTypeName} size="sm" />}
      </div>
      <span className="text-center font-display font-medium">{move?.power ?? "—"}</span>
      <span className="text-center font-display font-medium">{move?.accuracy ?? "—"}</span>
      <span className="text-center font-display font-medium">{move?.pp ?? "—"}</span>
    </button>
  );
}

function MoveList({ moves, onSelect }: { moves: any[]; onSelect: (id: string, type: 'move') => void }) {
  const { t, lang } = useLanguage();
  const [filter, setFilter] = useState<string>("level-up");
  const [moveSearch, setMoveSearch] = useState("");

  // Determine the latest version group this Pokémon has move data for
  const latestVersionGroup = useMemo(() => {
    // Ordered from newest to oldest — only need the ones PokeAPI actually has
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
    for (const m of moves) {
      for (const v of m.version_group_details) {
        if (v.version_group?.name) available.add(v.version_group.name);
      }
    }

    return VERSION_PRIORITY.find((vg) => available.has(vg)) ?? null;
  }, [moves]);

  const filteredMoves = useMemo(() => {
    // Helper: get version_group_details for the latest version group (or all if none found)
    const getRelevantDetails = (vgDetails: any[]) => {
      if (latestVersionGroup) {
        const inLatest = vgDetails.filter((v: any) => v.version_group?.name === latestVersionGroup);
        if (inLatest.length > 0) return inLatest;
      }
      return vgDetails;
    };

    if (filter === "all") {
      const seen = new Set<string>();
      return moves
        .filter(m => {
          // Only include moves available in the latest version group
          const relevant = getRelevantDetails(m.version_group_details);
          if (relevant.length === 0) return false;
          if (seen.has(m.move.name)) return false;
          seen.add(m.move.name);
          return true;
        })
        .map(m => {
          const relevant = getRelevantDetails(m.version_group_details);
          const levelDetail = relevant.find((v: any) => v.move_learn_method.name === "level-up");
          return {
            name: m.move.name,
            level: levelDetail?.level_learned_at || 0,
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    return moves
      .filter(m => {
        const relevant = getRelevantDetails(m.version_group_details);
        return relevant.some((v: any) => v.move_learn_method.name === filter);
      })
      .map(m => {
        const relevant = getRelevantDetails(m.version_group_details);
        const detail = relevant.find((v: any) => v.move_learn_method.name === filter);
        return {
          name: m.move.name,
          level: detail?.level_learned_at || 0,
        };
      })
      .sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        return a.name.localeCompare(b.name);
      });
  }, [moves, filter, latestVersionGroup]);

  // Pre-fetch move details for localized name search
  const moveDetailQueries = useQueries({
    queries: filteredMoves.map((m) => ({
      queryKey: ["move", m.name],
      queryFn: () => fetchMoveDetail(m.name),
      staleTime: Infinity,
      enabled: !!moveSearch,
    })),
  });

  const displayedMoves = useMemo(() => {
    if (!moveSearch) return filteredMoves;
    const q = moveSearch.toLowerCase().replace(/\s+/g, "-");
    return filteredMoves.filter((m, i) => {
      // Match English name (hyphenated or spaced)
      if (m.name.includes(q) || m.name.replace(/-/g, " ").includes(moveSearch.toLowerCase())) return true;
      // Match localized name
      const detail = moveDetailQueries[i]?.data;
      if (detail?.names) {
        const locName = getLocalizedName(detail.names, m.name, lang);
        if (locName.toLowerCase().includes(moveSearch.toLowerCase())) return true;
      }
      return false;
    });
  }, [filteredMoves, moveSearch, moveDetailQueries, lang]);

  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar">
        {[
          { id: "all", label: t.pokedex.moveMethods.all },
          { id: "level-up", label: t.pokedex.moveMethods.level },
          { id: "machine", label: t.pokedex.moveMethods.tm },
          { id: "egg", label: t.pokedex.moveMethods.egg },
          { id: "tutor", label: t.pokedex.moveMethods.tutor },
        ].map(m => (
          <button
            key={m.id}
            onClick={() => setFilter(m.id)}
            className={`flex-shrink-0 px-3 py-1 rounded-full text-[10px] font-display uppercase tracking-wider transition-all
              ${filter === m.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Move search */}
      <div className="relative">
        <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={moveSearch}
          onChange={(e) => setMoveSearch(e.target.value)}
          placeholder={t.pokedex.searchPlaceholder}
          className="w-full bg-muted border border-border px-2 pl-7 pr-7 py-1.5 rounded-md font-display text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
        />
        {moveSearch && (
          <button
            onClick={() => setMoveSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
          >
            <X size={12} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-1">
        <div className="grid grid-cols-[35px_1fr_28px_45px_30px_30px_30px] gap-2 px-2 py-1 bg-muted/50 rounded font-display text-[8px] text-muted-foreground uppercase text-center">
          <span className="text-left">{filter === "level-up" ? "LVL" : filter === "all" ? "#" : "MT"}</span>
          <span className="text-left">{t.pokedex.moves}</span>
          <TooltipProvider><Tooltip><TooltipTrigger>CAT</TooltipTrigger><TooltipContent>Category</TooltipContent></Tooltip></TooltipProvider>
          <span>TIPO</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>PWR</TooltipTrigger>
              <TooltipContent>Power</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>ACC</TooltipTrigger>
              <TooltipContent>Accuracy</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <span>PP</span>
        </div>
        <div className="max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
          {displayedMoves.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground italic">No moves found</div>
          ) : (
            displayedMoves.map(m => (
              <MoveRow key={m.name} moveName={m.name} level={m.level} onSelect={onSelect} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function LocationList({ id }: { id: number }) {
  const { t } = useLanguage();
  const { data: encounters = [] } = useQuery({
    queryKey: ["encounters", id],
    queryFn: () => fetchPokemonEncounters(id),
    enabled: id < 90000,
  });

  if (encounters.length === 0) {
    return (
      <div className="py-8 flex flex-col items-center justify-center text-muted-foreground gap-2">
        <Info size={24} className="opacity-20" />
        <p className="text-xs italic">{t.pokedex.noLocations}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-display text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
        <MapPin size={12} /> {t.pokedex.locations}
      </h3>
      <div className="grid gap-2 overflow-y-auto max-h-[400px] pr-1 no-scrollbar">
        {encounters.map((e, index) => (
          <div key={index} className="p-3 bg-muted/30 rounded-lg border border-border/50">
            <div className="font-display text-xs font-bold text-foreground mb-1">
              {capitalize(e.location_area.name.replace(/-/g, " "))}
            </div>
            <div className="flex flex-wrap gap-1">
              {e.version_details.map(v => (
                <Badge key={v.version.name} variant="secondary" className="text-[9px] uppercase px-1.5 py-0 h-4">
                  {v.version.name}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LocalizedAbilityButton({
  name,
  isHidden,
  isActive,
  onClick,
}: {
  name: string;
  isHidden: boolean;
  isActive: boolean;
  onClick: () => void;
}) {
  const { lang } = useLanguage();
  const { data: ability } = useQuery({
    queryKey: ["ability", name],
    queryFn: () => fetchAbilityDetail(name),
  });
  const localizedName = getLocalizedName(ability?.names, name, lang);
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center justify-between gap-2 flex-shrink-0 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-display uppercase tracking-wider transition-all border border-border group
        ${isActive
          ? "bg-transparent text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500 drop-shadow-sm font-black border-blue-500/50 shadow-inner shadow-blue-500/20"
          : "bg-muted text-muted-foreground hover:bg-transparent hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 hover:border-pink-500/50 italic font-bold"
        }`}
    >
      <span>{localizedName}{isHidden ? " (H)" : ""}</span>
      <Info size={12} className={isActive ? "text-purple-500" : "text-muted-foreground/60 group-hover:text-pink-500 uppercase font-black"} />
    </button>
  );
}

/** Walk evolution chain and return the species names of all pre-evolutions of `targetSpecies`. */
function getPreEvolutions(chain: EvolutionLink, targetSpecies: string): string[] {
  const path: string[] = [];
  const find = (link: EvolutionLink): boolean => {
    if (link.species.name === targetSpecies) return true;
    for (const child of link.evolves_to) {
      if (find(child)) { path.push(link.species.name); return true; }
    }
    return false;
  };
  find(chain);
  return path; // ancestors in bottom-up order
}

export function PokemonDetail({ pokemonId, onClose, onSelectPokemon }: PokemonDetailProps) {
  const { t, lang } = useLanguage();
  const [isShiny, setIsShiny] = useState(false);
  const [is3D, setIs3D] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [selectedInfo, setSelectedInfo] = useState<{ id: string; type: 'move' | 'ability' } | null>(null);

  const { data: pokemon } = useQuery({
    queryKey: ["pokemon", pokemonId],
    queryFn: async () => {
      const cm = CHAMPIONS_MEGAS.find((e) => e.id === pokemonId);
      if (cm) {
        const base = await fetchPokemon(cm.baseSpeciesId);
        const fake = buildFakePokemon(cm) as any;
        fake.moves = base.moves;
        return fake;
      }
      return fetchPokemon(pokemonId);
    },
  });

  useEffect(() => {
    if (pokemon) { // Ensure pokemon data is available before accessing pokemon.id
      setSelectedInfo(null);
    }
  }, [pokemon?.id]); // Use optional chaining for pokemon.id

  const champsMegaEntry = CHAMPIONS_MEGAS.find((e) => e.id === pokemonId);
  const speciesKey = champsMegaEntry
    ? champsMegaEntry.baseSpeciesId
    : pokemon?.species?.url
      ? pokemon.species.url.split("/").filter(Boolean).pop()!
      : pokemonId;

  const { data: species } = useQuery({
    queryKey: ["species", speciesKey],
    queryFn: () => fetchPokemonSpecies(speciesKey as string | number),
    enabled: !!speciesKey,
  });

  const { data: evolution } = useQuery({
    queryKey: ["evolution", species?.evolution_chain?.url],
    queryFn: () => fetchEvolutionChain(species!.evolution_chain.url),
    enabled: !!species?.evolution_chain?.url,
  });

  const { data: form } = useQuery({
    queryKey: ["form", pokemon?.name],
    queryFn: () => fetchPokemonForm(pokemon!.name),
    enabled: !!pokemon && pokemon.id >= 10000 && pokemon.id < 90000,
  });

  // Detect if current pokemon is a non-default variety (mega, primal, regional, etc.)
  // so we can also fetch the base form's moves
  const baseVarietyName = useMemo(() => {
    if (!species || !pokemon || champsMegaEntry) return null;
    const defaultVar = species.varieties?.find(v => v.is_default);
    if (!defaultVar) return null;
    return pokemon.name !== defaultVar.pokemon.name ? defaultVar.pokemon.name : null;
  }, [species, pokemon, champsMegaEntry]);

  // Fetch base form moves when current pokemon is a variant (mega, etc.)
  const { data: baseFormMoves } = useQuery({
    queryKey: ["baseFormMoves", baseVarietyName],
    queryFn: async () => {
      const p = await fetchPokemon(baseVarietyName!);
      return p.moves;
    },
    enabled: !!baseVarietyName,
    staleTime: Infinity,
  });

  // Pre-evolution moves: fetch moves from pre-evolutions so egg/tutor moves are shown
  const preEvoSpecies = useMemo(() => {
    if (!evolution || !species) return [];
    return getPreEvolutions(evolution.chain, species.name);
  }, [evolution, species]);

  const { data: preEvoMoves } = useQuery({
    queryKey: ["preEvoMoves", preEvoSpecies],
    queryFn: async () => {
      const allMoves: any[] = [];
      for (const name of preEvoSpecies) {
        try {
          const p = await fetchPokemon(name);
          allMoves.push(...p.moves);
        } catch { /* ignore */ }
      }
      return allMoves;
    },
    enabled: preEvoSpecies.length > 0,
    staleTime: Infinity,
  });

  // Merge own moves + base form moves (for megas/variants) + pre-evolution moves
  const mergedMoves = useMemo(() => {
    if (!pokemon) return [];
    const seen = new Set<string>();
    const result: any[] = [];
    // Own moves first
    for (const m of pokemon.moves) {
      if (!seen.has(m.move.name)) { seen.add(m.move.name); result.push(m); }
    }
    // Base form moves (for megas/variants from PokeAPI)
    if (baseFormMoves) {
      for (const m of baseFormMoves) {
        if (!seen.has(m.move.name)) { seen.add(m.move.name); result.push(m); }
      }
    }
    // Pre-evolution moves
    if (preEvoMoves) {
      for (const m of preEvoMoves) {
        if (!seen.has(m.move.name)) { seen.add(m.move.name); result.push(m); }
      }
    }
    return result;
  }, [pokemon, baseFormMoves, preEvoMoves]);

  if (!pokemon) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest animate-pulse">
            Syncing Pokedex...
          </span>
        </div>
      </div>
    );
  }

  const genus = species?.genera.find((g) => g.language.name === lang)?.genus ||
    species?.genera.find((g) => g.language.name === "en")?.genus;

  const pokemonName = getFormattedPokemonName(pokemon.id, pokemon.name, species?.names, form?.form_names, lang, t);
  const totalStats = pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0);
  // We need the clean base name for the fallback description
  const rawBaseName = getLocalizedName(species?.names, pokemon.name, lang);
  const cleanBaseName = rawBaseName.includes("-") ? capitalize(rawBaseName.split("-")[0]) : rawBaseName;

  const customDesc = FORM_DESCRIPTIONS[pokemon.name]?.[lang] || (species?.name ? FORM_DESCRIPTIONS[species.name]?.[lang] : undefined);
  let description = customDesc || getLocalizedFlavorText(species?.flavor_text_entries, lang);

  // PokeAPI shares the base species flavor text with its forms. To give Megas/Primals unique text, 
  // we force the fallback text if customDesc isn't provided and it's an alt form (id >= 10000).
  if (pokemon.id >= 10000 && !customDesc) {
    description = getFallbackDescription(pokemon.name, cleanBaseName, lang);
  } else if (!description) {
    description = "???";
  }

  return (
    <div className="h-full flex flex-col bg-card duration-300">

      {/* Dynamic Background Header */}
      <div className="relative h-64 flex-shrink-0 flex items-center justify-center overflow-hidden border-b border-border/50 bg-gradient-to-b from-card/30 to-card">
        <div
          className="absolute inset-0 opacity-20 blur-3xl scale-150 rotate-12 transition-colors duration-500"
          style={{ backgroundColor: `var(--type-${pokemon.types[0].type.name})` }}
        />

        {/* Shiny Toggle */}
        <button
          onClick={() => setIsShiny(!isShiny)}
          className={`absolute top-4 left-4 z-10 p-2 rounded-full border transition-all duration-300
            ${isShiny ? "bg-yellow-400/20 border-yellow-500/50 text-yellow-600 shadow-lg shadow-yellow-500/20" : "bg-card border-border text-muted-foreground"}`}
          title="Shiny"
        >
          <Sparkles size={16} className={isShiny ? "animate-pulse" : ""} />
        </button>

        {/* 3D Sprite Toggle */}
        <button
          onClick={() => setIs3D(!is3D)}
          className={`absolute top-4 left-[3.25rem] z-10 p-2 rounded-full border transition-all duration-300
            ${is3D ? "bg-blue-500/20 border-blue-500/50 text-blue-500 shadow-lg shadow-blue-500/20" : "bg-card border-border text-muted-foreground"}`}
          title="3D"
        >
          <Box size={16} />
        </button>

        {/* Animated Toggle */}
        <button
          onClick={() => setIsAnimated(!isAnimated)}
          className={`absolute top-4 left-[5.5rem] z-10 p-2 rounded-full border transition-all duration-300
            ${isAnimated ? "bg-green-500/20 border-green-500/50 text-green-500 shadow-lg shadow-green-500/20" : "bg-card border-border text-muted-foreground"}`}
          title="Animated"
        >
          <Play size={16} />
        </button>


        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 rounded-full bg-card/80 hover:bg-card border border-border text-muted-foreground hover:text-foreground transition-all">
          <X size={16} />
        </button>

        <img
          src={isAnimated
            ? (is3D ? getAnimatedHomeSprite(pokemon.id, isShiny) : getAnimatedSpriteUrl(pokemon.id, isShiny))
            : (is3D ? getHomeSprite(pokemon.id, isShiny) : getSpriteUrl(pokemon.id, isShiny))
          }
          onError={(e) => {
            if (isAnimated) {
              const currentSrc = e.currentTarget.src;
              const staticSrc = is3D ? getHomeSprite(pokemon.id, isShiny) : getSpriteUrl(pokemon.id, isShiny);
              if (currentSrc !== staticSrc) {
                e.currentTarget.src = staticSrc;
              }
            }
          }}
          alt={pokemon.name}
          className={`object-contain drop-shadow-2xl transition-transform duration-500
            ${is3D && isAnimated ? "max-w-[22rem] max-h-[22rem] w-auto h-auto scale-[1.75] hover:scale-[1.85]" : (is3D || pokemon.id >= 90000 ? "max-w-[15rem] max-h-[15rem] w-auto h-auto hover:scale-125" : "w-48 h-48 pixelated hover:scale-125")}
            ${isShiny ? "brightness-110 contrast-110" : ""}`}
        />

        <div className="absolute bottom-2 right-4 font-display text-4xl font-bold opacity-5 select-none italic tracking-tighter">
          {pokemon.id < 10000 ? formatPokemonId(pokemon.id) : ""}
        </div>
      </div>

      {/* Main Info */}
      <div className="px-5 pt-4 pb-2">
        <div className="flex items-center justify-between gap-2 mt-2">
          <h2 className="font-display text-3xl font-black uppercase tracking-tight text-foreground leading-none">
            {pokemonName}
          </h2>
          {pokemon.id < 10000 && (
            <span className="font-display text-[11px] font-bold text-muted-foreground px-2 py-0.5 bg-muted rounded">
              {formatPokemonId(pokemon.id)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 mt-2">
          {genus && <p className="text-[10px] text-muted-foreground font-display font-medium bg-muted/50 px-2 py-0.5 rounded italic">{genus}</p>}
          <div className="flex gap-1 ml-auto">
            {pokemon.types.map((t) => (
              <TypeBadge key={t.type.name} type={t.type.name as PokemonTypeName} size="sm" />
            ))}
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 px-5">
        <div className="space-y-6 pb-8 mt-2">

          {description && (
            <div className="relative mb-4">
              <div className="absolute -left-2 top-0 bottom-0 w-1 bg-primary/20 rounded-full" />
              <p className="text-sm text-muted-foreground font-body leading-relaxed italic pr-2">
                "{description}"
              </p>
            </div>
          )}

          {selectedInfo && (
            <div className="mb-4 bg-muted/10 border border-primary/20 rounded-xl p-3 shadow-inner relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform" />
              <InfoPanel id={selectedInfo.id} type={selectedInfo.type} lang={lang} />
              <button
                onClick={() => setSelectedInfo(null)}
                className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-foreground opacity-50 hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full h-8 bg-muted/50 p-1 mb-4 grid grid-cols-4">
              <TabsTrigger value="general" className="text-[9px] uppercase tracking-wider">{t.wiki.tabs.overview}</TabsTrigger>
              <TabsTrigger value="stats" className="text-[9px] uppercase tracking-wider">Stats</TabsTrigger>
              <TabsTrigger value="moves" className="text-[9px] uppercase tracking-wider">{t.pokedex.moves}</TabsTrigger>
              <TabsTrigger value="nature" className="text-[9px] uppercase tracking-wider">{t.pokedex.nature}</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted/20 rounded-xl border border-border/50">
                  <div className="text-[9px] text-muted-foreground uppercase font-display mb-1">{t.pokedex.height}</div>
                  <div className="text-sm font-bold font-display">{(pokemon.height / 10).toFixed(1)}m</div>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/50">
                  <div className="text-[9px] text-muted-foreground uppercase font-display mb-1">{t.pokedex.weight}</div>
                  <div className="text-sm font-bold font-display">{(pokemon.weight / 10).toFixed(1)}kg</div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Zap size={12} /> {t.pokedex.abilities}
                </h3>
                <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar">
                  {pokemon.abilities.map((a: any) => (
                    <LocalizedAbilityButton
                      key={a.ability.name}
                      name={a.ability.name}
                      isHidden={a.is_hidden}
                      isActive={selectedInfo?.id === a.ability.name}
                      onClick={() => setSelectedInfo({ id: a.ability.name, type: 'ability' })}
                    />
                  ))}
                </div>
              </div>

              <EffectivenessGrid
                types={pokemon.types.map(t => t.type.name as PokemonTypeName)}
                abilities={pokemon.abilities.map(a => a.ability.name)}
              />
            </TabsContent>

            <TabsContent value="stats" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="p-5 bg-muted/20 rounded-2xl border border-border">
                <div className="space-y-4">
                  {pokemon.stats.map((s) => (
                    <StatBar key={s.stat.name} name={s.stat.name} value={s.base_stat} />
                  ))}
                  <div className="flex items-center gap-3 font-display text-[11px] pt-4 border-t border-border/60">
                    <span className="w-16 text-muted-foreground text-right uppercase font-bold tracking-widest">{t.pokedex.total}</span>
                    <span className="w-8 text-primary font-black text-right text-sm">{totalStats}</span>
                    <div className="flex-1 h-3 flex items-center">
                      <div className="w-full h-1 bg-primary/20 rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${(totalStats / 780) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {evolution && <EvolutionSection chain={evolution.chain} onSelect={onSelectPokemon} />}
            </TabsContent>

            <TabsContent value="moves" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <MoveList moves={mergedMoves} onSelect={(id, type) => setSelectedInfo({ id, type })} />
            </TabsContent>

            <TabsContent value="nature" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <NatureTab stats={pokemon.stats} />
            </TabsContent>
          </Tabs>

        </div>
      </ScrollArea>
    </div>
  );
}

function NatureTab({ stats }: { stats: { base_stat: number; stat: { name: string } }[] }) {
  const { t, lang } = useLanguage();

  const statMap = useMemo(() => {
    const m: Record<string, number> = {};
    stats.forEach(s => { m[s.stat.name] = s.base_stat; });
    return m;
  }, [stats]);

  const recommendedNature = useMemo(() => {
    const atk = statMap["attack"] ?? 0;
    const spa = statMap["special-attack"] ?? 0;
    const spe = statMap["speed"] ?? 0;
    const def = statMap["defense"] ?? 0;
    const spd = statMap["special-defense"] ?? 0;

    // Which offensive stat is higher?
    const plusStat = spa > atk ? "special-attack" : "attack";
    const otherOffensive = plusStat === "attack" ? "special-attack" : "attack";

    // What to drop? Don't drop speed if it's the highest stat.
    const allStats = { atk, spa, spe, def, spd };
    const maxVal = Math.max(...Object.values(allStats));
    const isSpeedDominant = spe === maxVal;

    let minusStat: string;
    if (isSpeedDominant) {
      // Don't drop speed – drop the non-dominant offensive stat
      minusStat = otherOffensive;
    } else {
      // Drop the opposing offensive stat
      minusStat = otherOffensive;
    }

    return NATURES.find(n => n.plus === plusStat && n.minus === minusStat) || NATURES[0];
  }, [statMap]);

  const statLabel = (t.pokedex as any).statLabels as Record<string, string> || {
    "attack": "ATK",
    "special-attack": "SP.ATK",
    "defense": "DEF",
    "special-defense": "SP.DEF",
    "speed": "SPD",
    "hp": "HP",
  };

  const secondaryNatures = useMemo(() => {
    const atk = statMap["attack"] ?? 0;
    const spa = statMap["special-attack"] ?? 0;
    const primaryPlusStat = spa > atk ? "special-attack" : "attack";

    return NATURES.filter(n =>
      n.plus === primaryPlusStat &&
      n.minus !== null &&
      n.name !== recommendedNature.name
    ).slice(0, 2);
  }, [statMap, recommendedNature]);

  return (
    <div className="space-y-4">
      <h3 className="font-display text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
        <Sparkles size={12} /> {t.pokedex.natureBest}
      </h3>

      {/* Main recommendation */}
      <div className="p-4 bg-primary/5 rounded-xl border border-primary/25 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-black uppercase tracking-tight text-primary">
            {getLocalizedNatureName(recommendedNature.name, lang)}
          </span>
          <Badge variant="outline" className="text-[9px] uppercase tracking-widest font-display">
            {t.pokedex.natureBest}
          </Badge>
        </div>

        <div className="flex gap-2">
          {recommendedNature.plus && (
            <div className="flex items-center gap-1 px-2 py-1 bg-green-500/10 border border-green-500/30 rounded-full">
              <TrendingUp size={10} className="text-green-500" />
              <span className="font-display text-[10px] font-bold text-green-600 uppercase">
                +10% {statLabel[recommendedNature.plus] ?? recommendedNature.plus}
              </span>
            </div>
          )}
          {recommendedNature.minus && (
            <div className="flex items-center gap-1 px-2 py-1 bg-red-500/10 border border-red-500/30 rounded-full">
              <TrendingDown size={10} className="text-red-500" />
              <span className="font-display text-[10px] font-bold text-red-600 uppercase">
                -10% {statLabel[recommendedNature.minus] ?? recommendedNature.minus}
              </span>
            </div>
          )}
          {!recommendedNature.plus && (
            <div className="flex items-center gap-1 px-2 py-1 bg-muted/50 border border-border rounded-full">
              <span className="font-display text-[10px] text-muted-foreground uppercase">{t.pokedex.natureNeutral}</span>
            </div>
          )}
        </div>
      </div>

      {/* Alternative natures */}
      {secondaryNatures.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-display text-[9px] text-muted-foreground uppercase tracking-widest">{t.pokedex.natureAlts}</h4>
          {secondaryNatures.map(nature => (
            <div key={nature.name} className="px-3 py-2 bg-muted/20 rounded-lg border border-border/50 flex items-center justify-between">
              <span className="font-display text-xs font-bold uppercase">{getLocalizedNatureName(nature.name, lang)}</span>
              <div className="flex gap-2">
                {nature.plus && (
                  <span className="font-display text-[9px] text-green-600 font-bold">+{statLabel[nature.plus]}</span>
                )}
                {nature.minus && (
                  <span className="font-display text-[9px] text-red-500 font-bold">-{statLabel[nature.minus]}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All natures table */}
      <div className="space-y-1">
        <h4 className="font-display text-[9px] text-muted-foreground uppercase tracking-widest mb-2">{t.pokedex.natureAll}</h4>
        <div className="max-h-48 overflow-y-auto pr-1 no-scrollbar space-y-1">
          {NATURES.filter(n => n.plus !== null).map(nature => (
            <div key={nature.name} className={`px-2 py-1.5 rounded border text-[9px] flex items-center justify-between font-display
              ${nature.name === recommendedNature.name ? "bg-primary/10 border-primary/30" : "bg-muted/10 border-border/30"}`}>
              <span className="font-bold uppercase">{getLocalizedNatureName(nature.name, lang)}</span>
              <div className="flex gap-2">
                <span className="text-green-600 font-bold">+{statLabel[nature.plus!]}</span>
                <span className="text-red-500 font-bold">-{statLabel[nature.minus!]}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function InfoPanel({ id, type, lang }: { id: string; type: 'move' | 'ability'; lang: Lang }) {
  const { t } = useLanguage();
  const { data: moveDetail } = useQuery({
    queryKey: ['move', id],
    queryFn: () => fetchMoveDetail(id),
    enabled: type === 'move',
  });

  const { data: abilityDetail } = useQuery({
    queryKey: ['ability', id],
    queryFn: () => fetchAbilityDetail(id),
    enabled: type === 'ability',
  });

  const detail = type === 'move' ? moveDetail : abilityDetail;

  if (!detail) return null;

  const name = getLocalizedName(detail.names, id, lang);

  let description = "";
  if (type === 'move' && moveDetail) {
    description = getLocalizedFlavorText(moveDetail.flavor_text_entries, lang) || "No description available.";
  } else if (type === 'ability' && abilityDetail) {
    description = getLocalizedFlavorText(abilityDetail.flavor_text_entries, lang);
    if (!description) {
      const effectEntry = abilityDetail.effect_entries?.find(e => e.language.name === lang) ||
        abilityDetail.effect_entries?.find(e => e.language.name === "en");
      description = effectEntry?.short_effect || effectEntry?.effect || "No description available.";
    }
  }

  return (
    <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
      <div className="flex items-center justify-between pr-6">
        <h4 className="font-display font-black text-lg uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">
          {name}
        </h4>
        <span className="text-[9px] font-display text-muted-foreground bg-muted px-2 py-0.5 rounded-full uppercase font-bold tracking-widest">
          {type === 'move' ? t.pokedex.move : t.pokedex.ability}
        </span>
      </div>
      <p className="text-xs leading-relaxed text-foreground/90 font-medium">
        {description.replace(/\n| \f/g, " ")}
      </p>

      {type === 'move' && moveDetail && (
        <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-border/30">
          <div className="flex flex-col items-center">
            <span className="text-[8px] uppercase text-muted-foreground font-display mb-1 tracking-widest">{t.pokedex.typeLabel}</span>
            <TypeBadge type={moveDetail.type.name as any} size="sm" />
          </div>
          <div className="flex flex-col items-center justify-center bg-background/50 rounded-lg py-1">
            <span className="text-[8px] uppercase text-muted-foreground font-display mb-0.5 tracking-widest">{t.pokedex.power}</span>
            <span className="text-xs font-black font-display">{moveDetail.power || '—'}</span>
          </div>
          <div className="flex flex-col items-center justify-center bg-background/50 rounded-lg py-1">
            <span className="text-[8px] uppercase text-muted-foreground font-display mb-0.5 tracking-widest">{t.pokedex.accuracy}</span>
            <span className="text-xs font-black font-display">{moveDetail.accuracy ? `${moveDetail.accuracy}%` : '—'}</span>
          </div>
          <div className="flex flex-col items-center justify-center bg-background/50 rounded-lg py-1">
            <span className="text-[8px] uppercase text-muted-foreground font-display mb-0.5 tracking-widest">{t.pokedex.pp}</span>
            <span className="text-xs font-black font-display">{moveDetail.pp || '—'}</span>
          </div>
        </div>
      )}
      {type === 'move' && moveDetail?.effect_chance !== null && (
        <p className="text-[9px] text-primary/70 font-bold italic mt-2">
          {t.pokedex.effectChance} {moveDetail.effect_chance}%
        </p>
      )}
    </div>
  );
}
