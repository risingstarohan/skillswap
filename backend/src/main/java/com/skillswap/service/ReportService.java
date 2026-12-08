package com.skillswap.service;

import com.skillswap.dto.ReportDtos.*;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {
    private final ReportRepository repo;
    private final UserRepository users;
    private final SessionRepository sessions;

    public ReportService(ReportRepository repo, UserRepository users, SessionRepository sessions) {
        this.repo = repo;
        this.users = users;
        this.sessions = sessions;
    }

    @Transactional
    public CreateReportResponse create(Long me, CreateReportRequest r) {
        Report rep = new Report();
        rep.setReporter(users.findById(me).orElseThrow());
        if (r.reportedId() != null)
            rep.setReported(users.findById(r.reportedId()).orElseThrow(() -> ApiException.notFound("Reported user not found")));
        if (r.sessionId() != null)
            rep.setSession(sessions.findById(r.sessionId()).orElseThrow(() -> ApiException.notFound("Session not found")));
        rep.setType(r.type());
        rep.setReason(r.reason().trim());
        rep.setStatus(ReportStatus.OPEN);
        repo.save(rep);
        return new CreateReportResponse(rep.getId(), rep.getStatus().name());
    }
}
