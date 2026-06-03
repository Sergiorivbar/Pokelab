package com.pokedex.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

/**
 * Thin wrapper around PokeAPI v2.
 * All responses are cached in-memory to avoid repeat network calls.
 */
@Service
@RequiredArgsConstructor
public class PokeApiClient {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private static final String BASE = "https://pokeapi.co/api/v2";

    @Cacheable("pokeapi-pokemon")
    public JsonNode getPokemon(int id) {
        String json = restTemplate.getForObject(BASE + "/pokemon/" + id, String.class);
        return parse(json);
    }

    @Cacheable("pokeapi-move")
    public JsonNode getMove(String name) {
        String json = restTemplate.getForObject(BASE + "/move/" + name, String.class);
        return parse(json);
    }

    // ── helper ────────────────────────────────────────────────────────
    private JsonNode parse(String json) {
        try {
            return objectMapper.readTree(json);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to parse PokeAPI response", e);
        }
    }
}
