package com.skillswap.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.skillswap.dto.AuthDtos.*;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.repository.UserAuthProviderRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.security.GoogleTokenVerifierService;
import com.skillswap.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {
    private final UserRepository users;
    private final UserAuthProviderRepository userAuthProviders;
    private final PasswordEncoder encoder;
    private final JwtUtil jwt;
    private final OtpService otpService;
    private final GoogleTokenVerifierService googleVerifier;
    private final Msg91Service msg91Service;

    public AuthService(UserRepository users,
                       UserAuthProviderRepository userAuthProviders,
                       PasswordEncoder encoder,
                       JwtUtil jwt,
                       OtpService otpService,
                       GoogleTokenVerifierService googleVerifier,
                       Msg91Service msg91Service) {
        this.users = users;
        this.userAuthProviders = userAuthProviders;
        this.encoder = encoder;
        this.jwt = jwt;
        this.otpService = otpService;
        this.googleVerifier = googleVerifier;
        this.msg91Service = msg91Service;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) throw ApiException.conflict("Email already registered");
        User u = new User();
        u.setFullName(req.fullName().trim());
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(req.password()));
        u.setRole(Role.STUDENT);
        StudentProfile p = new StudentProfile();
        p.setUser(u);
        p.setCollege(req.college());
        p.setDepartment(req.department());
        p.setYearOfStudy(req.yearOfStudy());
        u.setProfile(p);
        users.save(u); // cascades to the profile
        return response(u);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User u = users.findByEmailIgnoreCase(req.email().trim())
                .filter(x -> encoder.matches(req.password(), x.getPasswordHash()))
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password"));
        if (u.getStatus() == UserStatus.SUSPENDED) throw ApiException.forbidden("Account suspended");
        return response(u);
    }

    @Transactional
    public AuthResponse googleAuth(GoogleAuthRequest req) {
        String tokenString = req.token();
        if (tokenString == null || tokenString.isBlank()) {
            throw ApiException.badRequest("Google ID token is required");
        }

        // Cryptographically verify Google ID token and extract claims
        GoogleIdToken.Payload payload = googleVerifier.verify(tokenString);
        if (payload == null) {
            throw ApiException.unauthorized("Invalid or unverified Google ID token");
        }

        String sub = payload.getSubject();
        String email = payload.getEmail();
        boolean emailVerified = Boolean.TRUE.equals(payload.getEmailVerified());
        String name = (String) payload.get("name");
        String picture = (String) payload.get("picture");

        if (sub == null || sub.isBlank() || email == null || email.isBlank()) {
            throw ApiException.unauthorized("Google token missing required claims (sub, email)");
        }

        if (!emailVerified) {
            throw ApiException.badRequest("Google account email is not verified by Google");
        }

        email = email.trim().toLowerCase();
        if (name == null || name.isBlank()) {
            name = email.split("@")[0];
        }

        // 1. Look up existing federated provider link by (provider='GOOGLE', provider_user_id=sub)
        UserAuthProvider authProvider = userAuthProviders.findByProviderAndProviderUserId("GOOGLE", sub).orElse(null);
        if (authProvider != null) {
            User existing = authProvider.getUser();
            if (existing.getStatus() == UserStatus.SUSPENDED) {
                throw ApiException.forbidden("Account suspended");
            }
            // Update profile picture if user doesn't have one set
            if (picture != null && !picture.isBlank() && existing.getProfile() != null &&
                    (existing.getProfile().getProfilePictureUrl() == null || existing.getProfile().getProfilePictureUrl().isBlank())) {
                existing.getProfile().setProfilePictureUrl(picture);
                users.save(existing);
            }
            return response(existing);
        }

        // 2. Check if a user with this email already exists in SkillSwap
        User existingUser = users.findByEmailIgnoreCase(email).orElse(null);
        if (existingUser != null) {
            // Safe account linking: only link if email is verified by Google
            if (!emailVerified) {
                throw ApiException.badRequest("Google email is not verified. Account linking rejected.");
            }
            if (existingUser.getStatus() == UserStatus.SUSPENDED) {
                throw ApiException.forbidden("Account suspended");
            }

            // Create and persist provider link
            UserAuthProvider uap = new UserAuthProvider();
            uap.setUser(existingUser);
            uap.setProvider("GOOGLE");
            uap.setProviderUserId(sub);
            uap.setProviderEmail(email);
            userAuthProviders.save(uap);

            if (picture != null && !picture.isBlank() && existingUser.getProfile() != null &&
                    (existingUser.getProfile().getProfilePictureUrl() == null || existingUser.getProfile().getProfilePictureUrl().isBlank())) {
                existingUser.getProfile().setProfilePictureUrl(picture);
                users.save(existingUser);
            }
            return response(existingUser);
        }

        // 3. New student user registration
        User newUser = new User();
        newUser.setFullName(name.trim());
        newUser.setEmail(email);
        newUser.setPasswordHash(encoder.encode(UUID.randomUUID().toString()));
        newUser.setRole(Role.STUDENT);
        newUser.setStatus(UserStatus.ACTIVE);

        StudentProfile p = new StudentProfile();
        p.setUser(newUser);
        p.setBio("Joined via Google");
        if (picture != null && !picture.isBlank()) {
            p.setProfilePictureUrl(picture);
        }
        newUser.setProfile(p);
        User savedUser = users.save(newUser);

        UserAuthProvider uap = new UserAuthProvider();
        uap.setUser(savedUser);
        uap.setProvider("GOOGLE");
        uap.setProviderUserId(sub);
        uap.setProviderEmail(email);
        userAuthProviders.save(uap);

        return response(savedUser);
    }

    public SendOtpResponse sendOtp(SendOtpRequest req) {
        String phone = otpService.normalizePhone(req.phone());
        if (phone.length() < 10) {
            throw ApiException.badRequest("Please enter a valid 10-digit mobile number");
        }
        String otp = otpService.generateOtp(phone);
        return new SendOtpResponse("OTP sent successfully to " + phone, phone, otp);
    }

    @Transactional
    public AuthResponse verifyOtp(VerifyOtpRequest req) {
        String phone = otpService.normalizePhone(req.phone());
        if (phone.length() < 10) {
            throw ApiException.badRequest("Please enter a valid 10-digit mobile number");
        }

        boolean valid = otpService.verifyOtp(phone, req.otp());
        if (!valid) {
            throw ApiException.badRequest("Invalid or expired OTP");
        }

        User u = users.findByPhoneNumber(phone).orElse(null);
        if (u != null) {
            if (u.getStatus() == UserStatus.SUSPENDED) throw ApiException.forbidden("Account suspended");
        } else {
            String name = req.fullName();
            if (name == null || name.isBlank()) {
                name = "Student " + (phone.length() >= 4 ? phone.substring(phone.length() - 4) : phone);
            }

            String email = phone + "@mobile.skillswap.com";
            int counter = 1;
            while (users.existsByEmailIgnoreCase(email)) {
                email = phone + "_" + counter + "@mobile.skillswap.com";
                counter++;
            }

            u = new User();
            u.setFullName(name.trim());
            u.setEmail(email);
            u.setPhoneNumber(phone);
            u.setPasswordHash(encoder.encode(UUID.randomUUID().toString()));
            u.setRole(Role.STUDENT);
            u.setStatus(UserStatus.ACTIVE);

            StudentProfile p = new StudentProfile();
            p.setUser(u);
            if (req.college() != null && !req.college().isBlank()) {
                p.setCollege(req.college().trim());
            }
            p.setBio("Registered via Mobile OTP");
            u.setProfile(p);
            users.save(u);
        }

        return response(u);
    }

    @Transactional
    public AuthResponse verifyMsg91Otp(Msg91VerifyRequest req) {
        String verifiedIdentifier = msg91Service.verifyAccessToken(req.accessToken(), req.phone());

        // MSG91 returns verified mobile number e.g. "919876543210" or "9876543210"
        String phoneToUse = req.phone();
        if (verifiedIdentifier != null && verifiedIdentifier.matches(".*\\d{10}.*")) {
            phoneToUse = verifiedIdentifier;
        }

        String phone = otpService.normalizePhone(phoneToUse);
        if (phone.length() < 10) {
            throw ApiException.badRequest("Verified phone number is invalid: " + phone);
        }

        User u = users.findByPhoneNumber(phone).orElse(null);
        if (u != null) {
            if (u.getStatus() == UserStatus.SUSPENDED) throw ApiException.forbidden("Account suspended");
        } else {
            String name = req.fullName();
            if (name == null || name.isBlank()) {
                name = "Student " + (phone.length() >= 4 ? phone.substring(phone.length() - 4) : phone);
            }

            String email = phone + "@mobile.skillswap.com";
            int counter = 1;
            while (users.existsByEmailIgnoreCase(email)) {
                email = phone + "_" + counter + "@mobile.skillswap.com";
                counter++;
            }

            u = new User();
            u.setFullName(name.trim());
            u.setEmail(email);
            u.setPhoneNumber(phone);
            u.setPasswordHash(encoder.encode(UUID.randomUUID().toString()));
            u.setRole(Role.STUDENT);
            u.setStatus(UserStatus.ACTIVE);

            StudentProfile p = new StudentProfile();
            p.setUser(u);
            if (req.college() != null && !req.college().isBlank()) {
                p.setCollege(req.college().trim());
            }
            p.setBio("Registered via MSG91 OTP");
            u.setProfile(p);
            users.save(u);
        }

        return response(u);
    }

    public Msg91ConfigResponse getMsg91Config() {
        return new Msg91ConfigResponse(msg91Service.getWidgetId(), msg91Service.getTokenAuth());
    }

    @Transactional(readOnly = true)
    public AuthUser me(Long userId) {
        return toAuthUser(users.findById(userId).orElseThrow(() -> ApiException.unauthorized("User no longer exists")));
    }

    private AuthResponse response(User u) {
        AuthUser au = toAuthUser(u);
        String token = jwt.generate(u.getId(), u.getEmail(), u.getRole().name());
        return new AuthResponse(token, token, au, au.profileCompleted());
    }

    private AuthUser toAuthUser(User u) {
        String pic = null;
        boolean profileCompleted = false;
        if (u.getRole() == Role.ADMIN) {
            profileCompleted = true;
        } else if (u.getProfile() != null) {
            pic = u.getProfile().getProfilePictureUrl();
            profileCompleted = u.getProfile().getCollege() != null && !u.getProfile().getCollege().isBlank()
                    && u.getProfile().getDepartment() != null && !u.getProfile().getDepartment().isBlank();
        }
        return new AuthUser(u.getId(), u.getFullName(), u.getFullName(), u.getEmail(), u.getRole().name(), pic, profileCompleted);
    }
}
