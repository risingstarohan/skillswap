package com.skillswap.service;

import com.skillswap.dto.SessionDtos.*;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class SessionService {
    private final SessionRepository repo;
    private final ExchangeRequestRepository requests;
    private final ReviewRepository reviews;
    private final UserRepository users;
    private final NotificationService notifications;
    private final Mapper mapper;

    public SessionService(SessionRepository repo, ExchangeRequestRepository requests, ReviewRepository reviews,
            UserRepository users, NotificationService notifications, Mapper mapper) {
        this.repo = repo;
        this.requests = requests;
        this.reviews = reviews;
        this.users = users;
        this.notifications = notifications;
        this.mapper = mapper;
    }

    private String generateMeetingRoomId() {
        return "skillswap-room-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }

    @Transactional
    public SessionDto propose(Long me, SessionRequest r) {
        ExchangeRequest er = requests.findById(r.exchangeRequestId())
                .orElseThrow(() -> ApiException.notFound("Exchange request not found"));
        if (!er.isParticipant(me))
            throw ApiException.forbidden("You are not part of this exchange");
        if (er.getStatus() != RequestStatus.ACCEPTED)
            throw ApiException.conflict("Sessions can only be scheduled for ACCEPTED requests");
        validateTimes(r);
        LearningSession s = new LearningSession();
        s.setExchangeRequest(er);
        s.setProposedBy(er.getSender().getId().equals(me) ? er.getSender() : er.getReceiver());
        fill(s, r);
        if (s.getMode() == SessionMode.ONLINE) {
            if (s.getMeetingRoomId() == null || s.getMeetingRoomId().isBlank()) {
                s.setMeetingRoomId(generateMeetingRoomId());
            }
            if (s.getMeetingLink() == null || s.getMeetingLink().isBlank()) {
                s.setMeetingLink("https://meet.jit.si/" + s.getMeetingRoomId());
            }
        }
        s.setStatus(SessionStatus.PROPOSED);
        repo.save(s);
        User other = er.otherParty(me);
        notifications.notify(other, NotificationType.SESSION, "New session proposed",
                s.getProposedBy().getFullName() + " proposed \"" + s.getTitle() + "\" on " + s.getScheduledStart()
                        + ".");
        return mapper.session(s, me, false);
    }

    @Transactional(readOnly = true)
    public SessionDto getById(Long me, Long id) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        return one(s, me);
    }

    /**
     * Proposer may reschedule while still PROPOSED; the partner is notified again.
     */
    @Transactional
    public SessionDto reschedule(Long me, Long id, SessionRequest r) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        if (!s.getProposedBy().getId().equals(me))
            throw ApiException.forbidden("Only the proposer can reschedule");
        requireStatus(s, SessionStatus.PROPOSED);
        validateTimes(r);
        fill(s, r);
        if (s.getMode() == SessionMode.ONLINE) {
            if (s.getMeetingRoomId() == null || s.getMeetingRoomId().isBlank()) {
                s.setMeetingRoomId(generateMeetingRoomId());
            }
            if (s.getMeetingLink() == null || s.getMeetingLink().isBlank()) {
                s.setMeetingLink("https://meet.jit.si/" + s.getMeetingRoomId());
            }
        }
        notifications.notify(s.getExchangeRequest().otherParty(me), NotificationType.SESSION, "Session rescheduled",
                s.getProposedBy().getFullName() + " changed \"" + s.getTitle() + "\" to " + s.getScheduledStart()
                        + ".");
        return mapper.session(s, me, false);
    }

    @Transactional(readOnly = true)
    public List<SessionDto> list(Long me, SessionStatus status) {
        List<LearningSession> list = status == null ? repo.findForUser(me) : repo.findForUserAndStatus(me, status);
        return mapper.sessions(list, me);
    }

    @Transactional
    public SessionDto accept(Long me, Long id) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        requireNonProposer(s, me);
        requireStatus(s, SessionStatus.PROPOSED);
        s.setStatus(SessionStatus.UPCOMING);
        if (s.getMode() == SessionMode.ONLINE && (s.getMeetingRoomId() == null || s.getMeetingRoomId().isBlank())) {
            s.setMeetingRoomId(generateMeetingRoomId());
            if (s.getMeetingLink() == null || s.getMeetingLink().isBlank()) {
                s.setMeetingLink("https://meet.jit.si/" + s.getMeetingRoomId());
            }
        }
        notifyProposer(s, me, "Session accepted", " accepted your session \"" + s.getTitle() + "\".");
        return one(s, me);
    }

    @Transactional
    public SessionDto reject(Long me, Long id) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        requireNonProposer(s, me);
        requireStatus(s, SessionStatus.PROPOSED);
        s.setStatus(SessionStatus.CANCELLED);
        notifyProposer(s, me, "Session rejected", " declined your session \"" + s.getTitle() + "\".");
        return one(s, me);
    }

    @Transactional
    public SessionDto cancel(Long me, Long id) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        if (s.getStatus() != SessionStatus.PROPOSED && s.getStatus() != SessionStatus.UPCOMING
                && s.getStatus() != SessionStatus.LIVE)
            throw ApiException.conflict("Only PROPOSED, UPCOMING, or LIVE sessions can be cancelled");
        s.setStatus(SessionStatus.CANCELLED);
        notifyOther(s, me, "Session cancelled", " cancelled the session \"" + s.getTitle() + "\".");
        return one(s, me);
    }

    @Transactional
    public SessionDto start(Long me, Long id) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        if (s.getStatus() == SessionStatus.CANCELLED || s.getStatus() == SessionStatus.COMPLETED) {
            throw ApiException.conflict("Cannot start a " + s.getStatus() + " session");
        }
        if (s.getStatus() == SessionStatus.LIVE) {
            return one(s, me);
        }
        if (s.getMeetingRoomId() == null || s.getMeetingRoomId().isBlank()) {
            s.setMeetingRoomId(generateMeetingRoomId());
        }
        if (s.getMode() == SessionMode.ONLINE && (s.getMeetingLink() == null || s.getMeetingLink().isBlank())) {
            s.setMeetingLink("https://meet.jit.si/" + s.getMeetingRoomId());
        }
        s.setStatus(SessionStatus.LIVE);
        if (s.getStartedAt() == null) {
            s.setStartedAt(LocalDateTime.now());
        }
        repo.save(s);
        notifyOther(s, me, "Live session started",
                " started the live video session: \"" + s.getTitle() + "\". Join now!");
        return one(s, me);
    }

    @Transactional
    public JoinSessionResponse join(Long me, Long id) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        if (s.getStatus() == SessionStatus.CANCELLED) {
            throw ApiException.conflict("Cannot join a cancelled session");
        }
        if (s.getStatus() == SessionStatus.COMPLETED) {
            throw ApiException.conflict("This session has already been completed");
        }
        if (s.getMeetingRoomId() == null || s.getMeetingRoomId().isBlank()) {
            s.setMeetingRoomId(generateMeetingRoomId());
            if (s.getMode() == SessionMode.ONLINE && (s.getMeetingLink() == null || s.getMeetingLink().isBlank())) {
                s.setMeetingLink("https://meet.jit.si/" + s.getMeetingRoomId());
            }
            repo.save(s);
        }
        User u = users.findById(me).orElseThrow(() -> ApiException.notFound("User not found"));
        boolean isHost = s.getProposedBy().getId().equals(me);
        String role = isHost ? "MODERATOR" : "PARTICIPANT";
        return new JoinSessionResponse(s.getId(), s.getMeetingRoomId(), "meet.jit.si", s.getTitle(), u.getFullName(),
                role, isHost, s.getStatus().name());
    }

    @Transactional
    public SessionDto complete(Long me, Long id) {
        LearningSession s = load(id);
        requireParticipant(s, me);
        if (s.getStatus() != SessionStatus.UPCOMING && s.getStatus() != SessionStatus.LIVE) {
            throw ApiException.conflict("Only UPCOMING or LIVE sessions can be completed");
        }
        s.setStatus(SessionStatus.COMPLETED);
        if (s.getCompletedAt() == null) {
            s.setCompletedAt(LocalDateTime.now());
        }
        repo.save(s);
        notifyOther(s, me, "Session completed", " marked \"" + s.getTitle() + "\" as completed. Leave a review!");
        return one(s, me);
    }

    private SessionDto one(LearningSession s, Long me) {
        return mapper.session(s, me, reviews.existsBySessionIdAndReviewerId(s.getId(), me));
    }

    private void notifyProposer(LearningSession s, Long me, String title, String text) {
        notifyOther(s, me, title, text);
    }

    private void notifyOther(LearningSession s, Long me, String title, String text) {
        ExchangeRequest er = s.getExchangeRequest();
        User actor = er.getSender().getId().equals(me) ? er.getSender() : er.getReceiver();
        notifications.notify(er.otherParty(me), NotificationType.SESSION, title, actor.getFullName() + text);
    }

    private LearningSession load(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Session not found"));
    }

    private void requireParticipant(LearningSession s, Long me) {
        if (!s.getExchangeRequest().isParticipant(me))
            throw ApiException.forbidden("You are not part of this session");
    }

    private void requireNonProposer(LearningSession s, Long me) {
        if (s.getProposedBy().getId().equals(me))
            throw ApiException.forbidden("The proposer cannot do this; use cancel instead");
    }

    private void requireStatus(LearningSession s, SessionStatus expected) {
        if (s.getStatus() != expected)
            throw ApiException.conflict("Session must be " + expected + " but is " + s.getStatus());
    }

    private void validateTimes(SessionRequest r) {
        if (!r.scheduledEnd().isAfter(r.scheduledStart()))
            throw ApiException.badRequest("scheduledEnd must be after scheduledStart");
        if (!r.scheduledStart().isAfter(LocalDateTime.now()))
            throw ApiException.badRequest("scheduledStart must be in the future");
    }

    private void fill(LearningSession s, SessionRequest r) {
        s.setTitle(r.title().trim());
        s.setScheduledStart(r.scheduledStart());
        s.setScheduledEnd(r.scheduledEnd());
        s.setMode(r.mode());
        s.setMeetingLink(r.meetingLink());
        s.setDescription(r.description() != null ? r.description().trim() : null);
    }
}
