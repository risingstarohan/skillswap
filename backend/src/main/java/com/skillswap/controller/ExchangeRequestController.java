package com.skillswap.controller;

import com.skillswap.dto.ExchangeRequestDtos.*;
import com.skillswap.service.ExchangeRequestService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exchange-requests")
@Tag(name = "Exchange Requests")
public class ExchangeRequestController {
    private final ExchangeRequestService service;
    public ExchangeRequestController(ExchangeRequestService service) { this.service = service; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExchangeRequestDto create(@Valid @RequestBody CreateExchangeRequest r) { return service.create(CurrentUser.id(), r); }

    @GetMapping("/received")
    public List<ExchangeRequestDto> received() { return service.received(CurrentUser.id()); }

    @GetMapping("/sent")
    public List<ExchangeRequestDto> sent() { return service.sent(CurrentUser.id()); }

    @PutMapping("/{id}/accept")
    public ExchangeRequestDto accept(@PathVariable Long id) { return service.accept(CurrentUser.id(), id); }

    @PutMapping("/{id}/reject")
    public ExchangeRequestDto reject(@PathVariable Long id) { return service.reject(CurrentUser.id(), id); }

    @PutMapping("/{id}/cancel")
    public ExchangeRequestDto cancel(@PathVariable Long id) { return service.cancel(CurrentUser.id(), id); }

    @PutMapping("/{id}/complete")
    public ExchangeRequestDto complete(@PathVariable Long id) { return service.complete(CurrentUser.id(), id); }
}
