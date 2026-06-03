import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import { AnimatePresence, motion } from "framer-motion";
import React, { Suspense } from "react";
import Home from "@/pages/Home";

// Lazy-load all pages except Home (initial landing)
const Index = React.lazy(() => import("@/pages/Index"));
const TeamBuilder = React.lazy(() => import("@/pages/TeamBuilder"));
const BattleCalculator = React.lazy(() => import("@/pages/BattleCalculator"));
const Pokedle = React.lazy(() => import("@/pages/Pokedle"));
const Movies = React.lazy(() => import("@/pages/Movies"));
const Series = React.lazy(() => import("@/pages/Series"));
const NotFound = React.lazy(() => import("@/pages/NotFound"));
const Profile = React.lazy(() => import("@/pages/Profile"));
const DrSlowpokeChat = React.lazy(() => import("@/pages/DrSlowpokeChat"));
const LegalPage = React.lazy(() => import("@/pages/LegalPage"));
const AboutPage = React.lazy(() => import("@/pages/AboutPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 min default stale time
      gcTime: 1000 * 60 * 30,   // 30 min garbage collection
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const LazyFallback = () => (
  <div className="flex items-center justify-center w-full h-[60vh]">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground" />
  </div>
);

const PageTransition = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <Suspense fallback={<LazyFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/pokedex" element={<PageTransition><Index /></PageTransition>} />
          <Route path="/pokedex/:pokemonKey" element={<PageTransition><Index /></PageTransition>} />
          <Route path="/teams" element={<PageTransition><TeamBuilder /></PageTransition>} />
          <Route path="/calculator" element={<PageTransition><BattleCalculator /></PageTransition>} />
          <Route path="/pokedle" element={<PageTransition><Pokedle /></PageTransition>} />
          <Route path="/movies" element={<PageTransition><Movies /></PageTransition>} />
          <Route path="/series" element={<PageTransition><Series /></PageTransition>} />
          <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
          <Route path="/chat" element={<PageTransition><DrSlowpokeChat /></PageTransition>} />
          <Route path="/legal" element={<PageTransition><LegalPage /></PageTransition>} />
          <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
          <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem storageKey="pokedex-theme">
      <LanguageProvider>
      <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AppLayout>
            <AnimatedRoutes />
          </AppLayout>
        </BrowserRouter>
      </TooltipProvider>
      </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
