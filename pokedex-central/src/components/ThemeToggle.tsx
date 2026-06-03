import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const applyThemeClass = (theme: "light" | "dark") => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    applyThemeClass(resolvedTheme === "dark" ? "dark" : "light");
  }, [mounted, resolvedTheme]);

  if (!mounted) {
    return (
      <div className={`flex items-center justify-center opacity-50 border border-transparent ${compact ? "w-10 h-10" : "px-3 h-10"}`}>
        <Sun size={18} />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";
  const nextTheme: "light" | "dark" = isDark ? "light" : "dark";

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => {
        setTheme(nextTheme);
        applyThemeClass(nextTheme);
      }}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      title={isDark ? "Modo claro" : "Modo oscuro"}
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-card/80 backdrop-blur-md shadow-sm transition-colors hover:border-border hover:bg-accent/40 ${
        compact ? "w-10 h-10" : "px-4 h-10 gap-2"
      }`}
    >
      <div className="relative flex items-center justify-center w-5 h-5">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="sun"
              initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.3, type: "spring", stiffness: 200, damping: 10 }}
              className="absolute text-yellow-400"
            >
              <Sun size={18} strokeWidth={2.5} />
            </motion.div>
          ) : (
            <motion.div
              key="moon"
              initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.3, type: "spring", stiffness: 200, damping: 10 }}
              className="absolute text-slate-700 dark:text-slate-200"
            >
              <Moon size={18} strokeWidth={2.5} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {!compact && (
        <span className="font-display text-sm font-medium tracking-wide">
          {isDark ? "Light" : "Dark"}
        </span>
      )}
      
      {/* Background radial glow on hover */}
      <div className="absolute inset-0 opacity-0 transition-opacity duration-300 hover:opacity-100 bg-[radial-gradient(circle_at_center,var(--primary)_0%,transparent_70%)] mix-blend-overlay pointer-events-none" />
    </motion.button>
  );
}
