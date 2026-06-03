package com.pokedex.api.controller;

import com.pokedex.api.dto.ChatRequest;
import com.pokedex.api.dto.ChatResponse;
import com.pokedex.api.service.SlowpokeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/slowpoke")
@RequiredArgsConstructor
public class SlowpokeController {

    private final SlowpokeService slowpokeService;

    /**
     * POST /api/slowpoke/chat
     * Accepts messages + language, proxies to AI provider and persists history for logged-in users.
     * Works with or without authentication.
     */
    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest req) {
        return ResponseEntity.ok(slowpokeService.chat(req));
    }

    @GetMapping("/history")
    public ResponseEntity<java.util.List<ChatRequest.ChatMessageDto>> getHistory() {
        return ResponseEntity.ok(slowpokeService.getHistory());
    }

    /**
     * DELETE /api/slowpoke/history
     * Clears chat history for the authenticated user.
     */
    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory() {
        slowpokeService.clearHistory();
        return ResponseEntity.noContent().build();
    }
}
