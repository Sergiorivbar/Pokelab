package com.pokedex.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record ChatRequest(
    @NotNull List<ChatMessageDto> messages,
    @NotBlank String lang   // "en" | "es" | "fr" | "ja"
) {
    public record ChatMessageDto(
        @NotBlank String role,    // "user" | "assistant" | "system"
        @NotBlank String content
    ) {}
}
