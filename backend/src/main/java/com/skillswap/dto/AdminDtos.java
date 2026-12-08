package com.skillswap.dto;

import com.skillswap.entity.ReportStatus;
import com.skillswap.entity.UserStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class AdminDtos {
    private AdminDtos() {}

    public record AdminUser(Long id, String fullName, String email, String role, String status, Instant createdAt) {}

    public record AdminDashboard(long totalStudents, long totalSkills, long totalExchangeRequests, long activeSessions,
                                 long openReports, List<AdminUser> recentUsers) {}

    public record UpdateUserStatusRequest(@NotNull(message = "status is required") UserStatus status) {}

    public record UpdateReportRequest(@NotNull(message = "status is required") ReportStatus status,
                                      @Size(max = 500) String adminNote) {}
}
