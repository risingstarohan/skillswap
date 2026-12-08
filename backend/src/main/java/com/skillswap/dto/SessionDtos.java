package com.skillswap.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.skillswap.dto.CommonDtos.UserSummary;
import com.skillswap.entity.SessionMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class SessionDtos {
    private SessionDtos() {}

    /** Body for POST /sessions and PUT /sessions/{id}. Times are local date-times, no zone. */
    public record SessionRequest(
            @NotNull(message = "exchangeRequestId is required") Long exchangeRequestId,
            @NotBlank(message = "Title is required") @Size(max = 150) String title,
            @NotNull(message = "scheduledStart is required") LocalDateTime scheduledStart,
            @NotNull(message = "scheduledEnd is required") LocalDateTime scheduledEnd,
            @NotNull(message = "mode is required") SessionMode mode,
            @Size(max = 255) String meetingLink,
            @Size(max = 500) String description) {}

    public record SessionDto(Long id, Long exchangeRequestId, String title,
                             @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime scheduledStart,
                             @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime scheduledEnd,
                             String mode, String meetingLink, String status, UserSummary proposedBy, UserSummary partner,
                             String skillSummary, boolean canReview, boolean reviewed,
                             String meetingRoomId,
                             @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime startedAt,
                             @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime completedAt,
                             String description,
                             boolean isHost) {}

    public record JoinSessionResponse(
            Long sessionId,
            String roomName,
            String domain,
            String title,
            String displayName,
            String role,
            boolean isHost,
            String status) {}
}
