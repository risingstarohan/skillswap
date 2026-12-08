package com.skillswap.controller;

import com.skillswap.dto.ReportDtos.*;
import com.skillswap.service.ReportService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Reports")
public class ReportController {
    private final ReportService service;
    public ReportController(ReportService service) { this.service = service; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CreateReportResponse create(@Valid @RequestBody CreateReportRequest r) { return service.create(CurrentUser.id(), r); }
}
