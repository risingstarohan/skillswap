package com.skillswap.entity;

import jakarta.persistence.*;

/** Sender offers skill X and wants skill Y from receiver. Table: exchange_requests. */
@Entity
@Table(name = "exchange_requests")
public class ExchangeRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "receiver_id", nullable = false)
    private User receiver;

    /** Skill the sender teaches. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "offered_skill_id", nullable = false)
    private Skill offeredSkill;

    /** Skill the sender wants to learn. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "wanted_skill_id", nullable = false)
    private Skill wantedSkill;

    @Column(length = 500)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING;

    public User getSender() { return sender; }
    public void setSender(User sender) { this.sender = sender; }
    public User getReceiver() { return receiver; }
    public void setReceiver(User receiver) { this.receiver = receiver; }
    public Skill getOfferedSkill() { return offeredSkill; }
    public void setOfferedSkill(Skill offeredSkill) { this.offeredSkill = offeredSkill; }
    public Skill getWantedSkill() { return wantedSkill; }
    public void setWantedSkill(Skill wantedSkill) { this.wantedSkill = wantedSkill; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public RequestStatus getStatus() { return status; }
    public void setStatus(RequestStatus status) { this.status = status; }

    public boolean isParticipant(Long userId) {
        return sender.getId().equals(userId) || receiver.getId().equals(userId);
    }

    /** The other participant, relative to the given user id. */
    public User otherParty(Long userId) {
        return sender.getId().equals(userId) ? receiver : sender;
    }
}
