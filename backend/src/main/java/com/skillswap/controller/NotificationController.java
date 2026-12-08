package com.skillswap.controller;

import com.skillswap.dto.CommonDtos.*;
import com.skillswap.service.NotificationService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications")
public class NotificationController {
    private final NotificationService service;
    public NotificationController(NotificationService service) { this.service = service; }

    @GetMapping
    public List<NotificationDto> list() { return service.list(CurrentUser.id()); }

    @GetMapping("/unread-count")
    public CountResponse unreadCount() { return new CountResponse(service.unreadCount(CurrentUser.id())); }

    @PutMapping("/read-all")
    public UpdatedResponse readAll() { return new UpdatedResponse(service.markAllRead(CurrentUser.id())); }

    @PutMapping("/{id}/read")
    public NotificationDto read(@PathVariable Long id) { return service.markRead(CurrentUser.id(), id); }
}
