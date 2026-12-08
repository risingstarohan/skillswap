package com.skillswap.dto;

import com.skillswap.dto.CommonDtos.UserSkill;
import com.skillswap.entity.Priority;
import com.skillswap.entity.SkillLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class SkillDtos {
    private SkillDtos() {}

    /** Skill catalogue item; {@code teacherCount} = number of students teaching it. */
    public record SkillDto(Long id, String name, String category, String description, String icon, int teacherCount) {}

    public record SkillRequest(
            @NotBlank(message = "Name is required") @Size(max = 100) String name,
            @NotBlank(message = "Category is required") @Size(max = 50) String category,
            @Size(max = 255) String description,
            @Size(max = 50) String icon) {}

    public record MySkillsResponse(List<UserSkill> teach, List<UserSkill> learn) {}

    public record AddTeachSkillRequest(@NotNull(message = "skillId is required") Long skillId,
                                       @NotNull(message = "level is required") SkillLevel level) {}

    public record AddLearnSkillRequest(@NotNull(message = "skillId is required") Long skillId,
                                       @NotNull(message = "priority is required") Priority priority) {}

    public record UpdateTeachSkillRequest(@NotNull(message = "level is required") SkillLevel level) {}

    public record UpdateLearnSkillRequest(@NotNull(message = "priority is required") Priority priority) {}
}
