package com.skillswap.service;

import com.skillswap.dto.ExchangeRequestDtos.*;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ExchangeRequestService {
    private final ExchangeRequestRepository repo;
    private final UserRepository users;
    private final SkillRepository skills;
    private final NotificationService notifications;
    private final Mapper mapper;

    public ExchangeRequestService(ExchangeRequestRepository repo, UserRepository users, SkillRepository skills,
                                  NotificationService notifications, Mapper mapper) {
        this.repo = repo;
        this.users = users;
        this.skills = skills;
        this.notifications = notifications;
        this.mapper = mapper;
    }

    @Transactional
    public ExchangeRequestDto create(Long me, CreateExchangeRequest r) {
        if (me.equals(r.receiverId())) throw ApiException.badRequest("You cannot send a request to yourself");
        User receiver = users.findById(r.receiverId()).filter(u -> u.getRole() == Role.STUDENT)
                .orElseThrow(() -> ApiException.notFound("Receiver not found"));
        Skill offered = skills.findById(r.offeredSkillId()).orElseThrow(() -> ApiException.notFound("Offered skill not found"));
        Skill wanted = skills.findById(r.wantedSkillId()).orElseThrow(() -> ApiException.notFound("Wanted skill not found"));
        if (repo.existsBySenderIdAndReceiverIdAndOfferedSkillIdAndWantedSkillIdAndStatusIn(me, receiver.getId(), offered.getId(),
                wanted.getId(), List.of(RequestStatus.PENDING, RequestStatus.ACCEPTED)))
            throw ApiException.conflict("An identical request is already pending or accepted");
        User sender = users.findById(me).orElseThrow();
        ExchangeRequest er = new ExchangeRequest();
        er.setSender(sender);
        er.setReceiver(receiver);
        er.setOfferedSkill(offered);
        er.setWantedSkill(wanted);
        er.setMessage(r.message());
        er.setStatus(RequestStatus.PENDING);
        repo.save(er);
        notifications.notify(receiver, NotificationType.REQUEST, "New exchange request",
                sender.getFullName() + " offers " + offered.getName() + " in exchange for " + wanted.getName() + ".");
        return mapper.request(er);
    }

    @Transactional(readOnly = true)
    public List<ExchangeRequestDto> received(Long me) { return mapper.requests(repo.findByReceiverIdOrderByCreatedAtDescIdDesc(me)); }

    @Transactional(readOnly = true)
    public List<ExchangeRequestDto> sent(Long me) { return mapper.requests(repo.findBySenderIdOrderByCreatedAtDescIdDesc(me)); }

    /*
     * Request state machine:
     *   PENDING --accept (receiver)--> ACCEPTED --complete (either)--> COMPLETED
     *   PENDING --reject (receiver)--> REJECTED
     *   PENDING --cancel (sender)----> CANCELLED
     * Any other transition is refused with 409.
     */
    @Transactional
    public ExchangeRequestDto accept(Long me, Long id) {
        ExchangeRequest r = load(id);
        requireReceiver(r, me);
        requireStatus(r, RequestStatus.PENDING);
        r.setStatus(RequestStatus.ACCEPTED);
        notifications.notify(r.getSender(), NotificationType.REQUEST, "Request accepted",
                r.getReceiver().getFullName() + " accepted your exchange request. You can now schedule a session.");
        return mapper.request(r);
    }

    @Transactional
    public ExchangeRequestDto reject(Long me, Long id) {
        ExchangeRequest r = load(id);
        requireReceiver(r, me);
        requireStatus(r, RequestStatus.PENDING);
        r.setStatus(RequestStatus.REJECTED);
        notifications.notify(r.getSender(), NotificationType.REQUEST, "Request rejected",
                r.getReceiver().getFullName() + " declined your exchange request.");
        return mapper.request(r);
    }

    @Transactional
    public ExchangeRequestDto cancel(Long me, Long id) {
        ExchangeRequest r = load(id);
        if (!r.getSender().getId().equals(me)) throw ApiException.forbidden("Only the sender can cancel this request");
        requireStatus(r, RequestStatus.PENDING);
        r.setStatus(RequestStatus.CANCELLED);
        notifications.notify(r.getReceiver(), NotificationType.REQUEST, "Request cancelled",
                r.getSender().getFullName() + " cancelled their exchange request.");
        return mapper.request(r);
    }

    @Transactional
    public ExchangeRequestDto complete(Long me, Long id) {
        ExchangeRequest r = load(id);
        if (!r.isParticipant(me)) throw ApiException.forbidden("You are not part of this exchange");
        requireStatus(r, RequestStatus.ACCEPTED);
        r.setStatus(RequestStatus.COMPLETED);
        for (User u : List.of(r.getSender(), r.getReceiver())) {
            StudentProfile p = u.getProfile();
            if (p != null) p.setCompletedExchanges(p.getCompletedExchanges() + 1);
        }
        User other = r.otherParty(me);
        User actor = other == r.getSender() ? r.getReceiver() : r.getSender();
        notifications.notify(other, NotificationType.REQUEST, "Exchange completed",
                actor.getFullName() + " marked your skill exchange as completed.");
        return mapper.request(r);
    }

    private ExchangeRequest load(Long id) { return repo.findById(id).orElseThrow(() -> ApiException.notFound("Exchange request not found")); }

    private void requireReceiver(ExchangeRequest r, Long me) {
        if (!r.getReceiver().getId().equals(me)) throw ApiException.forbidden("Only the receiver can do this");
    }

    private void requireStatus(ExchangeRequest r, RequestStatus expected) {
        if (r.getStatus() != expected) throw ApiException.conflict("Request must be " + expected + " but is " + r.getStatus());
    }
}
