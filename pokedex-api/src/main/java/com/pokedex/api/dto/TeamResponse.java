package com.pokedex.api.dto;

public record TeamResponse(
    Long           id,
    Long           userId,
    String         username,
    String         name,
    String         format,
    String         membersJson,
    String         createdAt,
    String         updatedAt
) {}
