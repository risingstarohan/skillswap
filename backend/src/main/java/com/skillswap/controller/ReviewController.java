package com.skillswap.controller;

import com.skillswap.dto.ReviewDtos.*;
import com.skillswap.service.ReviewService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@Tag(name = "Reviews")
public class ReviewController {
    private final ReviewService service;
    public ReviewController(ReviewService service) { this.service = service; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewDto create(@Valid @RequestBody CreateReviewRequest r) { return service.create(CurrentUser.id(), r); }

    @GetMapping("/student/{id}")
    public List<ReviewDto> received(@PathVariable Long id) { return service.received(id); }

    @GetMapping("/given")
    public List<ReviewDto> given() { return service.given(CurrentUser.id()); }

    @GetMapping("/student/{id}/summary")
    public ReviewSummaryDto summary(@PathVariable Long id) { return service.summary(id); }
}
