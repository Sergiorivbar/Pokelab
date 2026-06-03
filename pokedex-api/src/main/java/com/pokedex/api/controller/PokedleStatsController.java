package com.pokedex.api.controller;

import com.pokedex.api.dto.PokedleResultRequest;
import com.pokedex.api.dto.PokedleStatsResponse;
import com.pokedex.api.service.PokedleStatsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pokedle")
@RequiredArgsConstructor
public class PokedleStatsController {

    private final PokedleStatsService statsService;

    /** GET /api/pokedle/stats – get current user's Pokédle stats */
    @GetMapping("/stats")
    public ResponseEntity<PokedleStatsResponse> getStats() {
        return ResponseEntity.ok(statsService.getStats());
    }

    /** POST /api/pokedle/result – report a win or loss for today */
    @PostMapping("/result")
    public ResponseEntity<PokedleStatsResponse> reportResult(
            @Valid @RequestBody PokedleResultRequest req) {
        return ResponseEntity.ok(statsService.reportResult(req));
    }
}
