package com.skillswap.controller;

import com.skillswap.dto.AdminDtos.*;
import com.skillswap.dto.ExchangeRequestDtos.ExchangeRequestDto;
import com.skillswap.dto.ReportDtos.AdminReportDto;
import com.skillswap.dto.SessionDtos.SessionDto;
import com.skillswap.service.AdminService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin")
public class AdminController {
    private final AdminService service;
    public AdminController(AdminService service) { this.service = service; }

    @GetMapping("/dashboard")
    public AdminDashboard dashboard() { return service.dashboard(); }

    @GetMapping("/users")
    public List<AdminUser> users() { return service.users(); }

    @PutMapping("/users/{id}/status")
    public AdminUser updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateUserStatusRequest r) { return service.updateStatus(CurrentUser.id(), id, r); }

    @GetMapping("/reports")
    public List<AdminReportDto> reports() { return service.reports(); }

    @PutMapping("/reports/{id}")
    public AdminReportDto updateReport(@PathVariable Long id, @Valid @RequestBody UpdateReportRequest r) { return service.updateReport(id, r); }

    @GetMapping("/requests")
    public List<ExchangeRequestDto> requests() { return service.requests(); }

    @GetMapping("/sessions")
    public List<SessionDto> sessions() { return service.sessions(); }
}
