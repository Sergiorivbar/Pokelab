package com.pokedex.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.pokedex.api.dto.DamageCalcRequest;
import com.pokedex.api.dto.DamageCalcRequest.StatSetDto;
import com.pokedex.api.dto.DamageCalcResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Gen IX damage formula, ported 1-to-1 from the TypeScript front-end implementation.
 *
 * Flow: fetch Pokémon + move from PokeAPI → apply nature / EVs / IVs / stages →
 *       apply ability / item / weather / terrain / status modifiers →
 *       compute [min, max] damage range.
 */
@Service
@RequiredArgsConstructor
public class DamageCalcService {

    private final PokeApiClient pokeApiClient;

    // ── TYPE EFFECTIVENESS TABLE ──────────────────────────────────────
    // Only non-1× entries are listed (same as the front-end copy).
    private static final Map<String, Map<String, Double>> TYPE_EFF = buildTypeEff();

    // ── Item bonus maps (slug → multiplier) ───────────────────────────
    private static final Map<String, Double> ITEM_ATK_MOD = Map.of(
        "choice-band", 1.5, "thick-club", 2.0, "light-ball", 2.0
    );
    private static final Map<String, Double> ITEM_SPA_MOD = Map.of(
        "choice-specs", 1.5, "light-ball", 2.0
    );
    private static final Map<String, Double> ITEM_DEF_MOD = Map.of(
        "eviolite", 1.5, "assault-vest", 1.5
    );
    private static final Map<String, Double> ITEM_SPD_MOD = Map.of(
        "eviolite", 1.5, "assault-vest", 1.5
    );
    private static final Map<String, Double> ITEM_DAMAGE_MOD = Map.of(
        "life-orb", 1.3, "muscle-band", 1.1, "wise-glasses", 1.1
    );
    private static final Map<String, Double> ITEM_PHYSICAL_MOD = Map.of(
        "muscle-band", 1.1
    );
    private static final Map<String, Double> ITEM_SPECIAL_MOD = Map.of(
        "wise-glasses", 1.1
    );
    private static final Map<String, Double> ITEM_SUPEREFF_MOD = Map.of(
        "expert-belt", 1.2
    );

    // ── sets of moves for ability checks ─────────────────────────────
    private static final Set<String> PUNCH_MOVES = Set.of(
        "mega-punch","fire-punch","ice-punch","thunder-punch","mach-punch","focus-punch",
        "comet-punch","dizzy-punch","drain-punch","dynamic-punch","bullet-punch","hammer-arm",
        "power-up-punch","shadow-punch","sky-uppercut","meteor-mash","plasma-fists","surging-strikes","wicked-blow"
    );
    private static final Set<String> BITE_MOVES = Set.of(
        "bite","crunch","fire-fang","ice-fang","thunder-fang","poison-fang","hyper-fang",
        "psychic-fangs","fishious-rend","jaw-lock"
    );
    private static final Set<String> PULSE_MOVES = Set.of(
        "aura-sphere","dark-pulse","dragon-pulse","water-pulse","heal-pulse",
        "origin-pulse","terrain-pulse"
    );
    private static final Set<String> BULLET_MOVES = Set.of(
        "shadow-ball","sludge-bomb","energy-ball","focus-blast","aura-sphere","weather-ball",
        "electro-ball","gyro-ball","ice-ball","mist-ball","acid-spray","seed-bomb","mud-bomb",
        "octazooka","barrage","egg-bomb","zap-cannon","magnet-bomb","rock-wrecker"
    );

    // ─────────────────────────────────────────────────────────────────
    public DamageCalcResponse calculate(DamageCalcRequest req) {
        JsonNode attacker = pokeApiClient.getPokemon(req.attackerPokemonId());
        JsonNode defender = pokeApiClient.getPokemon(req.defenderPokemonId());
        JsonNode move     = pokeApiClient.getMove(req.moveName());

        // Move power (0 = status move)
        int power = move.path("power").asInt(0);
        if (power == 0) {
            int defHp = calcHpStat(
                baseStat(defender, "hp"),
                statFromDto(req.defenderIvs(), "hp"),
                statFromDto(req.defenderEvs(), "hp"),
                req.defenderLevel());
            return new DamageCalcResponse(0, 0, 0, 0, defHp, "—", "—");
        }

        // Physical or special
        boolean isPhysical = "physical".equals(move.path("damage_class").path("name").asText());
        String atkStatName = isPhysical ? "attack" : "special-attack";
        String defStatName = isPhysical ? "defense" : "special-defense";

        // Nature
        double atkNatureMult = getNatureMult(req.attackerNature(), atkStatName);
        double defNatureMult = getNatureMult(req.defenderNature(), defStatName);

        // Base stats
        int atkBase = baseStat(attacker, atkStatName);
        int defBase = baseStat(defender, defStatName);
        int hpBase  = baseStat(defender, "hp");

        // Calculated stats
        int atkStat = calcBattleStat(atkBase, statFromDto(req.attackerIvs(), atkStatName),
            statFromDto(req.attackerEvs(), atkStatName), req.attackerLevel(), atkNatureMult);
        int defStat = calcBattleStat(defBase, statFromDto(req.defenderIvs(), defStatName),
            statFromDto(req.defenderEvs(), defStatName), req.defenderLevel(), defNatureMult);
        int defHp   = calcHpStat(hpBase, statFromDto(req.defenderIvs(), "hp"),
            statFromDto(req.defenderEvs(), "hp"), req.defenderLevel());

        // Stat stages
        int atkStage = stageFromDto(req.attackerStages(), atkStatName);
        int defStage = stageFromDto(req.defenderStages(), defStatName);
        atkStat = (int) Math.floor(atkStat * stageMult(req.isCritical() ? Math.max(0, atkStage) : atkStage));
        defStat = (int) Math.floor(defStat * stageMult(req.isCritical() ? Math.min(0, defStage) : defStage));

        // ── Items ─────────────────────────────────────────────────────
        String atkItem = req.attackerItem() != null ? req.attackerItem().toLowerCase() : "none";
        String defItem = req.defenderItem() != null ? req.defenderItem().toLowerCase() : "none";
        atkStat = applyMult(atkStat, isPhysical ? ITEM_ATK_MOD.get(atkItem) : ITEM_SPA_MOD.get(atkItem));
        defStat = applyMult(defStat, isPhysical ? ITEM_DEF_MOD.get(defItem) : ITEM_SPD_MOD.get(defItem));

        // ── Abilities ─────────────────────────────────────────────────
        String atkAbility = req.attackerAbility() != null ? req.attackerAbility().toLowerCase() : "";
        String defAbility = req.defenderAbility() != null ? req.defenderAbility().toLowerCase() : "";
        String atkStatus  = req.attackerStatus()  != null ? req.attackerStatus().toLowerCase()  : "none";
        String defStatus  = req.defenderStatus()  != null ? req.defenderStatus().toLowerCase()  : "none";

        if (isPhysical) {
            if (Set.of("huge-power","pure-power").contains(atkAbility)) atkStat = (int)(atkStat * 2);
            if ("hustle".equals(atkAbility))      atkStat = (int)(atkStat * 1.5);
            if ("guts".equals(atkAbility) && !"none".equals(atkStatus)) atkStat = (int)(atkStat * 1.5);
            if ("marvel-scale".equals(defAbility) && !"none".equals(defStatus)) defStat = (int)(defStat * 1.5);
            if ("fur-coat".equals(defAbility))    defStat = (int)(defStat * 2);
        } else {
            if ("ice-scales".equals(defAbility))  defStat = (int)(defStat * 2);
        }

        // Weather stat boosts
        String weather = req.weather() != null ? req.weather().toLowerCase() : "none";
        List<String> defTypes = pokemonTypes(defender);
        if ("sand".equals(weather) && !isPhysical && defTypes.contains("rock"))  defStat = (int)(defStat * 1.5);
        if ("snow".equals(weather) && isPhysical  && defTypes.contains("ice"))   defStat = (int)(defStat * 1.5);

        // Burn penalty
        double burnPenalty = (isPhysical && "burn".equals(atkStatus) && !"guts".equals(atkAbility)) ? 0.5 : 1.0;

        // ── Base damage (Gen 5+ formula) ──────────────────────────────
        int levelFactor = (int) Math.floor(2.0 * req.attackerLevel() / 5) + 2;
        int baseDamage  = (int) Math.floor((double) Math.floor((double) levelFactor * power * atkStat / defStat) / 50) + 2;

        // ── STAB ──────────────────────────────────────────────────────
        List<String> atkTypes = pokemonTypes(attacker);
        String moveType = move.path("type").path("name").asText("normal");
        double stab = atkTypes.contains(moveType) ? 1.5 : 1.0;
        if (Set.of("protean","libero").contains(atkAbility) && stab == 1.0) stab = 1.5;
        if ("adaptability".equals(atkAbility) && stab >= 1.5) stab = 2.0;

        // ── Type effectiveness ─────────────────────────────────────────
        double effectiveness = typeEffectiveness(moveType, defTypes);

        // Ability-based immunity / modifications
        if ("levitate".equals(defAbility) && "ground".equals(moveType)) effectiveness = 0;
        if ("flash-fire".equals(defAbility) && "fire".equals(moveType)) effectiveness = 0;
        if (Set.of("water-absorb","storm-drain").contains(defAbility) && "water".equals(moveType)) effectiveness = 0;
        if (Set.of("volt-absorb","lightning-rod","motor-drive").contains(defAbility) && "electric".equals(moveType)) effectiveness = 0;
        if ("sap-sipper".equals(defAbility) && "grass".equals(moveType)) effectiveness = 0;
        if ("thick-fat".equals(defAbility) && Set.of("fire","ice").contains(moveType)) effectiveness *= 0.5;
        if ("dry-skin".equals(defAbility) && "water".equals(moveType)) effectiveness = 0;
        if ("dry-skin".equals(defAbility) && "fire".equals(moveType)) effectiveness *= 1.25;
        if ("wonder-guard".equals(defAbility) && effectiveness <= 1) effectiveness = 0;
        if ("bulletproof".equals(defAbility) && BULLET_MOVES.contains(req.moveName())) effectiveness = 0;

        // ── Critical ──────────────────────────────────────────────────
        double critMod = req.isCritical() ? ("sniper".equals(atkAbility) ? 2.25 : 1.5) : 1.0;

        // ── Item damage mods ──────────────────────────────────────────
        double itemDamageMod = 1.0;
        itemDamageMod = applyDbl(itemDamageMod, ITEM_DAMAGE_MOD.get(atkItem));
        if (isPhysical)  itemDamageMod = applyDbl(itemDamageMod, ITEM_PHYSICAL_MOD.get(atkItem));
        else             itemDamageMod = applyDbl(itemDamageMod, ITEM_SPECIAL_MOD.get(atkItem));
        if (effectiveness > 1) itemDamageMod = applyDbl(itemDamageMod, ITEM_SUPEREFF_MOD.get(atkItem));

        // ── Ability damage mods ───────────────────────────────────────
        double abilityMod = 1.0;
        if ("technician".equals(atkAbility) && power <= 60) abilityMod *= 1.5;
        if ("tinted-lens".equals(atkAbility) && effectiveness > 0 && effectiveness < 1) abilityMod *= 2;
        boolean hasSecondary = move.path("meta").path("ailment").path("name").asText("none").equals("none") == false
            || move.path("meta").path("flinch_chance").asInt(0) > 0
            || move.path("meta").path("stat_chance").asInt(0) > 0;
        if ("sheer-force".equals(atkAbility) && hasSecondary) abilityMod *= 1.3;
        if ("iron-fist".equals(atkAbility) && PUNCH_MOVES.contains(req.moveName())) abilityMod *= 1.2;
        if ("strong-jaw".equals(atkAbility) && BITE_MOVES.contains(req.moveName())) abilityMod *= 1.5;
        if ("mega-launcher".equals(atkAbility) && PULSE_MOVES.contains(req.moveName())) abilityMod *= 1.5;
        if ("reckless".equals(atkAbility) && move.path("meta").path("drain").asInt(0) < 0) abilityMod *= 1.2;
        if ("steelworker".equals(atkAbility) && "steel".equals(moveType)) abilityMod *= 1.5;
        if ("neuroforce".equals(atkAbility) && effectiveness > 1) abilityMod *= 1.25;
        if ("dark-aura".equals(atkAbility)  && "dark".equals(moveType))  abilityMod *= 1.33;
        if ("fairy-aura".equals(atkAbility) && "fairy".equals(moveType)) abilityMod *= 1.33;
        if ("heatproof".equals(defAbility)  && "fire".equals(moveType))  abilityMod *= 0.5;
        if ("fluffy".equals(defAbility)     && "fire".equals(moveType))  abilityMod *= 2;
        if (Set.of("multiscale","shadow-shield").contains(defAbility))   abilityMod *= 0.5;
        if (Set.of("filter","solid-rock","prism-armor").contains(defAbility) && effectiveness > 1) abilityMod *= 0.75;

        // ── Weather damage modifier ────────────────────────────────────
        double weatherMod = 1.0;
        if ("sun".equals(weather)  && "fire".equals(moveType))  weatherMod *= 1.5;
        if ("sun".equals(weather)  && "water".equals(moveType)) weatherMod *= 0.5;
        if ("rain".equals(weather) && "water".equals(moveType)) weatherMod *= 1.5;
        if ("rain".equals(weather) && "fire".equals(moveType))  weatherMod *= 0.5;

        // ── Terrain modifier ──────────────────────────────────────────
        String terrain = req.terrain() != null ? req.terrain().toLowerCase() : "none";
        double terrainMod = 1.0;
        if ("electric".equals(terrain) && "electric".equals(moveType)) terrainMod *= 1.3;
        if ("grassy".equals(terrain)   && "grass".equals(moveType))    terrainMod *= 1.3;
        if ("psychic".equals(terrain)  && "psychic".equals(moveType))  terrainMod *= 1.3;
        if ("misty".equals(terrain)    && "dragon".equals(moveType))   terrainMod *= 0.5;

        // ── Final damage ──────────────────────────────────────────────
        double modifier = stab * effectiveness * critMod * itemDamageMod * burnPenalty * abilityMod * weatherMod * terrainMod;
        int maxDmg = (int) Math.floor(baseDamage * modifier);
        int minDmg = (int) Math.floor(baseDamage * modifier * 0.85);

        double minPct = defHp > 0 ? (minDmg * 100.0 / defHp) : 0;
        double maxPct = defHp > 0 ? (maxDmg * 100.0 / defHp) : 0;

        String effLabel = effectivenessLabel(effectiveness);
        String koLabel  = koLabel(minPct, maxPct);

        return new DamageCalcResponse(minDmg, maxDmg,
            round2(minPct), round2(maxPct),
            defHp, effLabel, koLabel);
    }

    // ── Stat helpers ─────────────────────────────────────────────────

    private int calcBattleStat(int base, int iv, int ev, int level, double nature) {
        return (int) Math.floor((Math.floor((2.0 * base + iv) * level / 100.0) + 5 + ev) * nature);
    }

    private int calcHpStat(int base, int iv, int ev, int level) {
        if (base == 1) return 1; // Shedinja
        return (int) Math.floor((2.0 * base + iv) * level / 100.0) + level + 10 + ev;
    }

    private double stageMult(int stage) {
        return stage >= 0 ? (2.0 + stage) / 2.0 : 2.0 / (2.0 - stage);
    }

    // ── Nature helpers ────────────────────────────────────────────────

    private static final Map<String, String[]> NATURE_MAP = buildNatureMap();

    private double getNatureMult(String natureName, String statName) {
        if (natureName == null || "hp".equals(statName)) return 1.0;
        String[] plusMinus = NATURE_MAP.get(natureName.toLowerCase());
        if (plusMinus == null) return 1.0;
        if (statName.equals(plusMinus[0])) return 1.1;
        if (statName.equals(plusMinus[1])) return 0.9;
        return 1.0;
    }

    // ── PokeAPI helpers ───────────────────────────────────────────────

    private int baseStat(JsonNode pokemon, String statName) {
        for (JsonNode s : pokemon.path("stats")) {
            if (statName.equals(s.path("stat").path("name").asText())) {
                return s.path("base_stat").asInt(50);
            }
        }
        return 50;
    }

    private List<String> pokemonTypes(JsonNode pokemon) {
        List<String> types = new ArrayList<>();
        for (JsonNode t : pokemon.path("types")) {
            types.add(t.path("type").path("name").asText());
        }
        return types;
    }

    // ── DTO → int helpers ─────────────────────────────────────────────

    private int statFromDto(StatSetDto s, String name) {
        return switch (name) {
            case "hp"              -> s.hp();
            case "attack"         -> s.attack();
            case "defense"        -> s.defense();
            case "special-attack" -> s.specialAttack();
            case "special-defense"-> s.specialDefense();
            case "speed"          -> s.speed();
            default               -> 0;
        };
    }

    private int stageFromDto(StatSetDto s, String name) {
        return statFromDto(s, name); // stages reuse the same DTO
    }

    // ── Type effectiveness ────────────────────────────────────────────

    private double typeEffectiveness(String atkType, List<String> defTypes) {
        double mult = 1.0;
        Map<String, Double> row = TYPE_EFF.getOrDefault(atkType, Map.of());
        for (String def : defTypes) {
            mult *= row.getOrDefault(def, 1.0);
        }
        return mult;
    }

    // ── Label helpers ─────────────────────────────────────────────────

    private String effectivenessLabel(double eff) {
        if (eff == 0)   return "No effect";
        if (eff < 1)    return "Not very effective…";
        if (eff > 1)    return "Super effective!";
        return "Normal effectiveness";
    }

    private String koLabel(double minPct, double maxPct) {
        if (maxPct >= 100) {
            if (minPct >= 100) return "Guaranteed OHKO";
            return "Possible OHKO";
        }
        if (maxPct >= 50) return "2HKO";
        if (maxPct >= 34) return "3HKO";
        if (maxPct >= 25) return "4HKO";
        return "5HKO+";
    }

    // ── Math helpers ─────────────────────────────────────────────────

    private int applyMult(int stat, Double mult) {
        return mult != null ? (int) Math.floor(stat * mult) : stat;
    }

    private double applyDbl(double base, Double mult) {
        return mult != null ? base * mult : base;
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    // ── Static init helpers ────────────────────────────────────────────

    private static Map<String, Map<String, Double>> buildTypeEff() {
        Map<String, Map<String, Double>> m = new HashMap<>();
        // Only rows relevant to damage output included (immune = 0, not-very = 0.5, super = 2)
        m.put("normal",   Map.of("rock", 0.5, "ghost", 0.0, "steel", 0.5));
        m.put("fire",     Map.of("fire", 0.5, "water", 0.5, "grass", 2.0, "ice", 2.0, "bug", 2.0, "rock", 0.5, "dragon", 0.5, "steel", 2.0));
        m.put("water",    Map.of("fire", 2.0, "water", 0.5, "grass", 0.5, "ground", 2.0, "rock", 2.0, "dragon", 0.5));
        m.put("electric", Map.of("water", 2.0, "electric", 0.5, "grass", 0.5, "ground", 0.0, "flying", 2.0, "dragon", 0.5));
        m.put("grass",    Map.of("fire", 0.5, "water", 2.0, "grass", 0.5, "poison", 0.5, "ground", 2.0, "flying", 0.5, "bug", 0.5, "rock", 2.0, "dragon", 0.5, "steel", 0.5));
        m.put("ice",      Map.of("fire", 0.5, "water", 0.5, "grass", 2.0, "ice", 0.5, "ground", 2.0, "flying", 2.0, "dragon", 2.0, "steel", 0.5));
        m.put("fighting", Map.ofEntries(Map.entry("normal", 2.0), Map.entry("ice", 2.0), Map.entry("poison", 0.5), Map.entry("flying", 0.5), Map.entry("psychic", 0.5), Map.entry("bug", 0.5), Map.entry("rock", 2.0), Map.entry("ghost", 0.0), Map.entry("dark", 2.0), Map.entry("steel", 2.0), Map.entry("fairy", 0.5)));
        m.put("poison",   Map.of("grass", 2.0, "poison", 0.5, "ground", 0.5, "rock", 0.5, "ghost", 0.5, "steel", 0.0, "fairy", 2.0));
        m.put("ground",   Map.of("fire", 2.0, "electric", 2.0, "grass", 0.5, "poison", 2.0, "flying", 0.0, "bug", 0.5, "rock", 2.0, "steel", 2.0));
        m.put("flying",   Map.of("electric", 0.5, "grass", 2.0, "fighting", 2.0, "bug", 2.0, "rock", 0.5, "steel", 0.5));
        m.put("psychic",  Map.of("fighting", 2.0, "poison", 2.0, "psychic", 0.5, "dark", 0.0, "steel", 0.5));
        m.put("bug",      Map.of("fire", 0.5, "grass", 2.0, "fighting", 0.5, "poison", 0.5, "flying", 0.5, "psychic", 2.0, "ghost", 0.5, "dark", 2.0, "steel", 0.5, "fairy", 0.5));
        m.put("rock",     Map.of("fire", 2.0, "ice", 2.0, "fighting", 0.5, "ground", 0.5, "flying", 2.0, "bug", 2.0, "steel", 0.5));
        m.put("ghost",    Map.of("normal", 0.0, "psychic", 2.0, "ghost", 2.0, "dark", 0.5));
        m.put("dragon",   Map.of("dragon", 2.0, "steel", 0.5, "fairy", 0.0));
        m.put("dark",     Map.of("fighting", 0.5, "psychic", 2.0, "ghost", 2.0, "dark", 0.5, "fairy", 0.5));
        m.put("steel",    Map.of("fire", 0.5, "water", 0.5, "electric", 0.5, "ice", 2.0, "rock", 2.0, "steel", 0.5, "fairy", 2.0));
        m.put("fairy",    Map.of("fire", 0.5, "fighting", 2.0, "poison", 0.5, "dragon", 2.0, "dark", 2.0, "steel", 0.5));
        return Collections.unmodifiableMap(m);
    }

    private static Map<String, String[]> buildNatureMap() {
        // [plus stat, minus stat] using PokeAPI stat names
        return Map.ofEntries(
            Map.entry("lonely",  new String[]{"attack",          "defense"}),
            Map.entry("brave",   new String[]{"attack",          "speed"}),
            Map.entry("adamant", new String[]{"attack",          "special-attack"}),
            Map.entry("naughty", new String[]{"attack",          "special-defense"}),
            Map.entry("bold",    new String[]{"defense",         "attack"}),
            Map.entry("relaxed", new String[]{"defense",         "speed"}),
            Map.entry("impish",  new String[]{"defense",         "special-attack"}),
            Map.entry("lax",     new String[]{"defense",         "special-defense"}),
            Map.entry("timid",   new String[]{"speed",           "attack"}),
            Map.entry("hasty",   new String[]{"speed",           "defense"}),
            Map.entry("jolly",   new String[]{"speed",           "special-attack"}),
            Map.entry("naive",   new String[]{"speed",           "special-defense"}),
            Map.entry("modest",  new String[]{"special-attack",  "attack"}),
            Map.entry("mild",    new String[]{"special-attack",  "defense"}),
            Map.entry("quiet",   new String[]{"special-attack",  "speed"}),
            Map.entry("rash",    new String[]{"special-attack",  "special-defense"}),
            Map.entry("calm",    new String[]{"special-defense", "attack"}),
            Map.entry("gentle",  new String[]{"special-defense", "defense"}),
            Map.entry("sassy",   new String[]{"special-defense", "speed"}),
            Map.entry("careful", new String[]{"special-defense", "special-attack"})
        );
    }
}
