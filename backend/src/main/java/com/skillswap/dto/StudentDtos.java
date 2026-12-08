package com.skillswap.dto;

import com.skillswap.dto.CommonDtos.UserSkill;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class StudentDtos {
    private StudentDtos() {
    }

    public record StudentDto(Long id, String fullName, String email, String college, String department,
            Integer yearOfStudy,
            String bio, String profilePictureUrl, String location, String availability,
            double averageRating, int reviewCount, int completedExchanges,
            List<UserSkill> teachSkills, List<UserSkill> learnSkills) {
    }

    public record UpdateStudentRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100) String fullName,
            @Size(max = 150) String college,
            @Size(max = 100) String department,
            Integer yearOfStudy,
            String bio,
            @Size(max = 500) String profilePictureUrl,
            @Size(max = 100) String location,
            @Size(max = 100) String availability) {
    }
}
