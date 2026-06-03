package com.pokedex.api.service;

import com.pokedex.api.dto.PokedleResultRequest;
import com.pokedex.api.dto.PokedleStatsResponse;
import com.pokedex.api.entity.AppUser;
import com.pokedex.api.entity.PokedleStats;
import com.pokedex.api.repository.PokedleStatsRepository;
import com.pokedex.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class PokedleStatsService {

    private final PokedleStatsRepository statsRepo;
    private final UserRepository userRepo;

    private AppUser currentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found"));
    }

    private PokedleStatsResponse toDto(PokedleStats s) {
        return new PokedleStatsResponse(
                s.getUser().getId(), s.getUser().getUsername(),
                s.getCurrentStreak(), s.getBestStreak(),
                s.getTotalWins(), s.getTotalGames(),
                s.getLastWinDate());
    }

    @Transactional(readOnly = true)
    public PokedleStatsResponse getStats() {
        AppUser user = currentUser();
        return statsRepo.findByUserId(user.getId())
                .map(this::toDto)
                .orElse(new PokedleStatsResponse(user.getId(), user.getUsername(), 0, 0, 0, 0, null));
    }

    @Transactional
    public PokedleStatsResponse reportResult(PokedleResultRequest req) {
        AppUser user = currentUser();
        PokedleStats stats = statsRepo.findByUserId(user.getId())
                .orElseGet(() -> PokedleStats.builder()
                        .user(user)
                        .currentStreak(0).bestStreak(0)
                        .totalWins(0).totalGames(0)
                        .build());

        String dateKey = req.dateKey();

        // Prevent double-reporting for the same day
        if (dateKey.equals(stats.getLastWinDate())) {
            return toDto(stats);
        }

        stats.setTotalGames(stats.getTotalGames() + 1);

        if (req.won()) {
            stats.setTotalWins(stats.getTotalWins() + 1);

            // Check if yesterday was the last win to continue streak
            String yesterday = yesterdayKey(dateKey);
            if (yesterday.equals(stats.getLastWinDate())) {
                stats.setCurrentStreak(stats.getCurrentStreak() + 1);
            } else {
                stats.setCurrentStreak(1);
            }
            stats.setBestStreak(Math.max(stats.getCurrentStreak(), stats.getBestStreak()));
            stats.setLastWinDate(dateKey);
        } else {
            stats.setCurrentStreak(0);
        }

        statsRepo.save(stats);
        return toDto(stats);
    }

    /** Given "2026-4-17", return "2026-4-16" */
    private String yesterdayKey(String dateKey) {
        // Parse the key format "YYYY-M-D"
        String[] parts = dateKey.split("-");
        LocalDate date = LocalDate.of(
                Integer.parseInt(parts[0]),
                Integer.parseInt(parts[1]),
                Integer.parseInt(parts[2]));
        LocalDate yesterday = date.minusDays(1);
        return yesterday.getYear() + "-" + yesterday.getMonthValue() + "-" + yesterday.getDayOfMonth();
    }
}
