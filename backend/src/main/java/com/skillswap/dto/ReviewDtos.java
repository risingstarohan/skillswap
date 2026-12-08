package com.skillswap.dto;

import com.skillswap.dto.CommonDtos.UserSummary;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Map;

public final class ReviewDtos {
    private ReviewDtos() {}

    public record CreateReviewRequest(
            @NotNull(message = "sessionId is required") Long sessionId,
            @NotNull(message = "rating is required") @Min(value = 1, message = "Rating must be between 1 and 5")
            @Max(value = 5, message = "Rating must be between 1 and 5") Integer rating,
            @Size(max = 1000, message = "Comment must be at most 1000 characters") String comment) {}

    public record ReviewDto(Long id, Long sessionId, UserSummary reviewer, UserSummary reviewee, int rating, String comment,
                            Instant createdAt) {}

    public record ReviewSummaryDto(double average, long count, Map<String, Long> distribution) {}
}
