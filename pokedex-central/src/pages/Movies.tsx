import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { fetchPokemonMovies, fetchTrailer, TMDBMovie } from "@/services/tmdbService";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Play, Star, Calendar, Loader2, Youtube, ArrowUpDown, X } from "lucide-react";
import Footer from "@/components/Footer";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } } };

export default function Movies() {
  const { t, lang } = useLanguage();
  const [selectedMovie, setSelectedMovie] = useState<TMDBMovie | null>(null);
  const [decadeFilter, setDecadeFilter] = useState<string>("all");
  const [ratingFilter, setRatingFilter] = useState<number>(0);
  const [sortOrder, setSortOrder] = useState<string>("date-asc");

  const [showTrailer, setShowTrailer] = useState(false);
  const { data: movies = [], isLoading, isError } = useQuery({
    queryKey: ['pokemonMovies', lang],
    queryFn: () => fetchPokemonMovies(lang),
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  const { data: trailerUrl, isLoading: isTrailerLoading } = useQuery({
    queryKey: ['movieTrailer', selectedMovie?.id],
    queryFn: () => selectedMovie ? fetchTrailer(selectedMovie.id, false) : null,
    enabled: !!selectedMovie,
    staleTime: 1000 * 60 * 60,
  });

  const getEmbedUrl = (url: string | null) => {
    if (!url) return null;
    const match = url.match(/(?:v=|be\/|embed\/)([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null;
  };

  const filteredAndSortedMovies = useMemo(() => {
    let result = movies.filter(movie => {
      if (decadeFilter !== "all") {
        const year = new Date(movie.release_date).getFullYear();
        const start = parseInt(decadeFilter);
        if (year < start || year >= start + 10) return false;
      }
      if (movie.vote_average < ratingFilter) return false;
      return true;
    });

    result.sort((a, b) => {
      if (sortOrder === "date-asc") {
        return new Date(a.release_date || '1970').getTime() - new Date(b.release_date || '1970').getTime();
      } else if (sortOrder === "date-desc") {
        return new Date(b.release_date || '1970').getTime() - new Date(a.release_date || '1970').getTime();
      } else if (sortOrder === "rating-asc") {
        return a.vote_average - b.vote_average;
      } else if (sortOrder === "rating-desc") {
        return b.vote_average - a.vote_average;
      }
      return 0;
    });

    return result;
  }, [movies, decadeFilter, ratingFilter, sortOrder]);

  const getYear = (dateStr: string) => {
    return dateStr ? new Date(dateStr).getFullYear() : "N/A";
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pt-24 font-body">
      <div className="flex-1 container max-w-6xl mx-auto px-4 pb-12">
        <div className="mb-12 flex flex-col xl:flex-row xl:items-end justify-between gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4 uppercase tracking-wide">
              {t.nav.movies}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mt-2">
              {lang === 'es' 
                ? "Explora el legado cinematográfico de Pokémon. Una colección completa que abarca todas las grandes aventuras en la gran pantalla del mundo Pokémon."
                : "Explore the cinematic legacy of Pokémon. A complete collection covering all the grand adventures on the big screen of the Pokémon world."}
            </p>
          </div>
          
          {/* Filters */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-4 items-end">
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {lang === 'es' ? "Década" : "Decade"}
              </label>
              <select 
                className="bg-card w-full sm:w-auto border border-border rounded-xl px-4 py-2 text-sm font-medium outline-none focus:border-blue-500 transition-colors cursor-pointer"
                value={decadeFilter}
                onChange={(e) => setDecadeFilter(e.target.value)}
              >
                <option value="all">{lang === 'es' ? "Todas las épocas" : "All Eras"}</option>
                <option value="1990">1990s</option>
                <option value="2000">2000s</option>
                <option value="2010">2010s</option>
                <option value="2020">2020s</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1">
                <Star className="w-3 h-3" /> {lang === 'es' ? "Valoración" : "Rating"}
              </label>
              <select 
                className="bg-card w-full sm:w-auto border border-border rounded-xl px-4 py-2 text-sm font-medium outline-none focus:border-blue-500 transition-colors cursor-pointer"
                value={ratingFilter.toString()}
                onChange={(e) => setRatingFilter(Number(e.target.value))}
              >
                <option value="0">{lang === 'es' ? "Cualquier nota" : "Any Rating"}</option>
                <option value="6">6+ ⭐</option>
                <option value="7">7+ ⭐</option>
                <option value="8">8+ ⭐</option>
              </select>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1">
                <ArrowUpDown className="w-3 h-3" /> {lang === 'es' ? "Ordenar Por" : "Sort By"}
              </label>
              <select 
                className="bg-card w-full sm:w-auto border border-border rounded-xl px-4 py-2 text-sm font-medium outline-none focus:border-blue-500 transition-colors cursor-pointer"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="date-asc">{lang === 'es' ? "Fecha de Lanzamiento (Antiguas)" : "Release Date (Oldest First)"}</option>
                <option value="date-desc">{lang === 'es' ? "Fecha de Lanzamiento (Nuevas)" : "Release Date (Newest First)"}</option>
                <option value="rating-desc">{lang === 'es' ? "Mejor Valoradas" : "Highest Rating"}</option>
                <option value="rating-asc">{lang === 'es' ? "Peor Valoradas" : "Lowest Rating"}</option>
              </select>
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-muted-foreground font-medium animate-pulse">
              {lang === 'es' ? "Enlazando con la base de datos oficial..." : "Connecting to official databases..."}
            </p>
          </div>
        )}

        {isError && (
          <div className="text-center py-20 text-red-500 font-bold border border-red-500/20 bg-red-500/5 rounded-2xl">
            {lang === 'es' 
              ? "Error al conectar con TMDB. Comprueba tu API Key y asegúrate de no estar bloqueado."
              : "Error connecting to TMDB. Check your API Key and ensure you're not restricted."}
          </div>
        )}

        {!isLoading && !isError && filteredAndSortedMovies.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            {lang === 'es' ? "No se encontraron películas con los filtros actuales." : "No movies found with the current filters."}
          </div>
        )}

        {!isLoading && !isError && (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
          >
            {filteredAndSortedMovies.map((movie) => (
              <motion.div 
                key={movie.id}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                onClick={() => setSelectedMovie(movie)}
                className="group flex flex-col bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:border-primary/50 transition-all duration-300 cursor-pointer"
              >
                <div className="relative aspect-[2/3] w-full bg-slate-900 flex items-center justify-center overflow-hidden">
                  {movie.poster_path ? (
                    <img 
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                    />
                  ) : (
                    <div className="text-muted-foreground text-center p-4">No Poster Available</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                  
                  {/* Rating Bubble */}
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1 border border-white/10 shadow-lg">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    {movie.vote_average > 0 ? movie.vote_average.toFixed(1) : "N/A"}
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-pink-500 text-white flex items-center justify-center shadow-2xl scale-50 group-hover:scale-100 transition-transform duration-300 delay-100">
                      <Play className="w-5 h-5 ml-1" />
                    </div>
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-grow justify-start">
                  <div className="text-xs font-heavy text-blue-500 mb-1 tracking-wider uppercase">
                    {getYear(movie.release_date)}
                  </div>
                  <h3 className="text-sm md:text-base font-display font-bold leading-tight group-hover:text-pink-500 transition-colors line-clamp-2">
                    {movie.title}
                  </h3>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <Dialog open={!!selectedMovie} onOpenChange={(open) => {
        if (!open) {
          setSelectedMovie(null);
          setShowTrailer(false);
        }
      }}>
        <DialogContent className="sm:max-w-[850px] p-0 overflow-hidden border border-border bg-card rounded-[2rem] shadow-2xl transition-all duration-300">
          {selectedMovie && (
            <div className="flex flex-col md:flex-row relative">
              {/* Fix for X button being covered or not styled */}
              <button 
                onClick={() => setSelectedMovie(null)}
                className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <AnimatePresence mode="wait">
                {showTrailer && getEmbedUrl(trailerUrl) ? (
                  <motion.div 
                    key="trailer"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="w-full aspect-video md:aspect-[21/9] lg:aspect-video bg-black flex flex-col relative z-10"
                  >
                    <iframe 
                      src={getEmbedUrl(trailerUrl)!}
                      className="w-full h-full border-none"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                    <div className="p-4 bg-muted/80 backdrop-blur-md flex justify-between items-center border-t border-border/10">
                      <h4 className="font-display font-medium text-sm line-clamp-1">{selectedMovie.title}</h4>
                      <button 
                        onClick={() => setShowTrailer(false)}
                        className="text-xs font-bold uppercase tracking-wider text-primary hover:text-primary/80 transition-colors"
                      >
                        {lang === 'es' ? "Volver a Detalles" : "Back to Details"}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="details"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col md:flex-row w-full h-full relative"
                  >
                    {selectedMovie.backdrop_path && (
                      <div 
                        className="absolute inset-0 opacity-[0.03] dark:opacity-10 bg-cover bg-center mix-blend-overlay z-0" 
                        style={{ backgroundImage: `url(https://image.tmdb.org/t/p/w1280${selectedMovie.backdrop_path})` }}
                      />
                    )}
                    
                    <div className={`w-full md:w-[40%] bg-slate-900 flex items-center justify-center relative z-10 max-h-[300px] md:max-h-none border-b md:border-b-0 md:border-r border-border/50`}>
                      {selectedMovie.poster_path ? (
                        <img 
                          src={`https://image.tmdb.org/t/p/w500${selectedMovie.poster_path}`}
                          alt={selectedMovie.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-muted-foreground p-8 text-center bg-slate-800 w-full h-full flex items-center justify-center">{selectedMovie.title}</div>
                      )}
                    </div>
                    
                    <div className="w-full md:w-[60%] p-6 md:p-10 flex flex-col gap-5 relative z-10 max-h-[85vh] overflow-hidden">
                      <DialogHeader className="text-left space-y-3 pr-10">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-full text-xs font-bold w-fit">
                            {getYear(selectedMovie.release_date)}
                          </span>
                          <span className="px-3 py-1 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 rounded-full text-xs font-bold w-fit flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                            {selectedMovie.vote_average > 0 ? `${selectedMovie.vote_average.toFixed(1)} / 10` : "Not Rated"}
                          </span>
                        </div>
                        <DialogTitle className="text-2xl md:text-3xl font-display font-bold leading-tight">
                          {selectedMovie.title}
                        </DialogTitle>
                      </DialogHeader>
                      
                      <div className="h-px w-full bg-border" />
                      
                      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        <DialogDescription className="text-sm md:text-base text-foreground leading-relaxed">
                          {selectedMovie.overview || (lang === 'es' ? "Sin sinopsis disponible para este idioma." : "No synopsis available.")}
                        </DialogDescription>
                      </div>

                      <div className="pt-4 border-t border-border mt-auto">
                        {isTrailerLoading ? (
                          <button disabled className="w-full flex items-center justify-center gap-2 bg-muted text-muted-foreground rounded-xl py-3 font-bold transition-all">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            {lang === 'es' ? "Buscando tráiler..." : "Searching trailer..."}
                          </button>
                        ) : trailerUrl ? (
                          <button 
                            onClick={() => setShowTrailer(true)}
                            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                          >
                            <Youtube className="w-5 h-5" />
                            {lang === 'es' ? "Ver Tráiler en YouTube" : "Watch Trailer on YouTube"}
                          </button>
                        ) : (
                          <button disabled className="w-full flex items-center justify-center gap-2 bg-muted text-muted-foreground rounded-xl py-3 font-bold opacity-70">
                            {lang === 'es' ? "Tráiler No Disponible" : "Trailer Not Available"}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
}
