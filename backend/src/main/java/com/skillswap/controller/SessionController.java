package com.skillswap.controller;

import com.skillswap.dto.SessionDtos.*;
import com.skillswap.entity.SessionStatus;
import com.skillswap.service.SessionService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@Tag(name = "Sessions")
public class SessionController {
    private final SessionService service;
    public SessionController(SessionService service) { this.service = service; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SessionDto propose(@Valid @RequestBody SessionRequest r) { return service.propose(CurrentUser.id(), r); }

    @GetMapping("/{id}")
    public SessionDto getById(@PathVariable Long id) { return service.getById(CurrentUser.id(), id); }

    @PutMapping("/{id}")
    public SessionDto reschedule(@PathVariable Long id, @Valid @RequestBody SessionRequest r) { return service.reschedule(CurrentUser.id(), id, r); }

    @GetMapping
    public List<SessionDto> list(@RequestParam(required = false) SessionStatus status) { return service.list(CurrentUser.id(), status); }

    @PutMapping("/{id}/accept")
    public SessionDto accept(@PathVariable Long id) { return service.accept(CurrentUser.id(), id); }

    @PutMapping("/{id}/reject")
    public SessionDto reject(@PathVariable Long id) { return service.reject(CurrentUser.id(), id); }

    @PutMapping("/{id}/cancel")
    public SessionDto cancelPut(@PathVariable Long id) { return service.cancel(CurrentUser.id(), id); }

    @PostMapping("/{id}/cancel")
    public SessionDto cancelPost(@PathVariable Long id) { return service.cancel(CurrentUser.id(), id); }

    @PutMapping("/{id}/complete")
    public SessionDto completePut(@PathVariable Long id) { return service.complete(CurrentUser.id(), id); }

    @PostMapping("/{id}/complete")
    public SessionDto completePost(@PathVariable Long id) { return service.complete(CurrentUser.id(), id); }

    @PostMapping("/{id}/start")
    public SessionDto startPost(@PathVariable Long id) { return service.start(CurrentUser.id(), id); }

    @PutMapping("/{id}/start")
    public SessionDto startPut(@PathVariable Long id) { return service.start(CurrentUser.id(), id); }

    @PostMapping("/{id}/join")
    public JoinSessionResponse joinPost(@PathVariable Long id) { return service.join(CurrentUser.id(), id); }

    @GetMapping("/{id}/join")
    public JoinSessionResponse joinGet(@PathVariable Long id) { return service.join(CurrentUser.id(), id); }
}
