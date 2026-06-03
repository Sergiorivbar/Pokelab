package com.pokedex.api.service;

import com.pokedex.api.dto.ProfileDto;
import com.pokedex.api.entity.AppUser;
import com.pokedex.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;

    private AppUser currentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found"));
    }

    @Transactional(readOnly = true)
    public ProfileDto getProfile() {
        AppUser user = currentUser();
        return new ProfileDto(
                user.getGradientId() != null ? user.getGradientId() : "blue-purple",
                user.getBio() != null ? user.getBio() : "",
                user.getAvatarImg() != null ? user.getAvatarImg() : ""
        );
    }

    @Transactional
    public ProfileDto updateProfile(ProfileDto req) {
        AppUser user = currentUser();
        user.setGradientId(req.gradientId());
        user.setBio(req.bio());
        user.setAvatarImg(req.avatarImg());
        userRepository.save(user);

        return new ProfileDto(
                user.getGradientId(),
                user.getBio(),
                user.getAvatarImg()
        );
    }
}
