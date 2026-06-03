import { Link } from "react-router-dom";
import { Github, ExternalLink } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const Footer = () => {
  const { t } = useLanguage();
  const f = t.footer;

  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Brand */}
          <div className="flex flex-col gap-4">
            <span className="font-display font-bold text-foreground uppercase tracking-[0.25em] text-lg">
              POKÉLAB
            </span>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.tagline}</p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 border border-border rounded-full px-3 py-1 w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Gen I – Gen IX
            </div>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors w-fit"
              aria-label="GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
          </div>

          {/* Herramientas */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider">{f.tools}</p>
            <ul className="flex flex-col gap-2">
              {[
                { label: t.nav.pokedex, href: "/pokedex" },
                { label: t.nav.teams, href: "/teams" },
                { label: t.nav.calculator, href: "/calculator" },
                { label: t.pokedle?.title ?? "Pokédle", href: "/pokedle" },
                { label: t.nav.chat, href: "/chat" },
                { label: t.nav.movies, href: "/movies" },
                { label: t.nav.series, href: "/series" },
              ].map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider">{f.legal}</p>
            <ul className="flex flex-col gap-2">
              {[
                { label: f.privacy,     href: "/legal?tab=privacy" },
                { label: f.cookies,     href: "/legal?tab=cookies" },
                { label: f.legalNotice, href: "/legal?tab=legal" },
                { label: f.terms,       href: "/legal?tab=terms" },
              ].map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ayuda y fuentes */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider">{f.help}</p>
            <ul className="flex flex-col gap-2">
              {[
                { label: f.faq,     href: "/about#faq" },
                { label: f.contact, href: "/about#contact" },
                { label: f.about,   href: "/about#about" },
              ].map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider mt-4">{f.dataSources}</p>
            <ul className="flex flex-col gap-2">
              <li>
                <a href="https://pokeapi.co" target="_blank" rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                  PokeAPI <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://pokemondb.net" target="_blank" rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                  PokémonDB <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>
      <div className="container px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{f.copyright}</p>
        <p className="text-xs text-muted-foreground text-right">{f.trademark}</p>
      </div>
    </footer>
  );
};

export default Footer;
