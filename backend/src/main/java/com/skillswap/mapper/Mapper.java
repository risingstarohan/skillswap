package com.skillswap.mapper;

import com.skillswap.dto.AdminDtos.AdminUser;
import com.skillswap.dto.CommonDtos.*;
import com.skillswap.dto.ExchangeRequestDtos.ExchangeRequestDto;
import com.skillswap.dto.ReportDtos.AdminReportDto;
import com.skillswap.dto.ReviewDtos.ReviewDto;
import com.skillswap.dto.SessionDtos.SessionDto;
import com.skillswap.dto.SkillDtos.SkillDto;
import com.skillswap.dto.StudentDtos.StudentDto;
import com.skillswap.entity.*;
import com.skillswap.repository.ReviewRepository;
import com.skillswap.repository.StudentLearnSkillRepository;
import com.skillswap.repository.StudentTeachSkillRepository;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

/** Entity -> DTO conversion. Call only inside a @Transactional service method (open-in-view is off). */
@Component
public class Mapper {
    private final StudentTeachSkillRepository teachRepo;
    private final StudentLearnSkillRepository learnRepo;
    private final ReviewRepository reviewRepo;

    public Mapper(StudentTeachSkillRepository teachRepo, StudentLearnSkillRepository learnRepo, ReviewRepository reviewRepo) {
        this.teachRepo = teachRepo;
        this.learnRepo = learnRepo;
        this.reviewRepo = reviewRepo;
    }

    public UserSummary summary(User u) {
        StudentProfile p = u.getProfile();
        return new UserSummary(u.getId(), u.getFullName(), p == null ? null : p.getCollege(), p == null ? null : p.getDepartment(),
                p == null ? null : p.getYearOfStudy(), p == null ? null : p.getProfilePictureUrl(),
                p == null ? 0.0 : p.getAverageRating().doubleValue());
    }

    public SkillRef ref(Skill s) { return new SkillRef(s.getId(), s.getName()); }

    public SkillDto skill(Skill s, int teacherCount) {
        return new SkillDto(s.getId(), s.getName(), s.getCategory(), s.getDescription(), s.getIcon(), teacherCount);
    }

    public UserSkill teach(StudentTeachSkill t) {
        Skill s = t.getSkill();
        return new UserSkill(t.getId(), s.getId(), s.getName(), s.getCategory(), t.getLevel().name(), null);
    }

    public UserSkill learn(StudentLearnSkill t) {
        Skill s = t.getSkill();
        return new UserSkill(t.getId(), s.getId(), s.getName(), s.getCategory(), null, t.getPriority().name());
    }

    public StudentDto student(User u) { return students(List.of(u)).get(0); }

    /** Batch version: loads teach/learn skills for all users with two queries. */
    public List<StudentDto> students(List<User> users) {
        if (users.isEmpty()) return List.of();
        List<Long> ids = users.stream().map(User::getId).toList();
        Map<Long, List<UserSkill>> teach = teachRepo.findByStudentIdIn(ids).stream()
                .sorted(Comparator.comparing(StudentTeachSkill::getId))
                .collect(Collectors.groupingBy(t -> t.getStudent().getId(), Collectors.mapping(this::teach, Collectors.toList())));
        Map<Long, List<UserSkill>> learn = learnRepo.findByStudentIdIn(ids).stream()
                .sorted(Comparator.comparing(StudentLearnSkill::getId))
                .collect(Collectors.groupingBy(t -> t.getStudent().getId(), Collectors.mapping(this::learn, Collectors.toList())));
        List<StudentDto> out = new ArrayList<>();
        for (User u : users) {
            StudentProfile p = u.getProfile();
            out.add(new StudentDto(u.getId(), u.getFullName(), u.getEmail(),
                    p == null ? null : p.getCollege(), p == null ? null : p.getDepartment(), p == null ? null : p.getYearOfStudy(),
                    p == null ? null : p.getBio(), p == null ? null : p.getProfilePictureUrl(),
                    p == null ? null : p.getLocation(), p == null ? null : p.getAvailability(),
                    p == null ? 0.0 : p.getAverageRating().doubleValue(), p == null ? 0 : p.getReviewCount(),
                    p == null ? 0 : p.getCompletedExchanges(),
                    teach.getOrDefault(u.getId(), List.of()), learn.getOrDefault(u.getId(), List.of())));
        }
        return out;
    }

    public NotificationDto notification(Notification n) {
        return new NotificationDto(n.getId(), n.getType().name(), n.getTitle(), n.getMessage(), n.isReadFlag(), n.getCreatedAt());
    }

    public ExchangeRequestDto request(ExchangeRequest r) {
        return new ExchangeRequestDto(r.getId(), summary(r.getSender()), summary(r.getReceiver()), ref(r.getOfferedSkill()),
                ref(r.getWantedSkill()), r.getMessage(), r.getStatus().name(), r.getCreatedAt());
    }

    public List<ExchangeRequestDto> requests(List<ExchangeRequest> list) { return list.stream().map(this::request).toList(); }

    /** Sessions as seen by {@code viewerId}: partner = the other participant; review flags computed for the viewer. */
    public List<SessionDto> sessions(List<LearningSession> list, Long viewerId) {
        Set<Long> reviewed = new HashSet<>();
        if (!list.isEmpty()) reviewed.addAll(reviewRepo.findReviewedSessionIds(viewerId, list.stream().map(LearningSession::getId).toList()));
        return list.stream().map(s -> session(s, viewerId, reviewed.contains(s.getId()))).toList();
    }

    public SessionDto session(LearningSession s, Long viewerId, boolean reviewed) {
        ExchangeRequest r = s.getExchangeRequest();
        User partner = r.otherParty(viewerId);
        return build(s, partner, s.getStatus() == SessionStatus.COMPLETED && !reviewed, reviewed, viewerId);
    }

    /** Admin view: partner = receiver side, review flags false. */
    public List<SessionDto> adminSessions(List<LearningSession> list) {
        return list.stream().map(s -> build(s, s.getExchangeRequest().getReceiver(), false, false, null)).toList();
    }

    private SessionDto build(LearningSession s, User partner, boolean canReview, boolean reviewed, Long viewerId) {
        ExchangeRequest r = s.getExchangeRequest();
        boolean isHost = viewerId != null && s.getProposedBy() != null && viewerId.equals(s.getProposedBy().getId());
        return new SessionDto(s.getId(), r.getId(), s.getTitle(), s.getScheduledStart(), s.getScheduledEnd(), s.getMode().name(),
                s.getMeetingLink(), s.getStatus().name(), summary(s.getProposedBy()), summary(partner),
                r.getOfferedSkill().getName() + " ⇄ " + r.getWantedSkill().getName(), canReview, reviewed,
                s.getMeetingRoomId(), s.getStartedAt(), s.getCompletedAt(), s.getDescription(), isHost);
    }

    public ReviewDto review(Review r) {
        return new ReviewDto(r.getId(), r.getSession().getId(), summary(r.getReviewer()), summary(r.getReviewee()),
                r.getRating(), r.getComment(), r.getCreatedAt());
    }

    public AdminUser adminUser(User u) {
        return new AdminUser(u.getId(), u.getFullName(), u.getEmail(), u.getRole().name(), u.getStatus().name(), u.getCreatedAt());
    }

    public AdminReportDto report(Report r) {
        return new AdminReportDto(r.getId(), summary(r.getReporter()), r.getReported() == null ? null : summary(r.getReported()),
                r.getType().name(), r.getReason(), r.getStatus().name(), r.getAdminNote(), r.getCreatedAt());
    }
}
