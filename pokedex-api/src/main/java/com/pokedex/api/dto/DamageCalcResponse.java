package com.pokedex.api.dto;

public record DamageCalcResponse(
    int    minDamage,
    int    maxDamage,
    double minPercent,
    double maxPercent,
    int    defenderHp,
    String effectivenessLabel,   // "Super effective!", "Not very effective…", etc.
    String koLabel               // "Guaranteed OHKO", "2HKO", etc.
) {}
