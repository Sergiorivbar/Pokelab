import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage, type Lang } from "@/lib/i18n";
import NEWS_ARTICLES from "@/data/newsArticles";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

// Pool of unique 3D render fallback images — one per card
const FALLBACK_IMAGES = [
  "/news/news_mewtwo_1778351757838.png",
  "/news/news_greninja_1778351770435.png",
  "/news/news_lechonk_1778351784951.png",
  "/news/news_sableye_1778351803716.png",
  "/news/news_zygarde_1778351821858.png",
  "/news/news_flittle_1778351841342.png",
  "/news/news_pikachu_1778351855156.png",
  "/news/news_charizard_1778351868575.png",
  "/news/news_deino_1778351881726.png",
];

const GRADIENTS = [
  "from-red-500/80 to-orange-500/80",
  "from-blue-500/80 to-cyan-500/80",
  "from-green-500/80 to-emerald-500/80",
  "from-purple-500/80 to-pink-500/80",
  "from-yellow-400/80 to-orange-500/80",
  "from-indigo-500/80 to-purple-500/80"
];

const translateCategory = (category: string, lang: string) => {
  const dict: Record<string, Record<string, string>> = {
    "Pokémon Legends: Z-A": {
      es: "Leyendas Pokémon: Z-A",
      fr: "Légendes Pokémon : Z-A",
      ja: "ポケモンレジェンズZ-A",
    },
    "Pokémon TCG": {
      es: "JCC Pokémon",
      fr: "JCC Pokémon",
      ja: "ポケモンTCG",
    },
    "Merchandise": {
      es: "Merchandising",
      fr: "Produits Dérivés",
      ja: "グッズ",
    },
  };
  return dict[category]?.[lang] || category;
};

export default function PokemonNews() {
  const { t, lang } = useLanguage();
  const [showAll, setShowAll] = useState(false);

  const displayedNews = showAll ? NEWS_ARTICLES : NEWS_ARTICLES.slice(0, 6);

  return (
    <section className="py-24 bg-background">
      <div className="container px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4 flex items-center gap-3">
              {t.home.newsTitle}
            </h2>
            <p className="text-muted-foreground text-lg">
              {t.home.newsDesc}
            </p>
          </div>

          {NEWS_ARTICLES.length > 6 && (
            <Button
              variant="outline"
              className="shrink-0 group"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? t.home.viewLess : t.home.viewAll}
              {showAll ? (
                <ArrowUp className="ml-2 w-4 h-4 group-hover:-translate-y-1 transition-transform" />
              ) : (
                <ArrowDown className="ml-2 w-4 h-4 group-hover:translate-y-1 transition-transform" />
              )}
            </Button>
          )}
        </div>

        <motion.div
          key={showAll ? "all" : "limited"}
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.05 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto"
        >
          {displayedNews.map((article, index) => {
            const translated = article.translations[lang as Lang] || article.translations.es;
            return (
              <motion.div
                key={article.id}
                variants={itemVariants}
                className="group flex flex-col bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/30 shadow-card hover:shadow-card-hover transition-all duration-300"
              >
                <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${GRADIENTS[index % GRADIENTS.length]}`}>
                  <img
                    src={article.image}
                    alt={translated.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.onerror = null;
                      img.src = FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full shadow-lg">
                      {translateCategory(article.category, lang)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col flex-grow p-6">
                  <div className="flex items-center text-xs text-muted-foreground mb-3 font-medium">
                    <Calendar className="w-3.5 h-3.5 mr-1" /> {article.date}
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {translated.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6 line-clamp-3">{translated.summary}</p>
                  <div className="mt-auto">
                    <a
                      href={article.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-primary flex items-center group/btn"
                    >
                      {t.home.newsMore}
                      <span className="ml-1 group-hover/btn:translate-x-1 transition-transform">→</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}