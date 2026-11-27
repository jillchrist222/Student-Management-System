package com.project.StudentManagement.controller;

import com.project.StudentManagement.config.JwtUtils;
import com.project.StudentManagement.dto.JwtResponse;
import com.project.StudentManagement.dto.LoginRequest;
import com.project.StudentManagement.dto.RegisterRequest;
import com.project.StudentManagement.model.Teacher;
import com.project.StudentManagement.repository.TeacherRepository;
import com.project.StudentManagement.service.OtpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private OtpService otpService;

    private String resolveDisplayName(Teacher teacher) {
        if (teacher.getName() != null && !teacher.getName().isBlank()) {
            return teacher.getName();
        }
        return teacher.getUsername();
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateTeacher(@RequestBody LoginRequest loginRequest) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        String jwt = jwtUtils.generateToken(loginRequest.getUsername());
        String displayName = teacherRepository.findByUsername(loginRequest.getUsername())
                .map(this::resolveDisplayName)
                .orElse(loginRequest.getUsername());

        Map<String, Object> body = new HashMap<>();
        body.put("token", jwt);
        body.put("username", loginRequest.getUsername());
        body.put("name", displayName);
        return ResponseEntity.ok(body);
    }

    @PostMapping("/login-pass")
    public ResponseEntity<?> loginWithPassword(@RequestBody Map<String, String> req) {
        String identifier = req.get("identifier") != null ? req.get("identifier").trim() : "";
        String password = req.get("password") != null ? req.get("password") : "";

        if (identifier.isEmpty() || password.isEmpty()) {
            return ResponseEntity.badRequest().body("Phone/Username and password are required");
        }

        Optional<Teacher> teacherOpt = teacherRepository.findByUsername(identifier)
                .or(() -> teacherRepository.findByPhone(identifier));

        if (teacherOpt.isEmpty()) {
            return ResponseEntity.status(401).body("Invalid credentials");
        }

        Teacher teacher = teacherOpt.get();
        if (!encoder.matches(password, teacher.getPassword())) {
            return ResponseEntity.status(401).body("Invalid credentials");
        }

        String token = jwtUtils.generateToken(teacher.getUsername());
        Map<String, Object> body = new HashMap<>();
        body.put("token", token);
        body.put("username", teacher.getUsername());
        body.put("name", resolveDisplayName(teacher));
        return ResponseEntity.ok(body);
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        String phone = req.getPhone() != null ? req.getPhone().trim() : "";
        String username = req.getUsername() != null ? req.getUsername().trim() : "";

        if (phone.isEmpty()) {
            return ResponseEntity.badRequest().body("Phone number is required");
        }
        if (teacherRepository.existsByPhone(phone)) {
            return ResponseEntity.badRequest().body("Phone number already registered");
        }

        Teacher teacher = new Teacher();
        teacher.setName(req.getName());
        teacher.setUsername(username);
        teacher.setPhone(phone);
        teacher.setPassword(encoder.encode(req.getPassword()));
        teacherRepository.save(teacher);
        return ResponseEntity.ok("Registered successfully");
    }

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> req) {
        String phone = req.get("phone") != null ? req.get("phone").trim() : "";
        return teacherRepository.findByPhone(phone)
                .map(teacher -> {
                    otpService.generateAndSendOtp(teacher.getPhone());
                    return ResponseEntity.ok("OTP sent to registered phone number");
                })
                .orElseGet(() -> ResponseEntity.status(404).body("Phone number not found"));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> req) {
        String phone = req.get("phone") != null ? req.get("phone").trim() : "";
        String otp = req.get("otp") != null ? req.get("otp").trim() : "";

        return teacherRepository.findByPhone(phone)
                .map(teacher -> {
                    if (!otpService.verifyOtp(teacher.getPhone(), otp)) {
                        return ResponseEntity.status(401).body("Invalid or expired OTP");
                    }
                    String token = jwtUtils.generateToken(teacher.getUsername());
                    Map<String, Object> body = new HashMap<>();
                    body.put("token", token);
                    body.put("username", teacher.getUsername());
                    body.put("name", resolveDisplayName(teacher));
                    return ResponseEntity.ok(body);
                })
                .orElseGet(() -> ResponseEntity.status(404).body("Phone number not found"));
    }
}