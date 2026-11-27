package com.project.StudentManagement.service;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static class OtpEntry {
        final String code;
        final Instant expiresAt;

        OtpEntry(String code, Instant expiresAt) {
            this.code = code;
            this.expiresAt = expiresAt;
        }
    }

    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    public String generateAndSendOtp(String phone) {
        String normalizedPhone = phone.trim();
        String code = String.format("%06d", random.nextInt(1_000_000));
        otpStore.put(normalizedPhone, new OtpEntry(code, Instant.now().plusSeconds(300))); // 5 mins

        // Dev log: replace with Twilio / MSG91 / AWS SNS in production
        System.out.println("OTP for " + normalizedPhone + " is: " + code);
        return code;
    }

    public boolean verifyOtp(String phone, String code) {
        String normalizedPhone = phone.trim();
        OtpEntry entry = otpStore.get(normalizedPhone);
        if (entry == null) return false;
        if (Instant.now().isAfter(entry.expiresAt)) {
            otpStore.remove(normalizedPhone);
            return false;
        }
        boolean matches = entry.code.equals(code.trim());
        if (matches) {
            otpStore.remove(normalizedPhone); // single-use OTP
        }
        return matches;
    }
}