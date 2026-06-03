export interface TMDBMovie {
  id: number;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  media_type?: "movie" | "tv";
}

export interface TMDBSeason {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string;
  vote_average: number;
  episode_count?: number;
}

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
const BASE_URL = "https://api.themoviedb.org/3";

const LANG_MAP: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  ja: "ja-JP"
};

const POKEMON_COLLECTIONS = [
  34055, // Original Series
  661025, // Advanced Generation
  661026, // Diamond and Pearl
  661028, // Best Wishes!
  661029, // XY
  661031, // Alternate Continuity
];

const ISOLATED_MOVIES = [
  585097, // Mewtwo Strikes Back: Evolution
  447365, // Pokémon Detective Pikachu
];

const POKEMON_TV_ID = 60572;

export const fetchPokemonMovies = async (appLang: string): Promise<TMDBMovie[]> => {
  const tmdbLang = LANG_MAP[appLang] || "en-US";
  const allMovies = new Map<number, TMDBMovie>();

  try {
    // Fetch collections
    const collectionPromises = POKEMON_COLLECTIONS.map(id =>
      fetch(`${BASE_URL}/collection/${id}?api_key=${TMDB_API_KEY}&language=${tmdbLang}`)
        .then(res => res.json())
        .catch(() => null)
    );

    const isolatedPromises = ISOLATED_MOVIES.map(id =>
      fetch(`${BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}&language=${tmdbLang}`)
        .then(res => res.json())
        .catch(() => null)
    );

    const collectionsResults = await Promise.all(collectionPromises);
    const isolatedResults = await Promise.all(isolatedPromises);

    collectionsResults.forEach(collection => {
      if (collection && collection.parts) {
        collection.parts.forEach((movie: TMDBMovie) => {
          allMovies.set(movie.id, movie);
        });
      }
    });

    isolatedResults.forEach(movie => {
      if (movie && movie.id) {
        allMovies.set(movie.id, movie);
      }
    });

    let moviesArray = Array.from(allMovies.values());

    // Failsafe: Filter out any weird extraneous shorts like "The Big Break" or non-Pokemon movies
    moviesArray = moviesArray.filter(m => {
      const title = m.title.toLowerCase();
      const isGuardians = title.includes("guardiani") || title.includes("galaxia") || title.includes("galaxy") || m.id === 118340;
      return !title.includes("big break") && !isGuardians;
    });

    // Check for missing overviews and fetch fallback in English if necessary
    const fallbackPromises = moviesArray.map(async (movie) => {
      if (!movie.overview || movie.overview.trim().length === 0) {
        try {
          const fallbackRes = await fetch(`${BASE_URL}/movie/${movie.id}?api_key=${TMDB_API_KEY}&language=en-US`);
          const fallbackData = await fallbackRes.json();
          if (fallbackData && fallbackData.overview) {
            movie.overview = fallbackData.overview; // Fallback to English!
          }
        } catch (e) {
          console.error("Failed fetching fallback overview for", movie.id);
        }
      }
      return movie;
    });

    const enrichedMovies = await Promise.all(fallbackPromises);

    // Sort by release date ascending by default
    return enrichedMovies.sort((a, b) => {
      const dateA = new Date(a.release_date || '1970').getTime();
      const dateB = new Date(b.release_date || '1970').getTime();
      return dateA - dateB;
    });
  } catch (error) {
    console.error("Error fetching TMDB movies:", error);
    return [];
  }
};

export const fetchPokemonSeries = async (appLang: string): Promise<TMDBSeason[]> => {
  const tmdbLang = LANG_MAP[appLang] || "en-US";
  try {
    const res = await fetch(`${BASE_URL}/tv/${POKEMON_TV_ID}?api_key=${TMDB_API_KEY}&language=${tmdbLang}`);
    const data = await res.json();
    
    if (data && data.seasons) {
      // Filter out Specials (Season 0) and any seasons without air_date
      return data.seasons
        .filter((s: any) => s.season_number > 0 && s.air_date)
        .map((s: any) => ({
          id: s.id,
          season_number: s.season_number,
          name: s.name,
          overview: s.overview,
          poster_path: s.poster_path,
          air_date: s.air_date,
          vote_average: s.vote_average || 0,
          episode_count: s.episode_count
        }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching TMDB series:", error);
    return [];
  }
};

export const fetchTrailer = async (id: number, isTV: boolean = false, seasonNumber?: number): Promise<string | null> => {
  const fetchFromLang = async (lang: string) => {
    try {
      let url = isTV 
        ? (seasonNumber !== undefined 
            ? `${BASE_URL}/tv/${id}/season/${seasonNumber}/videos?api_key=${TMDB_API_KEY}&language=${lang}`
            : `${BASE_URL}/tv/${id}/videos?api_key=${TMDB_API_KEY}&language=${lang}`)
        : `${BASE_URL}/movie/${id}/videos?api_key=${TMDB_API_KEY}&language=${lang}`;
      
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.results && data.results.length > 0) {
        // Prioritize Trailer type
        const trailer = data.results.find((v: any) => v.site === "YouTube" && v.type === "Trailer") 
                      || data.results.find((v: any) => v.site === "YouTube");
        if (trailer) return `https://www.youtube.com/watch?v=${trailer.key}`;
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  // 1. Try Spanish (Spain)
  let trailer = await fetchFromLang("es-ES");
  if (trailer) return trailer;

  // 2. Try Generic Spanish
  trailer = await fetchFromLang("es");
  if (trailer) return trailer;

  // 3. Fallback to English
  trailer = await fetchFromLang("en-US");
  return trailer;
};
