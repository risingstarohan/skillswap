package com.skillswap.service;

import com.skillswap.dto.DashboardDtos.StudentDashboard;
import com.skillswap.entity.RequestStatus;
import com.skillswap.entity.SessionStatus;
import com.skillswap.entity.User;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private final UserRepository users;
    private final StudentTeachSkillRepository teachRepo;
    private final StudentLearnSkillRepository learnRepo;
    private final ExchangeRequestRepository requests;
    private final SessionRepository sessions;
    private final NotificationRepository notifications;
    private final Mapper mapper;

    public DashboardService(UserRepository users, StudentTeachSkillRepository teachRepo, StudentLearnSkillRepository learnRepo,
                            ExchangeRequestRepository requests, SessionRepository sessions, NotificationRepository notifications, Mapper mapper) {
        this.users = users;
        this.teachRepo = teachRepo;
        this.learnRepo = learnRepo;
        this.requests = requests;
        this.sessions = sessions;
        this.notifications = notifications;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public StudentDashboard get(Long me) {
        User u = users.findById(me).orElseThrow(() -> ApiException.notFound("User not found"));
        return new StudentDashboard(teachRepo.countByStudentId(me) + learnRepo.countByStudentId(me),
                requests.countByReceiverIdAndStatus(me, RequestStatus.PENDING),
                sessions.countForUserAndStatus(me, SessionStatus.UPCOMING),
                u.getProfile() == null ? 0.0 : u.getProfile().getAverageRating().doubleValue(),
                notifications.findTop5ByUserIdOrderByCreatedAtDescIdDesc(me).stream().map(mapper::notification).toList());
    }
}
