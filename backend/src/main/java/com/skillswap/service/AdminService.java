package com.skillswap.service;

import com.skillswap.dto.AdminDtos.*;
import com.skillswap.dto.ExchangeRequestDtos.ExchangeRequestDto;
import com.skillswap.dto.ReportDtos.AdminReportDto;
import com.skillswap.dto.SessionDtos.SessionDto;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {
    private final UserRepository users;
    private final SkillRepository skills;
    private final ExchangeRequestRepository requests;
    private final SessionRepository sessions;
    private final ReportRepository reports;
    private final Mapper mapper;

    public AdminService(UserRepository users, SkillRepository skills, ExchangeRequestRepository requests, SessionRepository sessions,
                        ReportRepository reports, Mapper mapper) {
        this.users = users;
        this.skills = skills;
        this.requests = requests;
        this.sessions = sessions;
        this.reports = reports;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public AdminDashboard dashboard() {
        return new AdminDashboard(users.countByRole(Role.STUDENT), skills.count(), requests.count(),
                sessions.countByStatus(SessionStatus.UPCOMING), reports.countByStatus(ReportStatus.OPEN),
                users.findTop5ByOrderByCreatedAtDescIdDesc().stream().map(mapper::adminUser).toList());
    }

    @Transactional(readOnly = true)
    public List<AdminUser> users() { return users.findAllByOrderByCreatedAtDescIdDesc().stream().map(mapper::adminUser).toList(); }

    @Transactional
    public AdminUser updateStatus(Long me, Long id, UpdateUserStatusRequest r) {
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("User not found"));
        if (u.getId().equals(me) && r.status() == UserStatus.SUSPENDED) throw ApiException.badRequest("You cannot suspend yourself");
        u.setStatus(r.status());
        return mapper.adminUser(u);
    }

    @Transactional(readOnly = true)
    public List<AdminReportDto> reports() { return reports.findAllByOrderByCreatedAtDescIdDesc().stream().map(mapper::report).toList(); }

    @Transactional
    public AdminReportDto updateReport(Long id, UpdateReportRequest r) {
        Report rep = reports.findById(id).orElseThrow(() -> ApiException.notFound("Report not found"));
        rep.setStatus(r.status());
        if (r.adminNote() != null) rep.setAdminNote(r.adminNote());
        return mapper.report(rep);
    }

    @Transactional(readOnly = true)
    public List<ExchangeRequestDto> requests() { return mapper.requests(requests.findAllByOrderByCreatedAtDescIdDesc()); }

    @Transactional(readOnly = true)
    public List<SessionDto> sessions() { return mapper.adminSessions(sessions.findAllByOrderByScheduledStartAscIdAsc()); }
}
