import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RefreshCw, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { POKEMON_FACTS } from "@/data/pokemonFacts";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

const ITEMS_PER_PAGE = 5;

const CuriositiesSection = () => {
  const { t, lang } = useLanguage();
  const facts = POKEMON_FACTS[lang] || POKEMON_FACTS.en;
  
  const getDailyIndex = useCallback(() => {
    const today = new Date();
    // Using local date to match Pokedle reset time
    const dateString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    let hash = 0;
    for (let i = 0; i < dateString.length; i++) {
      hash = dateString.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % facts.length;
  }, [facts.length]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [thumbPage, setThumbPage] = useState(0);
  
  const totalThumbPages = Math.ceil(facts.length / ITEMS_PER_PAGE);

  useEffect(() => {
    const scheduleReset = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const msUntilMidnight = midnight.getTime() - now.getTime();

      return setTimeout(() => {
        const index = getDailyIndex();
        setCurrentIndex(index);
        setThumbPage(Math.floor(index / ITEMS_PER_PAGE));
        
        scheduleReset();
      }, msUntilMidnight + 1000); // Trigger 1 second after midnight
    };

    let timer = scheduleReset();
    return () => clearTimeout(timer);
  }, [getDailyIndex]);

  const nextFact = () => {
    setCurrentIndex((prev) => (prev + 1) % facts.length);
  };

  const prevFact = () => {
    setCurrentIndex((prev) => (prev - 1 + facts.length) % facts.length);
  };

  const randomFact = () => {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * facts.length);
    } while (newIndex === currentIndex && facts.length > 1);
    setCurrentIndex(newIndex);
  };

  const dailyFact = () => {
    const index = getDailyIndex();
    setCurrentIndex(index);
    setThumbPage(Math.floor(index / ITEMS_PER_PAGE));
  };

  const nextThumbPage = () => {
    setThumbPage((prev) => (prev + 1) % totalThumbPages);
  };

  const prevThumbPage = () => {
    setThumbPage((prev) => (prev - 1 + totalThumbPages) % totalThumbPages);
  };

  const visibleThumbnails = facts.slice(thumbPage * ITEMS_PER_PAGE, (thumbPage + 1) * ITEMS_PER_PAGE);

  return (
    <motion.section 
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="max-w-7xl w-full mx-auto px-6 py-12 my-12 relative"
    >
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-tight">{t.curiosities.title}</h2>
            <p className="font-body text-xl text-primary font-bold">{t.curiosities.subtitle}</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={dailyFact}
            className="group font-display text-xs bg-card hover:bg-primary hover:text-primary-foreground transition-all duration-300 rounded-full h-10 px-5 border-border"
          >
            <Calendar size={14} className="mr-2" />
            {t.curiosities.daily}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={randomFact}
            className="group font-display text-xs rounded-full h-10 px-5 border-border bg-card"
          >
            <RefreshCw size={14} className="mr-2 group-hover:rotate-180 transition-transform duration-500" />
            {t.curiosities.random}
          </Button>
          <div className="flex items-center gap-2 bg-card p-1 rounded-full border border-border overflow-hidden h-10 px-2">
            <Button variant="ghost" size="icon" onClick={prevFact} className="h-7 w-7 rounded-full hover:bg-muted">
              <ChevronLeft size={16} />
            </Button>
            <span className="text-[11px] font-mono min-w-[50px] text-center text-muted-foreground font-bold">
              {currentIndex + 1} / {facts.length}
            </span>
            <Button variant="ghost" size="icon" onClick={nextFact} className="h-7 w-7 rounded-full hover:bg-muted">
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </div>

      <div className="relative min-h-[220px] flex items-center justify-center mb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.01 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <div className="bg-card border border-border rounded-[2.5rem] p-10 md:p-14 shadow-xl relative overflow-hidden group">
              {/* Decorative elements */}
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
              <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-primary/5 rounded-full blur-3xl opacity-50" />
              
              <div className="relative z-10 flex flex-col items-center text-center">
                <span className="text-primary/20 font-display font-bold text-5xl md:text-7xl mb-4 select-none tracking-tighter">
                  #{facts[currentIndex].id}
                </span>
                <p className="font-display text-xl md:text-2xl lg:text-3xl font-semibold leading-relaxed max-w-4xl text-foreground">
                  {facts[currentIndex].text}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="group/thumbs">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {visibleThumbnails.map((fact) => {
            const indexInFullList = facts.findIndex(f => f.id === fact.id);
            return (
              <button
                key={fact.id}
                onClick={() => setCurrentIndex(indexInFullList)}
                className={`p-5 rounded-[1.5rem] border transition-all text-left group/card relative overflow-hidden
                  ${currentIndex === indexInFullList 
                    ? 'bg-primary border-primary text-primary-foreground shadow-xl -translate-y-1' 
                    : 'bg-card border-border text-muted-foreground hover:border-primary/40 hover:bg-muted hover:-translate-y-1'}`}
              >
                <span className={`block text-[9px] font-bold mb-1 tracking-widest ${currentIndex === indexInFullList ? 'text-primary-foreground/80' : 'text-primary/70'}`}>
                  {t.curiosities.factLabel} #{fact.id}
                </span>
                <p className="text-[11px] font-medium font-body line-clamp-3 leading-snug">
                  {fact.text}
                </p>
              </button>
            );
          })}
        </div>


        {/* Improved Thumbnail Pagination with Arrows and Indicators */}
        <div className="flex items-center justify-center mt-10 gap-6">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={prevThumbPage} 
            className="rounded-full shadow-md bg-card border-border hover:bg-primary hover:text-primary-foreground transition-all duration-300 h-9 w-9"
          >
            <ChevronLeft size={18} />
          </Button>

          <div className="flex gap-2 max-w-[200px] md:max-w-none overflow-x-auto py-2 no-scrollbar px-2">
            {Array.from({ length: totalThumbPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setThumbPage(i)}
                className={`h-2 rounded-full transition-all duration-300 shrink-0 ${i === thumbPage ? 'w-10 bg-primary shadow-sm shadow-primary/50' : 'w-2 bg-border hover:bg-primary/40'}`}
                title={`Page ${i + 1}`}
              />
            ))}
          </div>

          <Button 
            variant="outline" 
            size="icon" 
            onClick={nextThumbPage} 
            className="rounded-full shadow-md bg-card border-border hover:bg-primary hover:text-primary-foreground transition-all duration-300 h-9 w-9"
          >
            <ChevronRight size={18} />
          </Button>
        </div>
      </div>
    </motion.section>
  );
};

export default CuriositiesSection;
