package com.pokedex.api.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pokedex.api.dto.TeamRequest;
import com.pokedex.api.dto.TeamResponse;
import com.pokedex.api.entity.AppUser;
import com.pokedex.api.entity.Team;
import com.pokedex.api.repository.TeamRepository;
import com.pokedex.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;
    private final ObjectMapper   objectMapper;

    // ── helpers ──────────────────────────────────────────────────────

    private AppUser currentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found"));
    }

    private TeamResponse toDto(Team team) {
        return new TeamResponse(
                team.getId(), team.getUser().getId(), team.getUser().getUsername(), team.getName(), team.getFormat(), team.getMembersJson(),
                team.getCreatedAt() != null ? team.getCreatedAt().toString() : null,
                team.getUpdatedAt() != null ? team.getUpdatedAt().toString() : null);
    }

    private void validateMembersJson(String json) {
        try {
            var node = objectMapper.readTree(json);
            if (!node.isArray()) throw new IllegalArgumentException("membersJson must be a JSON array");
            if (node.size() > 6)  throw new IllegalArgumentException("A team can have at most 6 members");
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            throw new IllegalArgumentException("membersJson is not valid JSON");
        }
    }

    // ── CRUD ─────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<TeamResponse> getMyTeams() {
        AppUser user = currentUser();
        return teamRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public TeamResponse getTeam(Long id) {
        AppUser user = currentUser();
        Team team = teamRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Team not found"));
        return toDto(team);
    }

    @Transactional
    public TeamResponse createTeam(TeamRequest req) {
        validateMembersJson(req.membersJson());
        AppUser user = currentUser();

        Team team = Team.builder()
                .user(user)
                .name(req.name())
                .format(req.format())
                .membersJson(req.membersJson())
                .build();

        return toDto(teamRepository.save(team));
    }

    @Transactional
    public TeamResponse updateTeam(Long id, TeamRequest req) {
        validateMembersJson(req.membersJson());
        AppUser user = currentUser();

        Team team = teamRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Team not found"));

        team.setName(req.name());
        team.setFormat(req.format());
        team.setMembersJson(req.membersJson());
        return toDto(teamRepository.save(team));
    }

    @Transactional
    public void deleteTeam(Long id) {
        AppUser user = currentUser();
        Team team = teamRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Team not found"));
        teamRepository.delete(team);
    }
}
