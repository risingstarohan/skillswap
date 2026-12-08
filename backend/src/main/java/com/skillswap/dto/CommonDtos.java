package com.skillswap.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.Map;

/** Shapes shared by many endpoints (see docs/API_CONTRACT.md "Shared shapes"). */
public final class CommonDtos {
    private CommonDtos() {}

    public record UserSummary(Long id, String fullName, String college, String department, Integer yearOfStudy,
                              String profilePictureUrl, double averageRating) {}

    public record SkillRef(Long id, String name) {}

    public record UserSkill(Long id, Long skillId, String name, String category, String level, String priority) {}

    public record NotificationDto(Long id, String type, String title, String message, boolean read, Instant createdAt) {}

    /** Error body returned for every non-2xx response; {@code errors} only present for validation failures. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ErrorResponse(Instant timestamp, int status, String message, Map<String, String> errors) {}

    public record CountResponse(long count) {}

    public record UpdatedResponse(long updated) {}
}
