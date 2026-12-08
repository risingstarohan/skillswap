package com.skillswap.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100, message = "Full name must be at most 100 characters") String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Email must be valid") @Size(max = 150) String email,
            @NotBlank(message = "Password is required") @Size(min = 8, max = 72, message = "Password must be at least 8 characters") String password,
            @Size(max = 150) String college,
            @Size(max = 100) String department,
            Integer yearOfStudy) {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required") String email,
            @NotBlank(message = "Password is required") String password) {
    }

    public record GoogleAuthRequest(
            String idToken,
            String credential,
            String email,
            String fullName,
            String pictureUrl) {
        public String token() {
            if (idToken != null && !idToken.isBlank())
                return idToken.trim();
            if (credential != null && !credential.isBlank())
                return credential.trim();
            return null;
        }
    }

    public record SendOtpRequest(
            @NotBlank(message = "Phone number is required") @Size(min = 8, max = 20, message = "Phone number must be between 8 and 20 digits") String phone) {
    }

    public record SendOtpResponse(String message, String phone, String otp) {
    }

    public record VerifyOtpRequest(
            @NotBlank(message = "Phone number is required") String phone,
            @NotBlank(message = "OTP is required") String otp,
            String fullName,
            String college) {
    }

    public record Msg91VerifyRequest(
            @NotBlank(message = "Access token is required") String accessToken,
            String phone,
            String fullName,
            String college) {
    }

    public record Msg91ConfigResponse(String widgetId, String tokenAuth) {
    }

    public record AuthUser(
            Long id,
            String fullName,
            String name,
            String email,
            String role,
            String profilePicture,
            Boolean profileCompleted) {
        public AuthUser(Long id, String fullName, String email, String role) {
            this(id, fullName, fullName, email, role, null, false);
        }

        public AuthUser(Long id, String fullName, String email, String role, String profilePicture,
                Boolean profileCompleted) {
            this(id, fullName, fullName, email, role, profilePicture, profileCompleted);
        }
    }

    public record AuthResponse(
            String token,
            String accessToken,
            AuthUser user,
            Boolean profileCompleted) {
        public AuthResponse(String token, AuthUser user) {
            this(token, token, user, user != null ? user.profileCompleted() : false);
        }

        public AuthResponse(String token, AuthUser user, Boolean profileCompleted) {
            this(token, token, user, profileCompleted);
        }
    }
}
