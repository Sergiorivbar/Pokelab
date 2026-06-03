package com.pokedex.api.dto;

/**
 * Battle-calculator request.
 * All numeric parameters mirror the TypeScript DamageCalcParams interface.
 */
public record DamageCalcRequest(
    // Attacker
    int    attackerPokemonId,
    int    defenderPokemonId,
    String moveName,

    // Levels
    int    attackerLevel,
    int    defenderLevel,

    // Natures (PokeAPI slug, e.g. "adamant")
    String attackerNature,
    String defenderNature,

    // EVs (0-252 each, max 510 total)
    StatSetDto attackerEvs,
    StatSetDto defenderEvs,

    // IVs (0-31)
    StatSetDto attackerIvs,
    StatSetDto defenderIvs,

    // Stat stages (-6 to +6)
    StatSetDto attackerStages,
    StatSetDto defenderStages,

    // Items / abilities (PokeAPI slugs)
    String attackerItem,
    String defenderItem,
    String attackerAbility,
    String defenderAbility,

    // Conditions
    boolean isCritical,
    String  weather,   // "none"|"sun"|"rain"|"sand"|"snow"
    String  terrain,   // "none"|"electric"|"grassy"|"psychic"|"misty"
    String  attackerStatus,  // "none"|"burn"|"paralysis"|"sleep"|"freeze"|"poison"
    String  defenderStatus
) {
    public record StatSetDto(
        int hp,
        int attack,
        int defense,
        int specialAttack,
        int specialDefense,
        int speed
    ) {}
}
