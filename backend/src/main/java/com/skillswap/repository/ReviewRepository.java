package com.skillswap.repository;

import com.skillswap.entity.Review;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @EntityGraph(attributePaths = {"session", "reviewer", "reviewer.profile", "reviewee", "reviewee.profile"})
    List<Review> findByRevieweeIdOrderByCreatedAtDescIdDesc(Long revieweeId);

    @EntityGraph(attributePaths = {"session", "reviewer", "reviewer.profile", "reviewee", "reviewee.profile"})
    List<Review> findByReviewerIdOrderByCreatedAtDescIdDesc(Long reviewerId);

    boolean existsBySessionIdAndReviewerId(Long sessionId, Long reviewerId);

    long countByRevieweeId(Long revieweeId);

    @Query("select avg(r.rating) from Review r where r.reviewee.id = :id")
    Double averageRatingFor(@Param("id") Long revieweeId);

    @Query("select r.rating, count(r) from Review r where r.reviewee.id = :id group by r.rating")
    List<Object[]> ratingDistribution(@Param("id") Long revieweeId);

    @Query("select r.session.id from Review r where r.reviewer.id = :uid and r.session.id in :ids")
    List<Long> findReviewedSessionIds(@Param("uid") Long reviewerId, @Param("ids") Collection<Long> sessionIds);
}
