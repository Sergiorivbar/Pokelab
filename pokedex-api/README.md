# PokéLab REST API

Spring Boot 3 · Java 21 · JWT Auth · PostgreSQL/H2 · Flyway

## Features

| Feature | Endpoint | Auth |
|---------|----------|------|
| Register | `POST /api/auth/register` | Public |
| Login | `POST /api/auth/login` | Public |
| News (RSS) | `GET /api/news?limit=12` | Public |
| Dr. Slowpoke chat | `POST /api/slowpoke/chat` | Optional |
| Clear chat history | `DELETE /api/slowpoke/history` | Required |
| List teams | `GET /api/teams` | Required |
| Get team | `GET /api/teams/{id}` | Required |
| Create team | `POST /api/teams` | Required |
| Update team | `PUT /api/teams/{id}` | Required |
| Delete team | `DELETE /api/teams/{id}` | Required |
| Damage calc | `POST /api/calculator/damage` | Required |

## Prerequisites

- Java 21+
- Maven 3.9+
- PostgreSQL 15+ (production) **or** H2 in-memory (dev, no setup needed)

## Quick start (dev – H2)

```bash
cd pokedex-api
./mvnw spring-boot:run
```

The server starts on `http://localhost:8080`.  
H2 console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/pokedexdb`).

## Quick start (production – PostgreSQL)

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE pokedexdb;"
psql -U postgres -c "CREATE USER pokedex WITH PASSWORD 'secret';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE pokedexdb TO pokedex;"

# Run with prod profile
export DB_URL=jdbc:postgresql://localhost:5432/pokedexdb
export DB_USER=pokedex
export DB_PASSWORD=secret
export GROQ_API_KEY=your_groq_key          # for Dr. Slowpoke
export OPENROUTER_API_KEY=your_openrouter_key  # fallback

./mvnw spring-boot:run -Dspring-boot.run.profiles=prod
```

## Authentication

All protected endpoints expect a Bearer JWT token:

```http
Authorization: Bearer <token>
```

The token is returned by `/api/auth/login` and `/api/auth/register`.

## API Examples

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "ash",
  "email": "ash@pallet.com",
  "password": "pikachu123"
}
```

### Create a team
```http
POST /api/teams
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "My competitive team",
  "membersJson": "[{\"id\":149,\"name\":\"dragonite\",\"nature\":\"Adamant\",\"moves\":[\"dragon-dance\",\"extreme-speed\",\"outrage\",\"earthquake\"]}]"
}
```

### Damage calculator
```http
POST /api/calculator/damage
Authorization: Bearer <token>
Content-Type: application/json

{
  "attackerPokemonId": 6,
  "defenderPokemonId": 9,
  "moveName": "flamethrower",
  "attackerLevel": 50, "defenderLevel": 50,
  "attackerNature": "modest", "defenderNature": "bold",
  "attackerEvs": {"hp":0,"attack":0,"defense":0,"specialAttack":252,"specialDefense":0,"speed":0},
  "defenderEvs": {"hp":252,"attack":0,"defense":252,"specialAttack":0,"specialDefense":0,"speed":0},
  "attackerIvs": {"hp":31,"attack":31,"defense":31,"specialAttack":31,"specialDefense":31,"speed":31},
  "defenderIvs": {"hp":31,"attack":31,"defense":31,"specialAttack":31,"specialDefense":31,"speed":31},
  "attackerStages": {"hp":0,"attack":0,"defense":0,"specialAttack":0,"specialDefense":0,"speed":0},
  "defenderStages": {"hp":0,"attack":0,"defense":0,"specialAttack":0,"specialDefense":0,"speed":0},
  "attackerItem": "choice-specs", "defenderItem": "none",
  "attackerAbility": "blaze", "defenderAbility": "torrent",
  "isCritical": false,
  "weather": "none", "terrain": "none",
  "attackerStatus": "none", "defenderStatus": "none"
}
```

### Dr. Slowpoke chat
```http
POST /api/slowpoke/chat
Content-Type: application/json

{
  "messages": [
    {"role": "user", "content": "What are the best counters for Garchomp?"}
  ],
  "lang": "en"
}
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `DB_URL` | PostgreSQL JDBC URL (prod only) |
| `DB_USER` | DB username (prod only) |
| `DB_PASSWORD` | DB password (prod only) |
| `GROQ_API_KEY` | Groq API key for Dr. Slowpoke |
| `OPENROUTER_API_KEY` | OpenRouter fallback key |

## Project structure

```
src/main/java/com/pokedex/api/
├── config/          # Security, CORS, exception handler, beans
├── controller/      # REST controllers (Auth, Teams, News, Calculator, Slowpoke)
├── dto/             # Request/Response records
├── entity/          # JPA entities (AppUser, Team, ChatHistory)
├── repository/      # Spring Data JPA repos
├── security/        # JWT utility, filter, UserDetailsService
└── service/         # Business logic
src/main/resources/
├── application.properties         # Active profile
├── application-dev.properties     # H2 (dev)
├── application-prod.properties    # PostgreSQL (prod)
└── db/migration/V1__init_schema.sql
```

## Building a fat JAR

```bash
mvn clean package -DskipTests
java -jar target/pokedex-api-1.0.0.jar --spring.profiles.active=prod
```
