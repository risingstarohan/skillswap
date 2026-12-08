package com.skillswap.entity;

import jakarta.persistence.*;

/** One review per reviewer per session. Table: reviews. */
@Entity
@Table(name = "reviews", uniqueConstraints = @UniqueConstraint(name = "uq_review_once", columnNames = {"session_id", "reviewer_id"}),
        indexes = @Index(name = "idx_rev_reviewee", columnList = "reviewee_id"))
public class Review extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private LearningSession session;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reviewee_id", nullable = false)
    private User reviewee;

    @Column(nullable = false)
    private int rating;

    @Column(length = 1000)
    private String comment;

    public LearningSession getSession() { return session; }
    public void setSession(LearningSession session) { this.session = session; }
    public User getReviewer() { return reviewer; }
    public void setReviewer(User reviewer) { this.reviewer = reviewer; }
    public User getReviewee() { return reviewee; }
    public void setReviewee(User reviewee) { this.reviewee = reviewee; }
    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
}
