package com.pokedex.api.dto;

public record PokedleStatsResponse(
    Long userId,
    String username,
    int currentStreak,
    int bestStreak,
    int totalWins,
    int totalGames,
    String lastWinDate
) {}
