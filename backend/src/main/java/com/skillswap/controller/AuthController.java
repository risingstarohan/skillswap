package com.skillswap.controller;

import com.skillswap.dto.AuthDtos.*;
import com.skillswap.service.AuthService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth")
public class AuthController {
    private final AuthService service;
    public AuthController(AuthService service) { this.service = service; }

    @Operation(summary = "Register a new student")
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest r) { return service.register(r); }

    @Operation(summary = "Login and get a JWT")
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest r) { return service.login(r); }

    @Operation(summary = "Login or register with Google")
    @PostMapping("/google")
    public AuthResponse googleAuth(@Valid @RequestBody GoogleAuthRequest r) { return service.googleAuth(r); }

    @Operation(summary = "Send OTP to mobile number")
    @PostMapping("/otp/send")
    public SendOtpResponse sendOtp(@Valid @RequestBody SendOtpRequest r) { return service.sendOtp(r); }

    @Operation(summary = "Verify OTP and login/register")
    @PostMapping("/otp/verify")
    public AuthResponse verifyOtp(@Valid @RequestBody VerifyOtpRequest r) { return service.verifyOtp(r); }

    @Operation(summary = "Verify MSG91 OTP widget token and login/register")
    @PostMapping("/otp/msg91/verify")
    public AuthResponse verifyMsg91Otp(@Valid @RequestBody Msg91VerifyRequest r) { return service.verifyMsg91Otp(r); }

    @Operation(summary = "Get MSG91 widget configuration")
    @GetMapping("/otp/msg91/config")
    public Msg91ConfigResponse getMsg91Config() { return service.getMsg91Config(); }

    @Operation(summary = "Current user")
    @GetMapping("/me")
    public AuthUser me() { return service.me(CurrentUser.id()); }
}
