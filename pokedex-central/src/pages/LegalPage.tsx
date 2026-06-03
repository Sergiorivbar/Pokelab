import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/lib/i18n";

type Tab = "privacy" | "cookies" | "legal" | "terms";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-6">
    <h3 className="text-base font-semibold text-foreground mb-2">{title}</h3>
    <div className="text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
  </div>
);

const CONTENT: Record<Tab, React.ReactNode> = {
  privacy: (
    <>
      <p className="text-sm text-muted-foreground mb-6">Última actualización: mayo de 2026</p>
      <Section title="1. Responsable del tratamiento">
        <p>POKÉLAB es un proyecto educativo sin fines comerciales desarrollado como Trabajo de Fin de Grado (TFG). El responsable del tratamiento de los datos es el autor del proyecto.</p>
      </Section>
      <Section title="2. Datos que recopilamos">
        <p>Recopilamos únicamente los datos necesarios para el funcionamiento de la plataforma:</p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li><strong>Datos de registro:</strong> nombre de usuario y contraseña (almacenada de forma segura con hash).</li>
          <li><strong>Datos de uso:</strong> equipos Pokémon guardados y estadísticas del Pokédle.</li>
          <li><strong>Datos técnicos:</strong> preferencias de idioma y tema visual, almacenadas en localStorage.</li>
        </ul>
      </Section>
      <Section title="3. Finalidad del tratamiento">
        <p>Los datos se utilizan exclusivamente para:</p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Gestionar tu cuenta y autenticación.</li>
          <li>Guardar tus equipos y configuraciones personales.</li>
          <li>Mostrar estadísticas de tu historial en el Pokédle.</li>
        </ul>
      </Section>
      <Section title="4. Conservación de datos">
        <p>Los datos se conservan mientras la cuenta esté activa. Puedes solicitar la eliminación de tu cuenta y todos tus datos en cualquier momento desde la página de perfil.</p>
      </Section>
      <Section title="5. Derechos del usuario">
        <p>Tienes derecho a acceder, rectificar, suprimir y portar tus datos. Para ejercer cualquiera de estos derechos, contacta con nosotros a través de la sección de contacto.</p>
      </Section>
      <Section title="6. Servicios de terceros">
        <p>Esta aplicación consume datos de <strong>PokeAPI</strong> (pokeapi.co), un servicio público sin registro. No compartimos tus datos con terceros con fines comerciales.</p>
        <p>El asistente Dr. Slowpoke utiliza la API de <strong>Groq</strong>. Las conversaciones son procesadas por sus servidores según su propia política de privacidad.</p>
      </Section>
    </>
  ),

  cookies: (
    <>
      <p className="text-sm text-muted-foreground mb-6">Última actualización: mayo de 2026</p>
      <Section title="¿Qué son las cookies?">
        <p>Las cookies son pequeños archivos de texto que los sitios web almacenan en tu navegador para recordar preferencias y mejorar la experiencia de uso.</p>
      </Section>
      <Section title="Cookies que utilizamos">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse mt-2">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 pr-4 font-medium text-foreground">Nombre</th>
                <th className="text-left py-2 pr-4 font-medium text-foreground">Tipo</th>
                <th className="text-left py-2 font-medium text-foreground">Finalidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { name: "pokedex-theme", type: "Local Storage", purpose: "Guarda tu preferencia de tema (claro/oscuro)" },
                { name: "i18n-lang", type: "Local Storage", purpose: "Guarda el idioma seleccionado" },
                { name: "slowpoke-enabled", type: "Local Storage", purpose: "Estado del asistente Slowpoke" },
                { name: "auth-token", type: "Session", purpose: "Mantiene tu sesión iniciada" },
                { name: "pokedle-stats", type: "Local Storage", purpose: "Estadísticas del juego Pokédle" },
              ].map((c) => (
                <tr key={c.name}>
                  <td className="py-2 pr-4 font-mono text-xs">{c.name}</td>
                  <td className="py-2 pr-4">{c.type}</td>
                  <td className="py-2">{c.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Cookies de terceros">
        <p>No utilizamos cookies de seguimiento, publicidad ni analítica de terceros. No hay cookies de Google Analytics, Facebook Pixel ni similares.</p>
      </Section>
      <Section title="Cómo gestionar las cookies">
        <p>Puedes borrar las cookies en cualquier momento desde la configuración de tu navegador. Ten en cuenta que algunas funcionalidades (como el tema visual o el idioma) se restablecerán al valor por defecto.</p>
      </Section>
    </>
  ),

  legal: (
    <>
      <p className="text-sm text-muted-foreground mb-6">Última actualización: mayo de 2026</p>
      <Section title="Titularidad">
        <p>POKÉLAB es un proyecto académico desarrollado como Trabajo de Fin de Grado del ciclo formativo de <strong>Desarrollo de Aplicaciones Web (DAW)</strong>. No tiene personalidad jurídica ni actividad comercial.</p>
      </Section>
      <Section title="Propiedad intelectual">
        <p>Pokémon, sus nombres, imágenes y toda la propiedad intelectual relacionada son marcas registradas de:</p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Nintendo Co., Ltd.</li>
          <li>Game Freak Inc.</li>
          <li>The Pokémon Company</li>
        </ul>
        <p className="mt-2">Este proyecto no reclama ningún derecho sobre dichas marcas y se usa exclusivamente con fines educativos y sin ánimo de lucro.</p>
      </Section>
      <Section title="Fuentes de datos">
        <p>Los datos sobre Pokémon se obtienen de <strong>PokeAPI</strong> (pokeapi.co), una API pública de acceso libre. Las imágenes oficiales se cargan desde los CDN oficiales de The Pokémon Company.</p>
      </Section>
      <Section title="Exención de responsabilidad">
        <p>La información proporcionada en esta plataforma es de carácter educativo. El autor no se responsabiliza de la exactitud de los datos obtenidos de fuentes externas.</p>
      </Section>
    </>
  ),

  terms: (
    <>
      <p className="text-sm text-muted-foreground mb-6">Última actualización: mayo de 2026</p>
      <Section title="Aceptación de los términos">
        <p>Al utilizar POKÉLAB aceptas los presentes términos de uso. Si no estás de acuerdo, te pedimos que no uses la plataforma.</p>
      </Section>
      <Section title="Uso permitido">
        <p>Esta plataforma está destinada a uso personal, educativo y no comercial. Está prohibido:</p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Usar la plataforma para fines comerciales o lucrativos.</li>
          <li>Intentar comprometer la seguridad o estabilidad del servicio.</li>
          <li>Crear cuentas falsas o suplantar la identidad de otros usuarios.</li>
          <li>Extraer datos de forma masiva (scraping) sin autorización.</li>
        </ul>
      </Section>
      <Section title="Cuentas de usuario">
        <p>Eres responsable de mantener la confidencialidad de tu contraseña y de todas las actividades que ocurran bajo tu cuenta. Notifícanos inmediatamente si sospechas de un uso no autorizado.</p>
      </Section>
      <Section title="Disponibilidad del servicio">
        <p>Al ser un proyecto académico, no garantizamos una disponibilidad del 100%. El servicio puede estar sujeto a interrupciones por mantenimiento o causas técnicas.</p>
      </Section>
      <Section title="Modificaciones">
        <p>Nos reservamos el derecho de modificar estos términos en cualquier momento. Los cambios se publicarán en esta página con la fecha de actualización.</p>
      </Section>
    </>
  ),
};

export default function LegalPage() {
  const { t } = useLanguage();
  const f = t.footer;
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get("tab") as Tab | null;
  const [tab, setTab] = useState<Tab>(paramTab && CONTENT[paramTab] ? paramTab : "privacy");

  useEffect(() => {
    const t = searchParams.get("tab") as Tab | null;
    if (t && CONTENT[t]) setTab(t);
  }, [searchParams]);

  const handleTab = (id: Tab) => {
    setTab(id);
    setSearchParams({ tab: id });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-bold text-foreground mb-1">{f.legal}</h1>
        <p className="text-muted-foreground mb-8 text-sm">Consulta nuestras políticas y condiciones de uso de la plataforma.</p>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
          {[
            { id: "privacy" as Tab, label: f.privacy },
            { id: "cookies" as Tab, label: f.cookies },
            { id: "legal"   as Tab, label: f.legalNotice },
            { id: "terms"   as Tab, label: f.terms },
          ].map((item) => (
            <button
key={item.id}
            onClick={() => handleTab(item.id)}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${
              tab === item.id
                ? "bg-gradient-to-r from-blue-500 to-pink-500 text-white shadow-md border-none"
                : "text-muted-foreground hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-pink-400 hover:bg-transparent"
            }`}
          >
            {item.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-card border border-border rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-semibold text-foreground mb-4">
            {{ privacy: f.privacy, cookies: f.cookies, legal: f.legalNotice, terms: f.terms }[tab]}
          </h2>
          {CONTENT[tab]}
        </div>
      </div>
    </div>
  );
}
