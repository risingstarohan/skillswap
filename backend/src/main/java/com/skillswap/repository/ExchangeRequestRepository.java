package com.skillswap.repository;

import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.RequestStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ExchangeRequestRepository extends JpaRepository<ExchangeRequest, Long> {

    @EntityGraph(attributePaths = {"sender", "sender.profile", "receiver", "receiver.profile", "offeredSkill", "wantedSkill"})
    List<ExchangeRequest> findByReceiverIdOrderByCreatedAtDescIdDesc(Long receiverId);

    @EntityGraph(attributePaths = {"sender", "sender.profile", "receiver", "receiver.profile", "offeredSkill", "wantedSkill"})
    List<ExchangeRequest> findBySenderIdOrderByCreatedAtDescIdDesc(Long senderId);

    @EntityGraph(attributePaths = {"sender", "sender.profile", "receiver", "receiver.profile", "offeredSkill", "wantedSkill"})
    List<ExchangeRequest> findAllByOrderByCreatedAtDescIdDesc();

    boolean existsBySenderIdAndReceiverIdAndOfferedSkillIdAndWantedSkillIdAndStatusIn(
            Long senderId, Long receiverId, Long offeredSkillId, Long wantedSkillId, Collection<RequestStatus> statuses);

    long countByReceiverIdAndStatus(Long receiverId, RequestStatus status);

    boolean existsByOfferedSkillIdOrWantedSkillId(Long offeredSkillId, Long wantedSkillId);
}
