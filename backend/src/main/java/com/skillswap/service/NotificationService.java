package com.skillswap.service;

import com.skillswap.dto.CommonDtos.NotificationDto;
import com.skillswap.entity.Notification;
import com.skillswap.entity.NotificationType;
import com.skillswap.entity.User;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {
    private final NotificationRepository repo;
    private final Mapper mapper;

    public NotificationService(NotificationRepository repo, Mapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    /** Called by other services (inside their transaction) whenever an event happens. */
    public void notify(User user, NotificationType type, String title, String message) {
        Notification n = new Notification();
        n.setUser(user);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        repo.save(n);
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> list(Long userId) {
        return repo.findByUserIdOrderByCreatedAtDescIdDesc(userId).stream().map(mapper::notification).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) { return repo.countByUserIdAndReadFlagFalse(userId); }

    @Transactional
    public NotificationDto markRead(Long userId, Long id) {
        Notification n = repo.findById(id).filter(x -> x.getUser().getId().equals(userId))
                .orElseThrow(() -> ApiException.notFound("Notification not found"));
        n.setReadFlag(true);
        return mapper.notification(n);
    }

    @Transactional
    public int markAllRead(Long userId) { return repo.markAllRead(userId); }
}
