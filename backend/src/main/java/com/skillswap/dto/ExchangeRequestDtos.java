package com.skillswap.dto;

import com.skillswap.dto.CommonDtos.SkillRef;
import com.skillswap.dto.CommonDtos.UserSummary;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ExchangeRequestDtos {
    private ExchangeRequestDtos() {}

    public record CreateExchangeRequest(
            @NotNull(message = "receiverId is required") Long receiverId,
            @NotNull(message = "offeredSkillId is required") Long offeredSkillId,
            @NotNull(message = "wantedSkillId is required") Long wantedSkillId,
            @Size(max = 500, message = "Message must be at most 500 characters") String message) {}

    public record ExchangeRequestDto(Long id, UserSummary sender, UserSummary receiver, SkillRef offeredSkill,
                                     SkillRef wantedSkill, String message, String status, Instant createdAt) {}
}
