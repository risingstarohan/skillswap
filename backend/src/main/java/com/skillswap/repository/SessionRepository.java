package com.skillswap.repository;

import com.skillswap.entity.LearningSession;
import com.skillswap.entity.SessionStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SessionRepository extends JpaRepository<LearningSession, Long> {

    @EntityGraph(attributePaths = {"exchangeRequest", "exchangeRequest.sender", "exchangeRequest.sender.profile",
            "exchangeRequest.receiver", "exchangeRequest.receiver.profile", "exchangeRequest.offeredSkill",
            "exchangeRequest.wantedSkill", "proposedBy", "proposedBy.profile"})
    @Query("select s from LearningSession s join s.exchangeRequest r "
            + "where r.sender.id = :uid or r.receiver.id = :uid order by s.scheduledStart asc, s.id asc")
    List<LearningSession> findForUser(@Param("uid") Long userId);

    @EntityGraph(attributePaths = {"exchangeRequest", "exchangeRequest.sender", "exchangeRequest.sender.profile",
            "exchangeRequest.receiver", "exchangeRequest.receiver.profile", "exchangeRequest.offeredSkill",
            "exchangeRequest.wantedSkill", "proposedBy", "proposedBy.profile"})
    @Query("select s from LearningSession s join s.exchangeRequest r "
            + "where (r.sender.id = :uid or r.receiver.id = :uid) and s.status = :status order by s.scheduledStart asc, s.id asc")
    List<LearningSession> findForUserAndStatus(@Param("uid") Long userId, @Param("status") SessionStatus status);

    @EntityGraph(attributePaths = {"exchangeRequest", "exchangeRequest.sender", "exchangeRequest.sender.profile",
            "exchangeRequest.receiver", "exchangeRequest.receiver.profile", "exchangeRequest.offeredSkill",
            "exchangeRequest.wantedSkill", "proposedBy", "proposedBy.profile"})
    List<LearningSession> findAllByOrderByScheduledStartAscIdAsc();

    long countByStatus(SessionStatus status);

    @Query("select count(s) from LearningSession s join s.exchangeRequest r "
            + "where s.status = :status and (r.sender.id = :uid or r.receiver.id = :uid)")
    long countForUserAndStatus(@Param("uid") Long userId, @Param("status") SessionStatus status);
}
