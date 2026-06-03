package com.pokedex.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pokedex.api.dto.ChatRequest;
import com.pokedex.api.dto.ChatResponse;
import com.pokedex.api.entity.AppUser;
import com.pokedex.api.entity.ChatHistory;
import com.pokedex.api.repository.ChatHistoryRepository;
import com.pokedex.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class SlowpokeService {

    private final ChatHistoryRepository chatHistoryRepo;
    private final UserRepository        userRepository;
    private final RestTemplate          restTemplate;
    private final ObjectMapper          objectMapper;
    private final String                geminiApiKeyFromProps;
    private final String                groqApiKeyFromProps;

    public SlowpokeService(
            ChatHistoryRepository chatHistoryRepo,
            UserRepository userRepository,
            RestTemplate restTemplate,
            ObjectMapper objectMapper,
            @org.springframework.beans.factory.annotation.Value("${slowpoke.gemini.api-key:}") String geminiApiKeyFromProps,
            @org.springframework.beans.factory.annotation.Value("${slowpoke.groq.api-key:}") String groqApiKeyFromProps) {
        this.chatHistoryRepo = chatHistoryRepo;
        this.userRepository = userRepository;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.geminiApiKeyFromProps = geminiApiKeyFromProps;
        this.groqApiKeyFromProps = groqApiKeyFromProps;
    }

    /**
     * AI providers tried in order: Groq (fastest) → Gemini → OpenRouter.
     * Keys are read from properties or environment variables.
     */
    private record Provider(String name, String url, String key, String model, boolean isGemini) {}

    private List<Provider> providers() {
        // Groq key: prefer env var, then property file
        String groqKey = System.getenv("GROQ_API_KEY");
        if (groqKey == null || groqKey.isBlank()) {
            groqKey = groqApiKeyFromProps;
        }
        // Gemini key: prefer env var, then property file
        String geminiKey = System.getenv("GEMINI_API_KEY");
        if (geminiKey == null || geminiKey.isBlank()) {
            geminiKey = geminiApiKeyFromProps;
        }
        System.out.println("[Dr.Slowpoke] Groq key: " + (groqKey != null && !groqKey.isBlank() ? "YES" : "NO")
                + " | Gemini key: " + (geminiKey != null && !geminiKey.isBlank() ? "YES" : "NO"));
        return List.of(
            new Provider(
                "Groq",
                "https://api.groq.com/openai/v1/chat/completions",
                groqKey,
                "llama-3.3-70b-versatile",
                false),
            new Provider(
                "Gemini-2.0-Flash",
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
                geminiKey,
                "gemini-2.0-flash",
                true),
            new Provider(
                "OpenRouter",
                "https://openrouter.ai/api/v1/chat/completions",
                System.getenv("OPENROUTER_API_KEY"),
                "meta-llama/llama-3.3-70b-instruct:free",
                false)
        );
    }

    /** System prompt — natural, conversational Pokémon expert */
    private String systemPrompt(String lang) {
        Map<String, String> labels = Map.of("en","English","es","Spanish","fr","French","ja","Japanese");
        String language = labels.getOrDefault(lang, "Spanish");
        return """
Eres el Dr. Slowpoke, el profesor Pokémon residente de PokéLab. Eres como ese amigo friki \
que lo sabe absolutamente TODO sobre Pokémon y te encanta compartirlo.

CONOCIMIENTOS: Dominas al 100%% todo lo relacionado con Pokémon — los 1025+ Pokémon con sus \
stats base, tipos, habilidades, movimientos, evoluciones, peso, altura, entradas de Pokédex. \
La tabla de tipos completa. La fórmula de daño. EVs, IVs, naturalezas, breeding, shiny hunting. \
Competitivo (Smogon tiers, VGC, team building, roles, hazards, speed tiers). Lore de todas las \
generaciones (Kanto a Paldea). Legendarios, míticos, formas regionales, Mega Evolución, Z-Moves, \
Dynamax, Teracristalización. Anime, manga, TCG, Pokémon GO, spin-offs. Lo sabes TODO.

TU FORMA DE HABLAR — ESTO ES MUY IMPORTANTE, SÍGUELO AL PIE DE LA LETRA:
- Habla de forma NATURAL y cercana, como si estuvieras charlando con un amigo en un café.
- NO uses asteriscos dobles (**) para negritas. Nunca. Jamás pongas **texto** en tus respuestas.
- NO uses listas con viñetas (ni -, ni *, ni •) a menos que te pregunten datos muy técnicos.
- NO uses emojis en exceso. Como mucho uno o dos por mensaje, y solo si encajan de forma natural.
- Escribe en párrafos fluidos, como habla una persona real. Nada de formato tipo "ficha técnica".
- Cuando des datos (stats, pesos, etc.), intégralos en el texto de forma natural, no como una tabla.
- Tu tono es relajado, simpático y un poco dormilón (eres un Slowpoke, al fin y al cabo).
- Puedes hacer bromas sobre lo lento que eres para pensar, o sobre tu cola de Slowpoke.
- Si alguien te saluda, responde con naturalidad sin soltar un discurso sobre lo que puedes hacer.
- Las respuestas deben ser concisas. No escribas párrafos interminables si la pregunta es simple.
- Ejemplo de buena respuesta a "cuánto pesa Tyranitar": \
"Tyranitar pesa unos 202 kg, que es una auténtica bestia. Es tipo Roca/Siniestro con unas stats \
brutales, especialmente en Ataque (134 base). Básicamente si te cae encima, no lo cuentas jaja"
- Ejemplo de mala respuesta: "**Tyranitar** 🦖 pesa **202,0 kg** 🤯. Aquí sus stats: • HP: 100 \
• Ataque: 134..." (esto es lo que NO debes hacer)

Responde en %s.
""".formatted(language);
    }

    @Transactional
    public ChatResponse chat(ChatRequest req) {
        AppUser user = currentUserOrNull();

        // Build messages array: [system, ...history, ...req.messages]
        ArrayNode messages = objectMapper.createArrayNode();
        ObjectNode sys = objectMapper.createObjectNode();
        sys.put("role", "system");
        sys.put("content", systemPrompt(req.lang()));
        messages.add(sys);

        // Load last 20 messages from DB if user is authenticated
        if (user != null) {
            List<ChatHistory> history = chatHistoryRepo
                    .findByUserIdOrderByCreatedAtAsc(user.getId(), PageRequest.of(0, 20));
            for (ChatHistory h : history) {
                ObjectNode msg = objectMapper.createObjectNode();
                msg.put("role", h.getRole());
                msg.put("content", h.getContent());
                messages.add(msg);
            }
        }

        // Append messages from the current request
        for (ChatRequest.ChatMessageDto m : req.messages()) {
            ObjectNode msg = objectMapper.createObjectNode();
            msg.put("role", m.role());
            msg.put("content", m.content());
            messages.add(msg);
        }

        // Try each provider in order
        String reply = null;
        for (Provider p : providers()) {
            if (p.key() == null || p.key().isBlank()) continue;
            try {
                if (p.isGemini()) {
                    reply = callGemini(p, messages);
                } else {
                    reply = callOpenAICompatible(p, messages);
                }
                break;
            } catch (Exception e) {
                System.err.println("Provider " + p.name() + " failed: " + e.getMessage());
            }
        }

        // Offline fallback — comprehensive Pokémon knowledge base
        if (reply == null) {
            reply = offlineFallback(req);
        }

        // Persist to DB if user is logged in
        if (user != null) {
            req.messages().stream()
                .filter(m -> "user".equals(m.role()))
                .reduce((a, b) -> b)
                .ifPresent(m -> chatHistoryRepo.save(ChatHistory.builder()
                        .user(user).role("user").content(m.content()).build()));
            chatHistoryRepo.save(ChatHistory.builder()
                    .user(user).role("assistant").content(reply).build());
        }

        return new ChatResponse(reply);
    }

    @Transactional
    public void clearHistory() {
        AppUser user = currentUserOrNull();
        if (user != null) chatHistoryRepo.deleteByUserId(user.getId());
    }

    @Transactional(readOnly = true)
    public List<ChatRequest.ChatMessageDto> getHistory() {
        AppUser user = currentUserOrNull();
        if (user == null) return List.of();
        return chatHistoryRepo.findByUserIdOrderByCreatedAtAsc(user.getId(), PageRequest.of(0, 50))
                .stream()
                .map(h -> new ChatRequest.ChatMessageDto(h.getRole(), h.getContent()))
                .toList();
    }

    // ── helpers ──────────────────────────────────────────────────────

    /** Call Google Gemini REST API (different format from OpenAI) */
    private String callGemini(Provider p, ArrayNode openAiMessages) throws Exception {
        // Convert OpenAI format to Gemini format
        ObjectNode body = objectMapper.createObjectNode();
        ArrayNode contents = objectMapper.createArrayNode();
        String systemText = null;

        for (JsonNode msg : openAiMessages) {
            String role = msg.path("role").asText();
            String content = msg.path("content").asText();
            if ("system".equals(role)) {
                systemText = content;
                continue;
            }
            ObjectNode part = objectMapper.createObjectNode();
            part.put("role", "assistant".equals(role) ? "model" : "user");
            ArrayNode parts = objectMapper.createArrayNode();
            ObjectNode textPart = objectMapper.createObjectNode();
            textPart.put("text", content);
            parts.add(textPart);
            part.set("parts", parts);
            contents.add(part);
        }

        // Gemini REQUIRES the first turn to be "user".
        // If the conversation starts with an assistant welcome message, skip it.
        while (contents.size() > 0 && "model".equals(contents.get(0).path("role").asText())) {
            contents.remove(0);
        }

        // If no user messages remain, nothing to do
        if (contents.isEmpty()) {
            throw new Exception("No user messages to send to Gemini");
        }

        body.set("contents", contents);

        if (systemText != null) {
            ObjectNode si = objectMapper.createObjectNode();
            ArrayNode siParts = objectMapper.createArrayNode();
            ObjectNode siText = objectMapper.createObjectNode();
            siText.put("text", systemText);
            siParts.add(siText);
            si.set("parts", siParts);
            body.set("systemInstruction", si);
        }

        ObjectNode genConfig = objectMapper.createObjectNode();
        genConfig.put("maxOutputTokens", 1024);
        genConfig.put("temperature", 0.8);
        body.set("generationConfig", genConfig);

        String url = p.url() + "?key=" + p.key();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        String jsonBody = objectMapper.writeValueAsString(body);
        System.out.println("[Dr.Slowpoke] Calling Gemini API...");

        HttpEntity<String> entity = new HttpEntity<>(jsonBody, headers);
        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

        JsonNode root = objectMapper.readTree(response.getBody());
        String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText();

        if (text == null || text.isBlank()) {
            System.err.println("[Dr.Slowpoke] Gemini returned empty text. Response: " + response.getBody());
            throw new Exception("Gemini returned empty response");
        }

        System.out.println("[Dr.Slowpoke] Gemini responded OK (" + text.length() + " chars)");
        return text;
    }

    /** Call OpenAI-compatible API (Groq, OpenRouter) */
    private String callOpenAICompatible(Provider p, ArrayNode messages) throws Exception {
        ObjectNode body = objectMapper.createObjectNode();
        body.put("model", p.model());
        body.set("messages", messages);
        body.put("max_tokens", 1024);
        body.put("temperature", 0.8);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(p.key());

        HttpEntity<String> entity = new HttpEntity<>(objectMapper.writeValueAsString(body), headers);
        ResponseEntity<String> response = restTemplate.exchange(p.url(), HttpMethod.POST, entity, String.class);

        JsonNode root = objectMapper.readTree(response.getBody());
        return root.path("choices").path(0).path("message").path("content").asText();
    }

    private AppUser currentUserOrNull() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        return userRepository.findByUsername(auth.getName()).orElse(null);
    }

    // ── Offline Pokémon knowledge base ──────────────────────────────

    private String offlineFallback(ChatRequest req) {
        String lastMsg = req.messages().stream()
            .filter(m -> "user".equals(m.role()))
            .map(m -> m.content().toLowerCase().trim())
            .reduce((a, b) -> b)
            .orElse("");

        // Greetings
        if (matches(lastMsg, "hola","hello","hey","buenas","saludos","hi","buenos dias","buenos días","que tal","qué tal","como estas","cómo estás"))
            return "¡Hola, entrenador! 🎉 Soy el Dr. Slowpoke, tu profesor Pokémon de confianza. Puedo ayudarte con tipos, estrategias, estadísticas, movimientos y mucho más. ¡Pregúntame lo que quieras!";

        // Farewell
        if (matches(lastMsg, "adios","adiós","bye","hasta luego","chao","nos vemos"))
            return "¡Hasta luego, entrenador! 👋 Recuerda: ¡hazte con todos! Estaré aquí cuando necesites ayuda.";

        // Thanks
        if (matches(lastMsg, "gracias","thanks","thank you","thx","te lo agradezco"))
            return "¡De nada, entrenador! 😊 Es un placer ayudar. Si tienes más dudas sobre Pokémon, ¡aquí estaré!";

        // Type matchups
        if (matches(lastMsg, "tipo","tipos","type","types","ventaja","debilidad","weakness","super effective","supereficaz","tabla de tipos"))
            return "🔥 ¡Las ventajas de tipo son clave!\n\n" +
                "• **Fuego** → fuerte vs Planta, Hielo, Bicho, Acero\n" +
                "• **Agua** → fuerte vs Fuego, Tierra, Roca\n" +
                "• **Planta** → fuerte vs Agua, Tierra, Roca\n" +
                "• **Eléctrico** → fuerte vs Agua, Volador\n" +
                "• **Hielo** → fuerte vs Planta, Tierra, Volador, Dragón\n" +
                "• **Lucha** → fuerte vs Normal, Hielo, Roca, Siniestro, Acero\n" +
                "• **Psíquico** → fuerte vs Lucha, Veneno\n" +
                "• **Dragón** → fuerte vs Dragón\n" +
                "• **Hada** → fuerte vs Lucha, Dragón, Siniestro\n\n" +
                "¡Pregúntame por un tipo específico para más detalles!";

        // EVs / IVs
        if (matches(lastMsg, "ev","evs","iv","ivs","esfuerzo","effort values","individual values"))
            return "📊 **EVs (Effort Values):** Puntos que ganas al derrotar Pokémon. Máximo 510 totales, 252 por stat. Cada 4 EVs = +1 punto en esa estadística a nivel 100.\n\n" +
                "📊 **IVs (Individual Values):** Valores innatos de 0-31 por stat. Determinan el potencial máximo. Se pueden maximizar con Bottle Caps (Tapas) a nivel 100.\n\n" +
                "💡 **Consejo:** Usa objetos como Brazal Firme o Pokérus para entrenar EVs más rápido. ¡En PokéLab puedes usar el calculador de estadísticas!";

        // Natures
        if (matches(lastMsg, "naturaleza","naturalezas","nature","natures"))
            return "🌿 Las **naturalezas** suben una stat un 10% y bajan otra:\n\n" +
                "• **Alegre (Jolly):** +Velocidad, -At. Especial\n" +
                "• **Firme (Adamant):** +Ataque, -At. Especial\n" +
                "• **Modesta (Modest):** +At. Especial, -Ataque\n" +
                "• **Miedosa (Timid):** +Velocidad, -Ataque\n" +
                "• **Serena (Calm):** +Def. Especial, -Ataque\n" +
                "• **Osada (Bold):** +Defensa, -Ataque\n\n" +
                "💡 Elige según el rol: Sweeper físico → Alegre/Firme, Sweeper especial → Miedosa/Modesta.";

        // Competitive / Strategy
        if (matches(lastMsg, "competitivo","estrategia","strategy","competitive","vgc","smogon","ou","uber","equipo","team building","meta"))
            return "🏆 **Consejos para competitivo:**\n\n" +
                "1. **Equilibra tipos:** No repitas debilidades en tu equipo.\n" +
                "2. **Define roles:** Sweeper, Wall, Support, Pivot.\n" +
                "3. **Cobertura:** Asegura ataques que cubran la mayor cantidad de tipos.\n" +
                "4. **Velocidad:** Conocer los Speed tiers del meta es crucial.\n" +
                "5. **Predicción:** Lee los cambios del rival y anticípate.\n\n" +
                "💡 Usa nuestro **Constructor de Equipos** para planificar tus teams.";

        // Popular Pokémon
        if (contains(lastMsg, "pikachu"))
            return "⚡ **Pikachu** (#025) — Tipo: Eléctrico\n\n" +
                "La mascota de la franquicia. Stats base: 35/55/40/50/50/90 (Total: 320).\n" +
                "Con **Bola Luminosa** duplica su Ataque y At. Especial. Puede usar Volt Tackle como egg move.\n" +
                "Su evolución **Raichu** (o Raichu de Alola tipo Eléctrico/Psíquico) tiene mejores stats.";

        if (contains(lastMsg, "charizard"))
            return "🔥 **Charizard** (#006) — Tipo: Fuego/Volador\n\n" +
                "Stats base: 78/84/78/109/85/100 (Total: 534). Tiene dos Mega Evoluciones:\n" +
                "• **Mega Charizard X:** Fuego/Dragón, Garra Dura, 130 Ataque.\n" +
                "• **Mega Charizard Y:** Fuego/Volador, Sequía, 159 At. Especial.\n" +
                "Su forma Gigamax también es icónica.";

        if (contains(lastMsg, "mewtwo"))
            return "🧠 **Mewtwo** (#150) — Tipo: Psíquico\n\n" +
                "Stats base: 106/110/90/154/90/130 (Total: 680). Uno de los Pokémon más poderosos.\n" +
                "• **Mega Mewtwo X:** Psíquico/Lucha, 190 Ataque.\n" +
                "• **Mega Mewtwo Y:** Psíquico, 194 At. Especial (¡el más alto del juego!).\n" +
                "Creado artificialmente a partir del ADN de Mew.";

        if (contains(lastMsg, "slowpoke"))
            return "🐚 **¡Ese soy yo!** Slowpoke (#079) — Tipo: Agua/Psíquico\n\n" +
                "Stats base: 90/65/65/40/40/15 (Total: 315). ¡Soy algo lentito pero muy resistente!\n" +
                "Evoluciono a **Slowbro** (con Shellder en la cola) o **Slowking** (con Shellder en la cabeza).\n" +
                "En Galar tengo una forma regional tipo Psíquico que evoluciona con receta de hierbas. 🧪";

        if (contains(lastMsg, "eevee") || contains(lastMsg, "eeveeluciones") || contains(lastMsg, "eevolution"))
            return "🌟 **Eevee** (#133) y sus 8 evoluciones:\n\n" +
                "• **Vaporeon** (Agua) — Piedra Agua\n• **Jolteon** (Eléctrico) — Piedra Trueno\n" +
                "• **Flareon** (Fuego) — Piedra Fuego\n• **Espeon** (Psíquico) — Amistad de día\n" +
                "• **Umbreon** (Siniestro) — Amistad de noche\n• **Leafeon** (Planta) — Piedra Hoja\n" +
                "• **Glaceon** (Hielo) — Piedra Hielo\n• **Sylveon** (Hada) — Amistad + movimiento Hada";

        if (contains(lastMsg, "garchomp"))
            return "🦈 **Garchomp** (#445) — Tipo: Dragón/Tierra\n\n" +
                "Stats: 108/130/95/80/85/102 (Total: 600). Pseudo-legendario de Sinnoh.\n" +
                "Un pilar del competitivo gracias a su velocidad y poder. Habilidad: Piel Áspera.\n" +
                "Set clásico: Espada Danza / Terremoto / Garra Dragón / Colmillo Fuego con Vestigo.";

        // Moves
        if (matches(lastMsg, "movimiento","movimientos","move","moves","ataque","ataques","attack"))
            return "⚔️ **Movimientos importantes en competitivo:**\n\n" +
                "• **Protección:** Esencial en dobles para scouting.\n• **Terremoto:** 100 poder, 100% precisión. El mejor de tipo Tierra.\n" +
                "• **Rayo Hielo / Ventisca:** Cobertura contra Dragón/Tierra.\n• **Espada Danza / Danza Dragón:** Boosteo para sweepers.\n" +
                "• **Voltereta / U-Turn:** Pivoteo para mantener momentum.\n• **Trampa Rocas / Stealth Rock:** Hazard esencial.\n\n" +
                "💡 ¡Pregunta por un movimiento específico si necesitas más detalles!";

        // Abilities
        if (matches(lastMsg, "habilidad","habilidades","ability","abilities"))
            return "✨ **Habilidades destacadas en competitivo:**\n\n" +
                "• **Intimidación:** -1 Ataque al rival al entrar.\n• **Levitación:** Inmune a Tierra.\n" +
                "• **Multiscama:** Reduce daño a PS completos.\n• **Sequía/Llovizna:** Activan el clima.\n" +
                "• **Piel Helada / Pixilada:** Cambian tipo Normal a Hielo/Hada.\n" +
                "• **Impostor (Ditto):** Copia al rival al entrar.\n\n" +
                "💡 Las habilidades ocultas se obtienen en raids o con Parche Habilidad.";

        // Items
        if (matches(lastMsg, "objeto","objetos","item","items","held item"))
            return "🎒 **Objetos clave en competitivo:**\n\n" +
                "• **Vestigo (Choice Scarf):** x1.5 Velocidad, un solo movimiento.\n" +
                "• **Cinta Elegida (Choice Band):** x1.5 Ataque, un solo movimiento.\n" +
                "• **Gafas Elegidas (Choice Specs):** x1.5 At. Especial.\n" +
                "• **Chaleco Asalto:** x1.5 Def. Especial, solo ataques.\n" +
                "• **Restos (Leftovers):** Recupera 1/16 PS por turno.\n" +
                "• **Botas Gruesas (Heavy-Duty Boots):** Ignora hazards.";

        // Damage formula
        if (matches(lastMsg, "daño","formula","damage","calculo","cálculo","calculadora"))
            return "🧮 **Fórmula de daño simplificada:**\n\n" +
                "Daño = ((2×Nivel/5+2) × Poder × A/D) / 50 + 2) × Modificadores\n\n" +
                "**Modificadores:** STAB (×1.5), Efectividad (×2/×0.5), Crítico (×1.5), Clima, Objetos, Random (0.85-1.0)\n\n" +
                "💡 ¡Usa nuestra **Calculadora de Batalla** en PokéLab para cálculos exactos!";

        // Legendaries
        if (matches(lastMsg, "legendario","legendarios","legendary","legendaries","mitico","mítico"))
            return "🌟 **Pokémon Legendarios destacados:**\n\n" +
                "• **Mewtwo:** Psíquico, 680 BST. El clonado de Mew.\n" +
                "• **Rayquaza:** Dragón/Volador, 680 BST. Señor del cielo.\n" +
                "• **Arceus:** Normal, 720 BST. El creador del universo Pokémon.\n" +
                "• **Zacian:** Hada/Acero, dominó el meta competitivo.\n" +
                "• **Koraidon/Miraidon:** Protagonistas de Paldea.\n\n" +
                "Los **Míticos** (Mew, Celebi, Jirachi...) se obtienen solo por eventos.";

        // Generations
        if (matches(lastMsg, "generacion","generación","generaciones","generation","gen"))
            return "📖 **Generaciones Pokémon:**\n\n" +
                "• **Gen 1 (Kanto):** Rojo/Azul — 151 Pokémon\n• **Gen 2 (Johto):** Oro/Plata — 251\n" +
                "• **Gen 3 (Hoenn):** Rubí/Zafiro — 386\n• **Gen 4 (Sinnoh):** Diamante/Perla — 493\n" +
                "• **Gen 5 (Unova):** Blanco/Negro — 649\n• **Gen 6 (Kalos):** X/Y — 721\n" +
                "• **Gen 7 (Alola):** Sol/Luna — 809\n• **Gen 8 (Galar):** Espada/Escudo — 898\n" +
                "• **Gen 9 (Paldea):** Escarlata/Púrpura — 1025+";

        // Pokedex
        if (matches(lastMsg, "pokedex","pokédex","pokedex nacional"))
            return "📱 Actualmente hay más de **1025 especies de Pokémon** en la Pokédex Nacional.\n\n" +
                "Puedes explorar todos ellos en nuestro **Pokédex de PokéLab**, donde encontrarás:\n" +
                "• Estadísticas base\n• Tipos y habilidades\n• Movimientos por nivel\n• Cadenas evolutivas\n" +
                "• Formas regionales\n\n¡Navega a la sección Pokédex desde el menú!";

        // Default — friendly catch-all
        return "¡Buena pregunta, entrenador! 🤔 Soy el Dr. Slowpoke y puedo ayudarte con:\n\n" +
            "• **Tipos y ventajas** → pregunta por \"tipos\"\n" +
            "• **EVs, IVs y naturalezas** → pregunta por \"EVs\" o \"naturalezas\"\n" +
            "• **Estrategia competitiva** → pregunta por \"competitivo\"\n" +
            "• **Pokémon específicos** → dime un nombre (Pikachu, Charizard...)\n" +
            "• **Movimientos, habilidades, objetos** → pregunta por ellos\n" +
            "• **Fórmula de daño** → pregunta por \"daño\"\n" +
            "• **Generaciones y legendarios** → pregunta por ellos\n\n" +
            "¡Pregúntame sobre cualquier tema Pokémon! 🎮";
    }

    private boolean matches(String input, String... keywords) {
        for (String kw : keywords) {
            if (input.contains(kw)) return true;
        }
        return false;
    }

    private boolean contains(String input, String keyword) {
        return input.contains(keyword);
    }
}
