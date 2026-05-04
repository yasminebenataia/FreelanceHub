package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.dto.FreelanceProfileRequest;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.FreelanceProfileRepository;
import com.freelance.freelanceProject.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FreelanceService {

    private final FreelanceProfileRepository profileRepository;
    private final UserRepository userRepository;

    public FreelanceProfile saveProfile(FreelanceProfileRequest req) {
        User user = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        FreelanceProfile profile = profileRepository.findByUserId(user.getId())
                .orElse(FreelanceProfile.builder().user(user).build());

        profile.setSkills(req.getSkills());
        profile.setExperienceLevel(req.getExperienceLevel());
        profile.setMainDomain(req.getMainDomain());
        profile.setAvailability(req.getAvailability());
        profile.setWorkMode(req.getWorkMode());
        profile.setTjm(req.getTjm());
        profile.setProjectTypes(req.getProjectTypes());
        profile.setMissionDuration(req.getMissionDuration());
        profile.setBio(req.getBio());

        return profileRepository.save(profile);
    }
}