package com.skillswap.repository;

import com.skillswap.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    List<Notification> findTop5ByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    long countByUserIdAndReadFlagFalse(Long userId);

    @Modifying(clearAutomatically = true)
    @Query("update Notification n set n.readFlag = true where n.user.id = :uid and n.readFlag = false")
    int markAllRead(@Param("uid") Long userId);
}
