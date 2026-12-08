package com.skillswap.service;

import com.skillswap.dto.ReviewDtos.*;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class ReviewService {
    private final ReviewRepository repo;
    private final SessionRepository sessions;
    private final UserRepository users;
    private final NotificationService notifications;
    private final Mapper mapper;

    public ReviewService(ReviewRepository repo, SessionRepository sessions, UserRepository users, NotificationService notifications, Mapper mapper) {
        this.repo = repo;
        this.sessions = sessions;
        this.users = users;
        this.notifications = notifications;
        this.mapper = mapper;
    }

    @Transactional
    public ReviewDto create(Long me, CreateReviewRequest r) {
        LearningSession s = sessions.findById(r.sessionId()).orElseThrow(() -> ApiException.notFound("Session not found"));
        ExchangeRequest er = s.getExchangeRequest();
        if (!er.isParticipant(me)) throw ApiException.forbidden("You are not part of this session");
        if (s.getStatus() != SessionStatus.COMPLETED) throw ApiException.badRequest("Only COMPLETED sessions can be reviewed");
        if (repo.existsBySessionIdAndReviewerId(s.getId(), me)) throw ApiException.conflict("You already reviewed this session");
        User reviewer = er.getSender().getId().equals(me) ? er.getSender() : er.getReceiver();
        User reviewee = er.otherParty(me);
        Review rev = new Review();
        rev.setSession(s);
        rev.setReviewer(reviewer);
        rev.setReviewee(reviewee);
        rev.setRating(r.rating());
        rev.setComment(r.comment());
        repo.saveAndFlush(rev);
        recompute(reviewee);
        notifications.notify(reviewee, NotificationType.REVIEW, "New review received",
                reviewer.getFullName() + " rated you " + r.rating() + "/5.");
        return mapper.review(rev);
    }

    /** Recomputes the reviewee's stored average (2 decimals) and count from all their reviews. */
    private void recompute(User reviewee) {
        StudentProfile p = reviewee.getProfile();
        if (p == null) return;
        Double avg = repo.averageRatingFor(reviewee.getId());
        p.setAverageRating(avg == null ? BigDecimal.ZERO.setScale(2) : BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
        p.setReviewCount((int) repo.countByRevieweeId(reviewee.getId()));
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> received(Long studentId) {
        return repo.findByRevieweeIdOrderByCreatedAtDescIdDesc(studentId).stream().map(mapper::review).toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> given(Long me) {
        return repo.findByReviewerIdOrderByCreatedAtDescIdDesc(me).stream().map(mapper::review).toList();
    }

    @Transactional(readOnly = true)
    public ReviewSummaryDto summary(Long studentId) {
        if (!users.existsById(studentId)) throw ApiException.notFound("Student not found");
        Map<String, Long> dist = new LinkedHashMap<>();
        for (int i = 1; i <= 5; i++) dist.put(String.valueOf(i), 0L);
        long count = 0;
        for (Object[] row : repo.ratingDistribution(studentId)) {
            long n = ((Number) row[1]).longValue();
            dist.put(String.valueOf(((Number) row[0]).intValue()), n);
            count += n;
        }
        Double avg = repo.averageRatingFor(studentId);
        double average = avg == null ? 0.0 : BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP).doubleValue();
        return new ReviewSummaryDto(average, count, dist);
    }
}
