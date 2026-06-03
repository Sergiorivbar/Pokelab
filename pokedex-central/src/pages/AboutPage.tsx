import { useState } from "react";
import { ChevronDown, ChevronUp, Mail, Github, ExternalLink, Info, HelpCircle, MessageCircle } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const FAQ_ITEMS = [
  {
    q: "¿Es necesario crear una cuenta?",
    a: "No. Puedes usar el Pokédex, la calculadora de daño, la wiki, el Pokédle y ver películas y series sin registro. Solo necesitas cuenta para guardar equipos, ver tus estadísticas del Pokédle y personalizar tu perfil.",
  },
  {
    q: "¿Los datos de Pokémon son precisos?",
    a: "Sí. Los datos se obtienen directamente de PokeAPI, la referencia más completa y mantenida por la comunidad. Cubre hasta la Generación IX (Escarlata y Púrpura).",
  },
  {
    q: "¿Cómo funciona la calculadora de daño?",
    a: "Introduce los Pokémon atacante y defensor con sus estadísticas, naturaleza, EVs/IVs, movimiento y objetos. La calculadora aplica la fórmula oficial de daño de los juegos principales.",
  },
  {
    q: "¿Puedo usar POKÉLAB en el móvil?",
    a: "Sí. La interfaz está completamente adaptada para móvil, tablet y escritorio.",
  },
  {
    q: "¿Qué es el Dr. Slowpoke?",
    a: "Es un asistente de IA integrado en la plataforma que responde preguntas sobre Pokémon. Usa el modelo LLaMA 3.3 de Groq. Está disponible en la sección 'Dr. Slowpoke' del menú.",
  },
  {
    q: "¿El Pokédle se reinicia cada día?",
    a: "Sí. Cada día hay un nuevo Pokémon de la primera generación para adivinar. La racha se guarda en tu dispositivo.",
  },
  {
    q: "¿Puedo ver las películas y series desde España?",
    a: "Las películas y series enlazan a reproductores externos. La disponibilidad depende de la plataforma de streaming de cada contenido.",
  },
  {
    q: "¿Es un proyecto oficial de Nintendo/Pokémon?",
    a: "No. POKÉLAB es un proyecto académico (Trabajo de Fin de Grado) sin ninguna relación con Nintendo, Game Freak ni The Pokémon Company. Toda la propiedad intelectual pertenece a sus respectivos dueños.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
      >
        <span>{q}</span>
        {open ? <ChevronUp className="w-4 h-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />}
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border pt-3 bg-card">
          {a}
        </div>
      )}
    </div>
  );
}

export default function AboutPage() {
  const { t } = useLanguage();
  const f = t.footer;
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl px-4 py-10 space-y-14">

        {/* About */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">{f.about}</h2>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 md:p-8 space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-foreground">POKÉLAB</strong> es una plataforma web completa dedicada al universo Pokémon, desarrollada como <strong className="text-foreground">Trabajo de Fin de Grado (TFG)</strong> del ciclo formativo de Desarrollo de Aplicaciones Web (DAW).
            </p>
            <p>
              El objetivo del proyecto es construir una aplicación full-stack funcional que integre herramientas útiles para entrenadores Pokémon: un Pokédex avanzado con filtros, un constructor de equipos competitivos, una calculadora de daño precisa, una wiki enciclopédica, un juego tipo Wordle y un asistente de IA.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {[
                { label: "Frontend", value: "React 18 + TypeScript + Vite" },
                { label: "Estilos", value: "Tailwind CSS + shadcn/ui" },
                { label: "Backend", value: "Spring Boot 3 + Java 21" },
                { label: "Base de datos", value: "MySQL" },
                { label: "API de datos", value: "PokeAPI (Gen I–IX)" },
                { label: "IA", value: "Groq · LLaMA 3.3 70B" },
              ].map((item) => (
                <div key={item.label} className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold text-foreground uppercase tracking-wide">{item.label}</span>
                  <span>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">{f.faq}</h2>
          </div>
          <div className="flex flex-col gap-2">
            {FAQ_ITEMS.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </section>

        {/* Contact */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">{f.contact}</h2>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 md:p-8">
            <p className="text-sm text-muted-foreground mb-6">
              ¿Tienes sugerencias, encontraste un error o quieres saber más sobre el proyecto? Puedes contactar a través de los siguientes canales.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="mailto:contacto@pokelab.dev"
                className="flex items-center gap-3 px-5 py-4 rounded-lg border border-border bg-muted/30 hover:bg-muted transition-colors text-sm font-medium text-foreground flex-1"
              >
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <p className="font-semibold">Email</p>
                  <p className="text-xs text-muted-foreground">contacto@pokelab.dev</p>
                </div>
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-5 py-4 rounded-lg border border-border bg-muted/30 hover:bg-muted transition-colors text-sm font-medium text-foreground flex-1"
              >
                <Github className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-semibold">GitHub</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">Repositorio del proyecto <ExternalLink className="w-3 h-3" /></p>
                </div>
              </a>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
