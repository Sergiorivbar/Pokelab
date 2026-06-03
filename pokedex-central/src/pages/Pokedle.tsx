import { useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown, ArrowUp, ArrowDown, Flame, Trophy } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { usePokedle, PokedlePokemon, MatchResult } from "@/hooks/usePokedle";
import Footer from "@/components/Footer";
import gen1NamesData from "@/data/gen1Names.json";

function getLocalizedNameById(id: number, lang: string, fallbackName: string) {
  const names = (gen1NamesData as any)[id.toString()];
  if (!names) return fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1);
  return names[lang] || names["en"] || fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1);
}

const TYPE_COLORS: Record<string, string> = {
  normal: "bg-gray-400",
  fire: "bg-red-500",
  water: "bg-blue-500",
  grass: "bg-green-500",
  electric: "bg-yellow-400",
  ice: "bg-cyan-300",
  fighting: "bg-orange-600",
  poison: "bg-purple-500",
  ground: "bg-amber-600",
  flying: "bg-indigo-300",
  psychic: "bg-pink-500",
  bug: "bg-lime-500",
  rock: "bg-stone-500",
  ghost: "bg-indigo-700",
  dragon: "bg-violet-600",
  steel: "bg-slate-400",
  fairy: "bg-pink-400",
};

const COLOR_MAPPING: Record<string, string> = {
  black: "bg-neutral-800 text-white",
  blue: "bg-blue-500 text-white",
  brown: "bg-amber-800 text-white",
  gray: "bg-gray-500 text-white",
  green: "bg-green-500 text-white",
  orange: "bg-orange-400 text-white",
  pink: "bg-pink-400 text-slate-900",
  purple: "bg-purple-600 text-white",
  red: "bg-red-500 text-white",
  white: "bg-white text-slate-900 border border-slate-300",
  yellow: "bg-yellow-400 text-slate-900",
};

// Animated counter digit
function AnimatedNumber({ value, className = "" }: { value: number; className?: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={value}
        initial={{ y: -16, opacity: 0, scale: 0.8 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 16, opacity: 0, scale: 0.8 }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
        className={`font-display font-black text-2xl leading-none tabular-nums ${className}`}
      >
        {value}
      </motion.span>
    </AnimatePresence>
  );
}

function RevealBox({ delay, content, coloredClass, innerClassName = "", isFirst = false }: { delay: number, content: React.ReactNode, coloredClass: string, innerClassName?: string, isFirst?: boolean }) {
  return (
    <div className="relative w-full h-16" style={{ perspective: 1000 }}>
      {isFirst ? (
        <div className={`absolute inset-0 rounded-xl border-2 flex items-center justify-center overflow-hidden ${coloredClass} ${innerClassName}`}>
          {content}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: delay, ease: "easeOut" }}
          className={`absolute inset-0 rounded-xl border-2 flex items-center justify-center overflow-hidden transition-all ${coloredClass} ${innerClassName}`}
        >
          {content}
        </motion.div>
      )}
    </div>
  );
}

export default function Pokedle() {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const { guesses, status, submitGuess, maxAttempts, availablePokemon, target, streak } = usePokedle();
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredPokemon = useMemo(() => {
    if (!search.trim()) return availablePokemon;
    const s = search.toLowerCase();
    return availablePokemon.filter(p =>
      getLocalizedNameById(p.id, lang, p.name).toLowerCase().includes(s) ||
      p.name.toLowerCase().includes(s)
    );
  }, [search, availablePokemon, lang]);

  const handleSelect = (pokemon: PokedlePokemon) => {
    submitGuess(pokemon);
    setSearch("");
    setDropdownOpen(false);
  };

  // Enter key → select top result
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && filteredPokemon.length > 0) {
      e.preventDefault();
      handleSelect(filteredPokemon[0]);
    }
    if (e.key === "Escape") {
      setDropdownOpen(false);
    }
  };

  const getMatchBoxStyle = (match: MatchResult) => {
    switch (match) {
      case "correct": return "bg-green-500 text-white border-green-600 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]";
      case "partial": return "bg-yellow-400 text-yellow-900 border-yellow-500 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]";
      case "wrong": return "bg-red-500/80 text-white border-red-600/80 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]";
      default: return "bg-card border-border";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pt-24 font-body">
      <div className="flex-1 container max-w-4xl mx-auto px-4 pb-12">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl md:text-5xl font-black tracking-tight mb-2 uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">
            {t.pokedle.title}
          </h1>
          <p className="text-muted-foreground">
            {t.pokedle.subtitle}
          </p>

          {/* ── Streak & Record ── */}
          <div className="mt-5 flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              <AnimatedNumber value={streak.current} className="text-orange-400" />
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                {t.pokedle?.streakLabel ?? "Racha"}
              </span>
            </div>
            <div className="w-px h-4 bg-border/70" />
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <AnimatedNumber value={streak.best} className="text-yellow-500" />
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                {t.pokedle?.bestStreakLabel ?? "Récord"}
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-5 flex flex-wrap gap-4 justify-center text-sm font-medium">
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-green-500" /> {t.pokedle.correct}</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-yellow-400" /> {t.pokedle.wrongPos}</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-red-500/80" /> {t.pokedle.wrong}</span>
          </div>
        </div>

        {/* Input area */}
        {status === 'playing' && (
          <div className="relative max-w-xl mx-auto mb-10 z-20">
            {user?.role === 'ADMIN' && (
              <div className="mb-6 flex justify-center">
                <button
                  onClick={() => submitGuess(target)}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-xl shadow-md transition-colors"
                >
                  Resolver Pokedle (Admin)
                </button>
              </div>
            )}
            <div className="relative group">
              {/* Gradient glow ring on focus */}
              <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-blue-500 to-pink-500 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-[2px]" />
              <div className="relative flex items-center">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 pointer-events-none z-10 group-focus-within:text-blue-400 transition-colors" />
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setDropdownOpen(true);
                  }}
                  onFocus={() => setDropdownOpen(true)}
                  onKeyDown={handleKeyDown}
                  placeholder={`${t.pokedle.searchPlaceholder} ${guesses.length + 1}/${maxAttempts})`}
                  className="w-full pl-12 pr-4 h-14 bg-card/90 backdrop-blur rounded-2xl text-lg font-medium text-foreground placeholder:text-muted-foreground/60 outline-none border border-border focus:border-transparent transition-all duration-300 shadow-sm"
                />
              </div>
            </div>

            <AnimatePresence>
              {dropdownOpen && search.trim() && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute w-full mt-2 py-1 bg-card border border-border/80 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] max-h-[300px] overflow-y-auto z-50 flex flex-col"
                >
                  {filteredPokemon.length > 0 ? (
                    filteredPokemon.map((p, idx) => (
                      <button
                        key={p.id}
                        onClick={() => handleSelect(p)}
                        className={`w-full text-left px-4 py-2 font-medium transition-colors flex items-center justify-between group border-b border-border/40 last:border-b-0 ${idx === 0 ? "bg-gradient-to-r from-blue-500/8 to-pink-500/5 hover:from-blue-500/15 hover:to-pink-500/10" : "hover:bg-muted/70"}`}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/${p.id}.png`}
                            alt={p.name}
                            className="w-10 h-10 object-contain [image-rendering:pixelated]"
                          />
                          <span className="capitalize text-lg">{getLocalizedNameById(p.id, lang, p.name)}</span>
                          {idx === 0 && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400/70 border border-blue-400/30 rounded px-1.5 py-0.5">
                              Enter ↵
                            </span>
                          )}
                        </div>
                        <ChevronDown className="w-4 h-4 opacity-0 group-hover:opacity-50 -rotate-90 transition-all" />
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-muted-foreground text-center">{t.pokedle.noResults}</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Game End States */}
        {status !== 'playing' && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.5, type: "spring", duration: 0.5 }}
            className={`max-w-xl mx-auto mb-10 text-center flex flex-col items-center justify-center`}
          >
            <h2 className={`font-display text-3xl font-bold mb-2 ${status === 'won' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {status === 'won' ? t.pokedle.win : t.pokedle.loss}
            </h2>
            <p className="text-lg mb-4">
              {status === 'won'
                ? `${t.pokedle.winText} ${guesses.length}!`
                : t.pokedle.lossText}
            </p>
            <div className="inline-flex items-center gap-3 mb-4">
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/${target.id}.png`}
                alt={target.name}
                className="w-16 h-16 object-contain [image-rendering:pixelated] -my-2"
              />
              <span className={`font-display font-bold text-3xl capitalize ${status === 'won' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {getLocalizedNameById(target.id, lang, target.name)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground font-medium">{t.pokedle.tomorrow}</p>
          </motion.div>
        )}

        {/* Guesses Grid */}
        <div className="w-full overflow-x-auto pb-4">
          <div className="min-w-[800px] flex flex-col gap-3">
            {/* Headers */}
            <div className="grid grid-cols-[1.5fr_repeat(6,1fr)] gap-2 px-4 text-center font-display font-bold text-sm tracking-widest text-muted-foreground uppercase opacity-70">
              <div>Pokémon</div>
              <div>{t.pokedle.colStage}</div>
              <div>{t.pokedle.colType1}</div>
              <div>{t.pokedle.colType2}</div>
              <div>{t.pokedle.colColor}</div>
              <div>{t.pokedle.colHeight}</div>
              <div>{t.pokedle.colWeight}</div>
            </div>

            {/* Rows */}
            {guesses.map((guess, index) => (
              <div
                key={index}
                className="grid grid-cols-[1.5fr_repeat(6,1fr)] gap-2"
              >
                {/* Name */}
                <RevealBox
                  delay={0.0}
                  isFirst={true}
                  coloredClass="bg-card border-border shadow-sm text-foreground"
                  innerClassName="flex flex-col md:flex-row md:gap-2 px-1 md:px-2 font-bold capitalize"
                  content={
                    <>
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/${guess.pokemon.id}.png`}
                        alt={guess.pokemon.name}
                        className="w-10 h-10 object-contain [image-rendering:pixelated] shrink-0"
                      />
                      <span className="text-[10px] leading-tight md:text-sm truncate w-full flex text-center justify-center">{getLocalizedNameById(guess.pokemon.id, lang, guess.pokemon.name)}</span>
                    </>
                  }
                />

                {/* Stage */}
                <RevealBox
                  delay={0.3}
                  coloredClass={`font-black text-xl transition-all ${getMatchBoxStyle(guess.stage)}`}
                  content={<>{guess.pokemon.stage}</>}
                />

                {/* Type 1 */}
                <RevealBox
                  delay={0.6}
                  coloredClass={`transition-all ${getMatchBoxStyle(guess.type1)}`}
                  content={
                    <div className={`px-3 py-1 rounded-full text-xs font-bold text-white uppercase shadow-sm ${TYPE_COLORS[guess.pokemon.type1] || 'bg-gray-500'}`}>
                      {t.pokedex.typeNames[guess.pokemon.type1 as keyof typeof t.pokedex.typeNames] || guess.pokemon.type1}
                    </div>
                  }
                />

                {/* Type 2 */}
                <RevealBox
                  delay={0.9}
                  coloredClass={`transition-all ${getMatchBoxStyle(guess.type2)}`}
                  content={
                    guess.pokemon.type2 ? (
                      <div className={`px-3 py-1 rounded-full text-xs font-bold text-white uppercase shadow-sm ${TYPE_COLORS[guess.pokemon.type2] || 'bg-gray-500'}`}>
                        {t.pokedex.typeNames[guess.pokemon.type2 as keyof typeof t.pokedex.typeNames] || guess.pokemon.type2}
                      </div>
                    ) : (
                      <span className="opacity-50 font-bold">-</span>
                    )
                  }
                />

                {/* Color */}
                <RevealBox
                  delay={1.2}
                  coloredClass={`transition-all ${getMatchBoxStyle(guess.color)}`}
                  content={
                    <div className={`px-3 py-1 rounded-md text-xs font-bold uppercase shadow-sm ${COLOR_MAPPING[guess.pokemon.color] || 'bg-gray-500'}`}>
                      {t.pokedle.colors[guess.pokemon.color as keyof typeof t.pokedle.colors] || guess.pokemon.color}
                    </div>
                  }
                />

                {/* Altura */}
                <RevealBox
                  delay={1.5}
                  coloredClass={`font-bold transition-all shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)] gap-1 text-sm md:text-base ${guess.height === 'exact' ? 'bg-green-500 text-white border-green-600' : 'bg-red-500/80 text-white border-red-600/80'}`}
                  content={
                    <>{guess.pokemon.height}m {guess.height === 'up' ? <ArrowUp size={16} /> : guess.height === 'down' ? <ArrowDown size={16} /> : null}</>
                  }
                />

                {/* Peso */}
                <RevealBox
                  delay={1.8}
                  coloredClass={`font-bold transition-all shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)] gap-1 text-sm md:text-base ${guess.weight === 'exact' ? 'bg-green-500 text-white border-green-600' : 'bg-red-500/80 text-white border-red-600/80'}`}
                  content={
                    <>{guess.pokemon.weight}kg {guess.weight === 'up' ? <ArrowUp size={16} /> : guess.weight === 'down' ? <ArrowDown size={16} /> : null}</>
                  }
                />
              </div>
            ))}

            {/* Empty slots placeholders */}
            {status === 'playing' && Array.from({ length: maxAttempts - guesses.length }).map((_, idx) => (
              <div key={`empty-${idx}`} className="grid grid-cols-[1.5fr_repeat(6,1fr)] gap-2 opacity-30">
                <div className="h-16 bg-muted rounded-xl flex items-center justify-center">
                  <div className="w-8 h-2 bg-muted-foreground/20 rounded-full" />
                </div>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={`box-${i}`} className="h-16 bg-muted/60 rounded-xl" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
