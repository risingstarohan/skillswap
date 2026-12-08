package com.skillswap.dto;

import com.skillswap.dto.CommonDtos.NotificationDto;

import java.util.List;

public final class DashboardDtos {
    private DashboardDtos() {}

    public record StudentDashboard(long totalSkills, long pendingRequests, long upcomingSessions, double averageRating,
                                   List<NotificationDto> recentActivity) {}
}
