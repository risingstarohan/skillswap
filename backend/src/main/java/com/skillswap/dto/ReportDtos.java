package com.skillswap.dto;

import com.skillswap.dto.CommonDtos.UserSummary;
import com.skillswap.entity.ReportType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ReportDtos {
    private ReportDtos() {}

    public record CreateReportRequest(Long reportedId, Long sessionId,
                                      @NotNull(message = "type is required") ReportType type,
                                      @NotBlank(message = "Reason is required") @Size(max = 500, message = "Reason must be at most 500 characters") String reason) {}

    public record CreateReportResponse(Long id, String status) {}

    public record AdminReportDto(Long id, UserSummary reporter, UserSummary reported, String type, String reason,
                                 String status, String adminNote, Instant createdAt) {}
}
