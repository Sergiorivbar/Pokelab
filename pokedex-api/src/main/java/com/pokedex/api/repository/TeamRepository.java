package com.pokedex.api.repository;

import com.pokedex.api.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TeamRepository extends JpaRepository<Team, Long> {
    List<Team> findByUserIdOrderByUpdatedAtDesc(Long userId);
    Optional<Team> findByIdAndUserId(Long id, Long userId);
}
