package com.skillswap.entity;

import jakarta.persistence.*;

/** User report / dispute handled by admins. Table: reports. */
@Entity
@Table(name = "reports", indexes = @Index(name = "idx_rep_status", columnList = "status"))
public class Report extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reporter_id", nullable = false)
    private User reporter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_id")
    private User reported;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id")
    private LearningSession session;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReportType type = ReportType.REPORT;

    @Column(nullable = false, length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReportStatus status = ReportStatus.OPEN;

    @Column(name = "admin_note", length = 500)
    private String adminNote;

    public User getReporter() { return reporter; }
    public void setReporter(User reporter) { this.reporter = reporter; }
    public User getReported() { return reported; }
    public void setReported(User reported) { this.reported = reported; }
    public LearningSession getSession() { return session; }
    public void setSession(LearningSession session) { this.session = session; }
    public ReportType getType() { return type; }
    public void setType(ReportType type) { this.type = type; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public ReportStatus getStatus() { return status; }
    public void setStatus(ReportStatus status) { this.status = status; }
    public String getAdminNote() { return adminNote; }
    public void setAdminNote(String adminNote) { this.adminNote = adminNote; }
}
