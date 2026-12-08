package com.skillswap.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {
    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final long OTP_VALIDITY_SECONDS = 300; // 5 minutes

    private final Map<String, OtpEntry> otpStorage = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    private record OtpEntry(String otp, Instant expiresAt) {}

    public String normalizePhone(String rawPhone) {
        if (rawPhone == null) return "";
        String cleaned = rawPhone.replaceAll("[^0-9]", "");
        // If 12 digits starting with 91 (India country code), normalize to 10 digits
        if (cleaned.length() == 12 && cleaned.startsWith("91")) {
            return cleaned.substring(2);
        }
        return cleaned;
    }

    public String generateOtp(String rawPhone) {
        String phone = normalizePhone(rawPhone);
        String otp = String.format("%06d", random.nextInt(1_000_000));
        Instant expiresAt = Instant.now().plusSeconds(OTP_VALIDITY_SECONDS);
        otpStorage.put(phone, new OtpEntry(otp, expiresAt));
        log.info("Generated OTP for phone [{}]: {}", phone, otp);
        return otp;
    }

    public boolean verifyOtp(String rawPhone, String inputOtp) {
        if (rawPhone == null || inputOtp == null) return false;
        String phone = normalizePhone(rawPhone);
        OtpEntry entry = otpStorage.get(phone);
        if (entry == null) return false;

        if (Instant.now().isAfter(entry.expiresAt())) {
            otpStorage.remove(phone);
            return false;
        }

        boolean matches = entry.otp().equals(inputOtp.trim());
        if (matches) {
            otpStorage.remove(phone); // Prevent reuse
        }
        return matches;
    }
}
