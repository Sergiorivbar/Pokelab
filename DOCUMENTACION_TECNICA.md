# Documentacion Tecnica - PokeLab TFG

> Fecha: Mayo 2026
> Proyecto: PokeLab - Pokedex completa con IA, equipos y autenticacion

---

## Indice

1. [El Backend](#1-el-backend)
2. [El Dr. Slowpoke IA](#2-el-dr-slowpoke-ia)
3. [El Apartado de Equipos](#3-el-apartado-de-equipos)

---

## 1. El Backend

El backend es el servidor de la aplicacion. Es el encargado de recibir las peticiones del navegador, procesarlas y devolver una respuesta. Por ejemplo, cuando el usuario inicia sesion, es el backend quien comprueba si la contrasena es correcta y devuelve un token de acceso.

Todo el backend esta hecho en **Java** con el framework **Spring Boot**, que es una de las opciones mas usadas en el mundo profesional para construir APIs REST.

---

### Tecnologias utilizadas

| Tecnologia | Para que sirve |
|---|---|
| **Java 21** | Lenguaje de programacion del servidor |
| **Spring Boot** | Framework que facilita crear un servidor web en Java |
| **Spring Security** | Controla quien puede acceder a que |
| **Spring Data JPA** | Permite hablar con la base de datos escribiendo codigo Java en lugar de SQL |
| **H2 Database** | Base de datos que se guarda como un fichero en local (ideal para desarrollo) |
| **Flyway** | Gestiona los cambios que se hacen en la base de datos con el tiempo |
| **JWT** | Sistema de "tickets" digitales que identifican al usuario sin necesidad de sesiones |
| **Lombok** | Libreria que genera automaticamente codigo repetitivo (getters, setters...) |
| **Maven** | Herramienta que descarga las dependencias del proyecto y lo compila |

---

### Como esta organizado el codigo

El codigo del servidor esta dividido en carpetas, cada una con una responsabilidad clara:

```
pokedex-api/src/main/java/com/pokedex/api/
+-- config/        Configuracion general: seguridad, CORS, beans
+-- controller/    Reciben las peticiones HTTP y devuelven respuestas
+-- dto/           Objetos que definen que datos entran y salen de la API
+-- entity/        Las "tablas" de la base de datos, representadas como clases Java
+-- repository/    Interfaces para leer y escribir en la base de datos
+-- security/      Todo lo relacionado con JWT y autenticacion
+-- service/       La logica real de la aplicacion (lo que hace el servidor)
```

La idea es sencilla: el controller recibe la peticion, llama al service para hacer el trabajo, el service usa el repository para leer/guardar en la base de datos, y el controller devuelve el resultado.

---

### El sistema de autenticacion (JWT)

La aplicacion no usa sesiones tradicionales. En su lugar usa **JWT (JSON Web Tokens)**, que funciona como un "ticket" digital:

```
1. El usuario envia su usuario y contrasena al servidor
2. El servidor verifica que son correctos
3. Si lo son, genera un token firmado digitalmente (valido 24 horas)
4. El frontend guarda ese token en localStorage
5. En cada peticion que necesite autenticacion, el frontend adjunta el token:
      Authorization: Bearer <token>
6. El servidor valida la firma del token y sabe quien es el usuario
7. Si el token es invalido o ha expirado, devuelve un error 401
```

El token contiene el nombre de usuario y la fecha de expiracion, y esta firmado con una clave secreta que solo conoce el servidor. Nadie puede falsificar un token sin esa clave.

| Clase | Fichero | Que hace |
|---|---|---|
| `JwtUtil` | `pokedex-api/src/main/java/com/pokedex/api/security/JwtUtil.java` | Genera y valida los tokens usando HMAC-SHA256 |
| `JwtAuthFilter` | `pokedex-api/src/main/java/com/pokedex/api/security/JwtAuthFilter.java` | Intercepta cada peticion HTTP, extrae el token del header y si es valido identifica al usuario |
| `SecurityConfig` | `pokedex-api/src/main/java/com/pokedex/api/config/SecurityConfig.java` | Define las reglas de acceso y configura CORS |

---

### Reglas de acceso

```
Endpoints PUBLICOS (funcionan sin token):
  /api/auth/**            registro e inicio de sesion
  GET /api/news/**        noticias de la app
  POST /api/slowpoke/chat el chat de IA funciona sin registrarse

Todo lo demas requiere un token JWT valido.
```

Tambien se configura **CORS** para que el navegador permita peticiones entre el frontend (Vercel) y el backend:
- `http://localhost:*` - para desarrollo local
- `https://*.vercel.app` - para produccion
- `https://*.netlify.app` - como alternativa de despliegue

---

### Los controladores (puntos de entrada de la API)

| Controlador | Fichero | Ruta base | Que hace |
|---|---|---|---|
| `AuthController` | `pokedex-api/.../controller/AuthController.java` | `/api/auth` | Login y registro |
| `TeamController` | `pokedex-api/.../controller/TeamController.java` | `/api/teams` | Crear, leer, actualizar y borrar equipos |
| `SlowpokeController` | `pokedex-api/.../controller/SlowpokeController.java` | `/api/slowpoke` | Chat con la IA e historial |
| `ProfileController` | `pokedex-api/.../controller/ProfileController.java` | `/api/profile` | Ver y editar el perfil del usuario |
| `PokedleStatsController` | `pokedex-api/.../controller/PokedleStatsController.java` | `/api/pokedle` | Estadisticas del minijuego |
| `CalculatorController` | `pokedex-api/.../controller/CalculatorController.java` | `/api/calc` | Calculo de dano competitivo |

> La ruta completa de todos los controladores es `pokedex-api/src/main/java/com/pokedex/api/controller/`

---

## 2. El Dr. Slowpoke IA

El Dr. Slowpoke es el asistente inteligente de PokeLab. Tiene dos versiones:

- **La mascota animada** (`SlowpokeAssistant`): aparece en la esquina de la pantalla y dice frases aleatorias, como un personaje de videojuego.
- **El chat de IA** (`DrSlowpokeChat`): una pagina completa donde el usuario puede hacer preguntas sobre Pokemon y recibir respuestas reales generadas por inteligencia artificial.

---

### 2.1 La Mascota Animada

**Fichero:** `pokedex-central/src/components/SlowpokeAssistant.tsx`

Es un componente de React que vive en la esquina inferior derecha de la pantalla. No hace peticiones al servidor, todo su comportamiento es local en el navegador.

#### Como funciona

Funciona con temporizadores encadenados que van cambiando el estado del personaje:

```
Al cargar la pagina (tras 3 segundos de espera):
  1. Aparece dormido con un bocadillo de sueno (dura 7 segundos)
  2. Se despierta y saluda al usuario (dura 9 segundos)
  3. Explica que se puede hacer en esa pagina (dura 10 segundos)
  4. Desaparece

Cada 30-40 segundos despues, elige aleatoriamente una de estas opciones:
  - Dormirse  muestra una frase de sueno  desaparece
  - Pensar    muestra una frase de consejo Pokemon  desaparece
  - Hablar    muestra una frase aleatoria  desaparece
```

#### Las frases

Los textos del bocadillo vienen del sistema de internacionalizacion de la app.

**Fichero:** `pokedex-central/src/lib/i18n.tsx`

Estan traducidos a los cuatro idiomas disponibles: espanol, ingles, frances y japones. Hay cinco grupos de frases: sueno, introducciones, consejos Pokemon, presentacion inicial y explicacion de la web.

#### Las animaciones

Cada cambio de estado (aparecer, desaparecer, cambiar de pose) esta animado con **Framer Motion**, que es una libreria de React especializada en animaciones fluidas. El bocadillo tiene una animacion de escala y opacidad al aparecer y al cerrarse.

#### Activar/desactivar

**Fichero:** `pokedex-central/src/hooks/useSlowpokeToggle.ts`

El asistente respeta el hook `useSlowpokeToggle()`. Si el usuario lo desactiva desde la configuracion, el componente simplemente no se renderiza.

---

### 2.2 El Chat de IA

**Frontend:** `pokedex-central/src/pages/DrSlowpokeChat.tsx`
**Backend:** `pokedex-api/src/main/java/com/pokedex/api/service/SlowpokeService.java`
**Controlador:** `pokedex-api/src/main/java/com/pokedex/api/controller/SlowpokeController.java`

Es una pagina de chat donde el usuario puede escribir cualquier pregunta sobre Pokemon y recibir una respuesta generada por inteligencia artificial.

La magia ocurre en el backend: el servidor recibe el mensaje del usuario, lo envia a una API de IA externa (Groq, Gemini u OpenRouter), y devuelve la respuesta al frontend.

#### Flujo completo de un mensaje

```
1. El usuario escribe su mensaje y pulsa Enter o el boton de enviar
2. El frontend (DrSlowpokeChat.tsx) hace una peticion al servidor:
      POST /api/slowpoke/chat
      Body: { messages: [{role, content}, ...], lang: "es" }
      Header: Authorization: Bearer <token>  (solo si esta logueado)

3. El servidor (SlowpokeService) construye el contexto completo para la IA:
      [ system prompt (quien es el Dr. Slowpoke),
        ...ultimos mensajes del historial en BD (si esta logueado),
        ...mensajes del request actual ]

4. Intenta los proveedores de IA en orden, pasando al siguiente si falla:
      a) Groq (Llama 3.3 70B)    el mas rapido
      b) Gemini 2.0 Flash        alternativa de Google
      c) OpenRouter (Llama 3.3)  ultimo recurso

5. Si todos los proveedores fallan  respuesta offline del fallback local

6. Si el usuario esta logueado  guarda el mensaje y la respuesta en la BD

7. Devuelve { reply: "texto de la respuesta" } al frontend

8. El frontend muestra la respuesta y Slowpoke cambia de pose (pensando  normal)
```

#### Por que hay tres proveedores de IA

Las APIs de IA a veces fallan o tienen limites de uso. Usando tres proveedores en cascada, si uno falla o se queda sin cuota, el servidor automaticamente prueba el siguiente. El usuario nunca ve el error a menos que los tres fallen a la vez.

Para **Groq y OpenRouter**, el servidor envia las peticiones en el formato estandar de OpenAI (el mismo que usa ChatGPT), ya que ambas APIs lo soportan.

Para **Gemini**, el formato de la API es diferente, asi que el servidor tiene una funcion especifica `callGemini()` que adapta el mensaje al formato que espera Google.

Las claves API (credenciales para usar estos servicios) se guardan en variables de entorno del servidor.

**Ficheros de configuracion:**
- Desarrollo: `pokedex-api/src/main/resources/application-dev.properties`
- Produccion: `pokedex-api/src/main/resources/application-prod.properties`

#### El "System Prompt": quien es el Dr. Slowpoke

El system prompt es el conjunto de instrucciones que le dice a la IA como debe comportarse. Esta definido dentro de `SlowpokeService.java` en el metodo `systemPrompt()`. Define:

- Que **solo responde sobre Pokemon**. Si le preguntan otra cosa, lo rechaza con educacion.
- Que conoce todo el universo Pokemon: stats de los 1025+ Pokemon, tipos, movimientos, competitivo, lore, anime, peliculas, TCG...
- Que habla de forma **natural y cercana**, sin listas con vinetas ni negritas en el texto.
- Que tiene un tono **relajado y un poco dormilon**, acorde con ser un Slowpoke.
- Que responde en el idioma que el usuario tiene seleccionado en la app.

#### El historial de conversacion

Si el usuario esta **registrado y logueado**, cada mensaje se guarda en la base de datos. La proxima vez que abra el chat, vera la conversacion donde la dejo.

Puede borrar el historial en cualquier momento con el boton de la papelera, que llama a `DELETE /api/slowpoke/history`.

Si el usuario **no esta registrado**, el chat funciona igualmente, pero el historial se pierde al cerrar o recargar la pagina.

#### Las poses del Dr. Slowpoke

El personaje tiene cuatro imagenes distintas que se van mostrando segun el estado del chat:

| Estado | Pose que se muestra |
|---|---|
| Al entrar al chat | Saludando |
| Esperando un mensaje | Normal |
| Procesando la respuesta de la IA | Pensando |
| Sin actividad durante 15 segundos | Durmiendo |
| Error en la API | Durmiendo |

---

## 3. El Apartado de Equipos

El Team Builder es la seccion donde el usuario puede construir equipos Pokemon de hasta 6 miembros, configurar cada uno en detalle y guardarlos en el servidor.

---

### Tecnologias utilizadas

- **React + TypeScript** - la interfaz de usuario
- **TanStack Query** - gestiona las peticiones a PokeAPI con cache automatica, evitando peticiones duplicadas
- **React Router** - permite cargar un equipo pasando su ID en la URL (`?load=<id>`)
- **PokeAPI** - fuente de datos de Pokemon, movimientos, habilidades, objetos...
- **shadcn/ui** - componentes de interfaz (botones, inputs, sliders...)
- **Sonner** - notificaciones tipo "toast" (las que aparecen en la esquina)
- **Backend propio** - guarda y carga los equipos del usuario

---

### Como esta organizado visualmente

| Componente | Fichero | Que hace |
|---|---|---|
| `TeamBuilder` | `pokedex-central/src/pages/TeamBuilder.tsx` | Pagina principal del editor de equipos |
| `PokemonSelector` | `pokedex-central/src/components/PokemonSelector.tsx` | Busqueda y seleccion de Pokemon para anadir al equipo |
| `TeamMemberEditor` | `pokedex-central/src/components/TeamMemberEditor.tsx` | Editor detallado de cada miembro (natura, EVs, movimientos...) |

---

### Que datos tiene un miembro del equipo

Cada Pokemon del equipo guarda esta informacion. La interfaz `TeamMember` esta definida en `pokedex-central/src/pages/TeamBuilder.tsx`:

```typescript
interface TeamMember {
  id: number;        // ID del Pokemon en PokeAPI
  name: string;      // nombre base (por ejemplo "charizard")
  types: string[];   // tipos (["fire", "flying"])
  nature: string;    // naturaleza ("Hardy", "Timid"...)
  ability: string;   // habilidad seleccionada
  item: string;      // objeto equipado
  evs: Record<string, number>;  // EVs por stat (HP, Ataque, Defensa...)
  moves: string[];   // los 4 movimientos elegidos
  pokemon: Pokemon;  // objeto completo con todos los datos de PokeAPI
  megaId?: number;   // ID de la forma mega (si tiene)
  megaName?: string; // nombre de la forma mega
  level?: number;    // nivel del Pokemon (50 por defecto)
}
```

---

### Que puede configurar el usuario por cada Pokemon

Cuando el usuario expande un miembro del equipo, puede editar (todo esto esta en `TeamMemberEditor.tsx`):

| Seccion | Que hace |
|---|---|
| **Forma Mega** | Si el Pokemon tiene forma mega, permite seleccionarla. Las megas personalizadas del anime estan en `pokedex-central/src/data/championsMegas.ts` |
| **Naturaleza** | Las 25 naturalezas del juego. Muestra en rojo el stat que reduce y en azul el que aumenta |
| **Habilidad** | Lista las habilidades que puede tener ese Pokemon, con sus nombres traducidos |
| **EVs** | Sliders para distribuir hasta 510 puntos de esfuerzo entre los 6 stats. Muestra el valor real del stat con la formula del juego |
| **Objeto** | Busqueda en tiempo real entre mas de 2200 objetos, con icono de sprite |
| **Movimientos** | Cuatro slots. Busqueda en tiempo real de movimientos que el Pokemon puede aprender, con el tipo y categoria de cada uno |

---

### Como se calcula la cobertura de tipos

El Team Builder calcula automaticamente dos cosas para ayudar al usuario a construir un equipo equilibrado:

- **Cobertura ofensiva**: que tipos de Pokemon rivales no estan cubiertos por los ataques del equipo.
- **Debilidades defensivas**: cuantos miembros del equipo son debiles a cada tipo de ataque.

Estos calculos usan la tabla de efectividades de tipos (`TYPE_EFFECTIVENESS`) definida en `pokedex-central/src/lib/pokeapi.ts`.

---

### Guardar y cargar equipos

**Frontend que gestiona esto:** `pokedex-central/src/pages/TeamBuilder.tsx`
**Backend:** `pokedex-api/src/main/java/com/pokedex/api/service/TeamService.java`
**Controlador:** `pokedex-api/src/main/java/com/pokedex/api/controller/TeamController.java`

**Guardar:**
```
1. El usuario pulsa "Guardar equipo"
2. El frontend serializa los 6 miembros como JSON y lo envia al servidor:
      POST /api/teams  (nuevo equipo)
      PUT  /api/teams/{id}  (actualizar existente)
3. El servidor valida que el JSON sea correcto y tenga maximo 6 miembros
4. Guarda el equipo en la base de datos y devuelve su ID
```

**Cargar desde URL:**
La URL acepta un parametro `?load=<id>`. Si esta presente al abrir la pagina y el usuario esta logueado, el frontend carga ese equipo automaticamente. Esto es util para compartir equipos con un enlace.

---

### Cache de objetos

Para no hacer 2200 peticiones a PokeAPI cada vez que el usuario abre el editor, la lista de objetos se carga una sola vez y se guarda en memoria (`itemCache`) dentro de `TeamMemberEditor.tsx`. Todas las instancias del editor comparten esa misma cache.

---

### El backend de equipos

Los endpoints del servidor para equipos son (definidos en `TeamController.java`):

```
GET    /api/teams        devuelve todos los equipos del usuario
GET    /api/teams/{id}   devuelve un equipo concreto
POST   /api/teams        crea un equipo nuevo
PUT    /api/teams/{id}   actualiza un equipo existente
DELETE /api/teams/{id}   elimina un equipo
```

Todos requieren autenticacion. El servidor garantiza que cada usuario solo puede ver y modificar sus propios equipos: si pides el equipo con ID 5 pero es de otro usuario, el servidor devuelve un error 404, como si no existiera.

---

### Equipos de ejemplo

**Fichero:** `pokedex-central/src/lib/sampleTeams.ts`

Contiene varios equipos predefinidos (equipos de personajes famosos del anime y los juegos) que se muestran en el menu de carga aunque el usuario no este registrado, para que pueda explorar la funcionalidad sin necesidad de crear una cuenta.

---

## Resumen de comunicacion Frontend - Backend

```
Frontend (React/Vite)                  Backend (Spring Boot)
---------------------------------      ----------------------------------

Autenticacion:
  login()           ------------->   POST /api/auth/login
  register()        ------------->   POST /api/auth/register
                    <-------------   { token, username, email, role }

Chat con la IA:
  chat()            ------------->   POST /api/slowpoke/chat
  getHistory()      ------------->   GET  /api/slowpoke/history
  clearHistory()    ------------->   DELETE /api/slowpoke/history

Equipos:
  listar equipos    ------------->   GET    /api/teams
  cargar equipo     ------------->   GET    /api/teams/{id}
  crear equipo      ------------->   POST   /api/teams
  actualizar equipo ------------->   PUT    /api/teams/{id}
  borrar equipo     ------------->   DELETE /api/teams/{id}

Todas las peticiones autenticadas llevan este header:
  Authorization: Bearer <token JWT>
```