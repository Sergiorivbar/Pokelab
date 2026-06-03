import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/lib/i18n";
import { motion, AnimatePresence } from "framer-motion";
import { AuthModals } from "./AuthModals";
import { Database, Swords, Calculator, Home as HomeIcon, BookOpen, Gamepad2, Film, Tv, Bot } from "lucide-react";
import { useSlowpokeToggle } from "@/hooks/useSlowpokeToggle";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import slowpokeSvg from "../assets/Sinfondo.svg";
import { useAuth } from "@/lib/AuthContext";

const Navbar = () => {
  const { t } = useLanguage();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authModal, setAuthModal] = useState<"login" | "register" | null>(null);
  const { user, logout } = useAuth();
  const { enabled: slowpokeEnabled, toggle: toggleSlowpoke } = useSlowpokeToggle();
  const [showSlowpokeDialog, setShowSlowpokeDialog] = useState(false);
  const [hasShownDialog, setHasShownDialog] = useState(false);

  const handleToggleSlowpoke = () => {
    if (slowpokeEnabled) {
      if (!hasShownDialog) {
        setShowSlowpokeDialog(true);
      } else {
        toggleSlowpoke();
      }
    } else {
      toggleSlowpoke();
    }
  };

  const confirmDisableSlowpoke = () => {
    toggleSlowpoke();
    setShowSlowpokeDialog(false);
    setHasShownDialog(true);
  };

  const navLinks = [
    { label: t.nav.home, href: "/", icon: HomeIcon },
    { label: t.nav.pokedex, href: "/pokedex", icon: Database },
    { label: t.nav.teams, href: "/teams", icon: Swords },
    { label: t.nav.calculator, href: "/calculator", icon: Calculator },
    { label: t.pokedle.title, href: "/pokedle", icon: Gamepad2 },
    { label: t.nav.movies, href: "/movies", icon: Film },
    { label: t.nav.series, href: "/series", icon: Tv },
    { label: t.nav.chat, href: "/chat", icon: Bot },
  ];



  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
      <div className="container flex items-center justify-between h-16 max-w-[1500px]">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <span className="font-display font-bold text-xl text-foreground hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 uppercase tracking-[0.3em] transition-all duration-300">
            POKÉLAB
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden xl:flex items-center gap-3.5 ml-24">
          {navLinks.map((link) => {
            const isActive = link.href === "/" ? location.pathname === "/" : location.pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`group px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-1.5 uppercase tracking-wider whitespace-nowrap transform-gpu ${
                  isActive
                    ? "text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500 scale-105 font-bold drop-shadow-sm"
                    : "text-muted-foreground hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 hover:scale-105"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <button
            onClick={handleToggleSlowpoke}
            className="p-1.5 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95 group relative flex items-center justify-center translate-y-0.5"
            title={slowpokeEnabled ? "Desactivar Dr. Slowpoke" : "Activar Dr. Slowpoke"}
          >
            <div 
              className={`w-8 h-8 transition-colors duration-300 ${slowpokeEnabled ? 'bg-pink-500' : 'bg-muted-foreground/80'}`}
              style={{ 
                maskImage: `url(${slowpokeSvg})`, 
                WebkitMaskImage: `url(${slowpokeSvg})`,
                maskRepeat: 'no-repeat',
                maskPosition: 'center',
                maskSize: 'contain'
              }}
            />
          </button>
          <div className="flex items-center gap-1 ml-1 xl:ml-2">
            <LanguageSelector />
            <ThemeToggle compact />
          </div>

          <div className="flex items-center gap-2 ml-1 xl:ml-2 pl-2 border-l border-border">
            {user ? (
              <>
                <Link to="/profile" className="text-sm font-bold text-foreground hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 transition-all duration-300">
                  {user.username}
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-sm font-medium hover:bg-transparent hover:text-red-500 transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAuthModal("login")}
                  className="text-sm font-medium hover:bg-transparent hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 transition-all duration-300"
                >
                  {t.nav.login}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setAuthModal("register")}
                  className="text-sm font-bold bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-sm border-none"
                >
                  {t.nav.register}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 xl:hidden">
          <LanguageSelector compact />
          <ThemeToggle compact />

          <Button
            size="icon"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-md border-none rounded-xl"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="xl:hidden overflow-hidden bg-card border-b border-border"
          >
            <div className="container py-4 flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = link.href === "/" ? location.pathname === "/" : location.pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors uppercase tracking-wider flex items-center gap-3 ${
                      isActive 
                        ? "text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500 font-bold bg-muted/50 border-l-2 border-blue-500" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleToggleSlowpoke();
                }}
                className={`px-4 py-3 rounded-lg text-left text-sm font-medium transition-colors hover:bg-muted flex items-center gap-3 ${slowpokeEnabled ? 'text-pink-500' : 'text-muted-foreground'}`}
              >
                <div 
                  className={`w-7 h-7 transition-colors duration-300 ${slowpokeEnabled ? 'bg-pink-500' : 'bg-muted-foreground/80'}`}
                  style={{ 
                    maskImage: `url(${slowpokeSvg})`, 
                    WebkitMaskImage: `url(${slowpokeSvg})`,
                    maskRepeat: 'no-repeat',
                    maskPosition: 'center',
                    maskSize: 'contain'
                  }}
                />
                <span>Dr. Slowpoke</span>
              </button>
              <div className="flex flex-col gap-2 pt-4 mt-2 border-t border-border">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="px-4 py-2 text-sm font-bold text-foreground hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 transition-all duration-300"
                    >
                      {user.username}
                    </Link>
                    <Button
                      variant="ghost"
                      className="w-full justify-center text-red-500 hover:text-red-600 transition-all duration-300"
                      onClick={() => {
                        setMobileOpen(false);
                        logout();
                      }}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      className="w-full justify-center transition-all duration-300 hover:bg-transparent hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 border-none"
                      onClick={() => {
                        setMobileOpen(false);
                        setAuthModal("login");
                      }}
                    >
                      {t.nav.login}
                    </Button>
                    <Button
                      className="w-full justify-center font-bold bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-sm border-none"
                      onClick={() => {
                        setMobileOpen(false);
                        setAuthModal("register");
                      }}
                    >
                      {t.nav.register}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModals
        open={authModal}
        onClose={() => setAuthModal(null)}
        onSwitch={(view) => setAuthModal(view)}
      />

      <AlertDialog open={showSlowpokeDialog} onOpenChange={setShowSlowpokeDialog}>
        <AlertDialogContent className="rounded-[2rem] border-primary/20 bg-card overflow-hidden">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl flex items-center gap-2">
              {t.slowpoke.dialogsTitle}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground leading-relaxed pt-2">
              {t.slowpoke.dialogsDesc}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-6 flex gap-3">
            <AlertDialogCancel className="rounded-full flex-1 transition-all duration-300 hover:bg-transparent hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 active:bg-transparent focus:bg-transparent">
              {t.slowpoke.dialogsCancel}
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDisableSlowpoke} className="rounded-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-md flex-1 border-none">
              {t.slowpoke.dialogsAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </nav>
  );
};

export default Navbar;
