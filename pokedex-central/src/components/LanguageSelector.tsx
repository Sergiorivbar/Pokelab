import { useState } from "react";
import { useLanguage, type Lang } from "@/lib/i18n";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const LANGS: { code: Lang; label: string; flag: string; flagUrl: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧", flagUrl: "https://flagcdn.com/w40/gb.png" },
  { code: "es", label: "Español", flag: "🇪🇸", flagUrl: "https://flagcdn.com/w40/es.png" },
  { code: "fr", label: "Français", flag: "🇫🇷", flagUrl: "https://flagcdn.com/w40/fr.png" },
  { code: "ja", label: "日本語", flag: "🇯🇵", flagUrl: "https://flagcdn.com/w40/jp.png" },
];

export function LanguageSelector({ compact }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const current = LANGS.find((l) => l.code === lang)!;

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((o) => !o)}
        title="Change language"
        className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-card/80 backdrop-blur-md shadow-sm transition-colors hover:border-border hover:bg-accent/40 font-display text-xs text-foreground
          ${compact ? "w-10 h-10 px-0" : "px-3 h-10 gap-2"}`}
      >
        <img src={current.flagUrl} alt={current.code} className="w-5 h-auto rounded-[2px] shadow-sm" />
        {!compact && (
          <>
            <span className="uppercase tracking-wider font-semibold">{current.code}</span>
            <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown size={14} className="text-muted-foreground" />
            </motion.div>
          </>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop to close on outside click */}
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, type: "spring", stiffness: 300, damping: 25 }}
              className={`absolute z-50 p-1 rounded-2xl border border-border/60 bg-card/90 backdrop-blur-xl shadow-2xl min-w-[140px]
                ${compact ? "left-full ml-3 bottom-0" : "right-0 top-full mt-2"}`}
            >
              {LANGS.map((l) => {
                const isActive = lang === l.code;
                return (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code); setOpen(false); }}
                    className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-display text-sm tracking-wide transition-all overflow-hidden
                      ${isActive ? "text-cyan-500 font-bold bg-cyan-500/10" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`}
                  >
                    <div className="flex items-center gap-3">
                      <img src={l.flagUrl} alt={l.code} className="w-5 h-auto rounded-[2px] shadow-sm" />
                      <span>{l.label}</span>
                    </div>
                    {isActive && (
                      <motion.div layoutId="activeLang" className="text-cyan-500">
                        <Check size={16} strokeWidth={3} />
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
