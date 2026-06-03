package com.pokedex.api.dto;

import jakarta.validation.constraints.NotNull;

public record PokedleResultRequest(
    @NotNull Boolean won,
    @NotNull String dateKey
) {}
