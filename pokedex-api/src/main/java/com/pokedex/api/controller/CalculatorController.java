package com.pokedex.api.controller;

import com.pokedex.api.dto.DamageCalcRequest;
import com.pokedex.api.dto.DamageCalcResponse;
import com.pokedex.api.service.DamageCalcService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/calculator")
@RequiredArgsConstructor
public class CalculatorController {

    private final DamageCalcService calcService;

    /**
     * POST /api/calculator/damage
     * Requires authentication.
     * Request body: DamageCalcRequest JSON
     */
    @PostMapping("/damage")
    public ResponseEntity<DamageCalcResponse> calculateDamage(
            @RequestBody DamageCalcRequest req) {
        return ResponseEntity.ok(calcService.calculate(req));
    }
}
