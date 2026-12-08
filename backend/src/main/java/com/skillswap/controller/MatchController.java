package com.skillswap.controller;

import com.skillswap.dto.MatchDto;
import com.skillswap.service.MatchService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@Tag(name = "Matches")
public class MatchController {
    private final MatchService service;
    public MatchController(MatchService service) { this.service = service; }

    @Operation(summary = "Reciprocal skill matches, best first")
    @GetMapping
    public List<MatchDto> matches() { return service.matches(CurrentUser.id()); }
}
