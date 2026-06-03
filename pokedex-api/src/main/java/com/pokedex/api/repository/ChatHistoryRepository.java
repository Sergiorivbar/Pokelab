package com.pokedex.api.repository;

import com.pokedex.api.entity.ChatHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {
    List<ChatHistory> findByUserIdOrderByCreatedAtAsc(Long userId, Pageable pageable);
    void deleteByUserId(Long userId);
}
