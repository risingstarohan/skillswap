package com.skillswap.controller;

import com.skillswap.dto.DashboardDtos.StudentDashboard;
import com.skillswap.service.DashboardService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard")
public class DashboardController {
    private final DashboardService service;
    public DashboardController(DashboardService service) { this.service = service; }

    @GetMapping
    public StudentDashboard get() { return service.get(CurrentUser.id()); }
}
