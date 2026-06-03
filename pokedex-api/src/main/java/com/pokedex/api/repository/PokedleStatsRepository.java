package com.pokedex.api.repository;

import com.pokedex.api.entity.PokedleStats;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PokedleStatsRepository extends JpaRepository<PokedleStats, Long> {
    Optional<PokedleStats> findByUserId(Long userId);
}
