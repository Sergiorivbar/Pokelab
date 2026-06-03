package com.pokedex.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TeamRequest(
    @NotBlank String name,
    @NotNull  String membersJson,   // raw JSON array validated at service level
    String format
) {}
