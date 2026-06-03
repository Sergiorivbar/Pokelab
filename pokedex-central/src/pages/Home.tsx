import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calculator, ChevronRight, Search, Gamepad2, Film, Tv } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import PokemonNews from "@/components/PokemonNews";
import CuriositiesSection from "@/components/CuriositiesSection";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";

// High-res Slowpoke Background
import slowpokeBg from "@/assets/bg-slowpoke-hd.png";

const SECTION_KEYS: { path: string; icon: React.ElementType; gradient: string; iconColor: string; key: "calculator" | "pokedle" | "movies" | "series" }[] = [
  { path: "/calculator", icon: Calculator, gradient: "from-teal-400/50 to-emerald-500/50", iconColor: "text-teal-500", key: "calculator" },
  { path: "/pokedle", icon: Gamepad2, gradient: "from-pink-400/50 to-rose-500/50", iconColor: "text-pink-500", key: "pokedle" },
  { path: "/movies", icon: Film, gradient: "from-cyan-400/50 to-blue-500/50", iconColor: "text-cyan-500", key: "movies" },
  { path: "/series", icon: Tv, gradient: "from-fuchsia-400/50 to-purple-500/50", iconColor: "text-fuchsia-500", key: "series" },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/pokedex?q=${encodeURIComponent(search.trim())}`);
    } else {
      navigate("/pokedex");
    }
  };

  return (
    <div 
      className="min-h-screen bg-background selection:bg-cyan-500/30"
      // Override primary color locally to match the Slowpoke and Turquoise water aesthetic!
      style={{ '--primary': '190 90% 50%', '--primary-foreground': '220 20% 10%' } as React.CSSProperties}
    >
      
      {/* HERO SECTION - TEMA SLOWPOKE HD */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-cyan-900/20 dark:border-cyan-500/10">
        
        {/* Fondo Alta Resolución */}
        <div className="absolute inset-0 overflow-hidden bg-black">
          <motion.img
            src={slowpokeBg}
            alt="Slowpoke HD Background"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Capa de oscurecimiento muy sutil, permitiendo brillar el turquesa y rosa */}
          <div className="absolute inset-0 bg-cyan-950/20 dark:bg-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNykiLz48L3N2Zz4=')] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20 pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 py-16 text-center w-full flex flex-col items-center">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="font-display text-xs uppercase tracking-[0.3em] text-white/90 mb-3 drop-shadow-md">
              PokéLab
            </p>
          </motion.div>

          {/* Título animado adaptado a colores Cyan / Rosa del agua y de Slowpoke */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="font-display text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-6 text-white drop-shadow-lg"
          >
            <span>{t.home.heroTitle} </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-cyan-300 to-pink-400 bg-300% animate-gradient drop-shadow-sm">
              {t.home.heroSubtitle}
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="font-body text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-10 text-white/90 drop-shadow-md"
          >
            {t.home.heroDesc}
          </motion.p>

          {/* ─── SEARCH: Glassmorphism ─── */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, type: "spring", stiffness: 200, damping: 20 }}
            className="relative w-full max-w-3xl mx-auto group mb-10"
          >
            {/* Anillo de resplandor cyan bajo el input */}
            <div className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-cyan-400/50 to-pink-400/50 opacity-0 group-focus-within:opacity-100 blur-md transition-all duration-500" />
            
            <form
              onSubmit={handleSearch}
              className="relative flex items-center gap-3 h-12 md:h-14 px-5 rounded-full bg-black/30 backdrop-blur-3xl border border-white/20 group-focus-within:border-cyan-400/50 shadow-[0_8px_30px_rgb(0,0,0,0.1)] transition-all duration-300"
            >
              <Search size={20} className="text-white/70 flex-shrink-0 group-focus-within:text-cyan-300 transition-colors duration-300 ml-1" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.home.searchPlaceholder}
                autoFocus
                className="flex-1 bg-transparent text-white text-base md:text-lg font-body placeholder:text-white/60 focus:outline-none"
              />
            </form>
          </motion.div>

          {/* CTAs minimalistas */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-10"
          >
            <Link to="/pokedex" className="group flex items-center text-sm md:text-base font-display font-bold text-white/90 hover:text-cyan-300 transition-colors uppercase tracking-[0.2em] relative after:absolute after:bottom-[-6px] after:left-0 after:h-[2px] after:w-0 after:bg-cyan-400 after:transition-all after:duration-300 hover:after:w-full drop-shadow-md">
              {t.home.cta1}
            </Link>
            <Link to="/teams" className="group flex items-center text-sm md:text-base font-display font-bold text-white/90 hover:text-pink-300 transition-colors uppercase tracking-[0.2em] relative after:absolute after:bottom-[-6px] after:left-0 after:h-[2px] after:w-0 after:bg-pink-400 after:transition-all after:duration-300 hover:after:w-full drop-shadow-md">
              {t.home.cta2}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Grid de herramientas flotantes */}
      <section className="relative z-20 max-w-6xl mx-auto px-4 -mt-8 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SECTION_KEYS.map(({ path, icon: Icon, gradient, iconColor, key }, i) => (
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link
                to={path}
                className="group flex flex-col h-full bg-card/70 backdrop-blur-md rounded-3xl p-6 border border-border/50 hover:border-cyan-500/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] hover:shadow-[0_8px_30px_rgba(6,182,212,0.15)] transition-all duration-300 relative overflow-hidden"
              >
                {/* Gradiente animado en hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                
                <h3 className="font-display text-2xl font-bold text-foreground mb-4 mt-2 z-10 flex items-center justify-between group-hover:-translate-y-1 transition-transform duration-300">
                  {t.sections?.[key]?.title}
                  <ChevronRight size={24} className={`${iconColor} opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300`} />
                </h3>
                
                <p className="font-body text-sm text-muted-foreground/80 leading-relaxed z-10 relative">
                  {t.sections?.[key]?.desc}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <PokemonNews />
      <CuriositiesSection />

      <Footer />
    </div>
  );
}

