package com.smarteventhub.authservice.controller;

import com.smarteventhub.authservice.entity.User;
import com.smarteventhub.authservice.entity.Role;
import com.smarteventhub.authservice.repository.UserRepository;
import com.smarteventhub.authservice.repository.RoleRepository;
import com.smarteventhub.authservice.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Email is already in use"));
        }

        user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
        
        // Assign default role ROLE_USER if no roles assigned
        if (user.getRoles() == null || user.getRoles().isEmpty()) {
            Role userRole = roleRepository.findByRoleName("ROLE_USER")
                    .orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));
            user.setRoles(new HashSet<>(Collections.singletonList(userRole)));
        } else {
            // Ensure all roles specified are verified from db
            Set<Role> assignedRoles = new HashSet<>();
            for (Role role : user.getRoles()) {
                Role dbRole = roleRepository.findByRoleName(role.getRoleName())
                        .orElseGet(() -> roleRepository.save(new Role(role.getRoleName())));
                assignedRoles.add(dbRole);
            }
            user.setRoles(assignedRoles);
        }

        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "User registered successfully"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty() || !passwordEncoder.matches(password, userOpt.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid email or password"));
        }

        User user = userOpt.get();
        String primaryRole = user.getRoles().stream()
                .map(Role::getRoleName)
                .findFirst()
                .orElse("ROLE_USER");

        String token = jwtUtil.generateToken(user.getEmail(), primaryRole);
        return ResponseEntity.ok(Map.of(
            "token", token, 
            "email", user.getEmail(), 
            "firstName", user.getFirstName(), 
            "lastName", user.getLastName(), 
            "role", primaryRole
        ));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Email not found"));
        }
        
        User user = userOpt.get();
        String resetToken = UUID.randomUUID().toString();
        user.setResetToken(resetToken);
        userRepository.save(user);
        
        // In real system, send email via JavaMailSender
        return ResponseEntity.ok(Map.of("message", "Password reset token sent to your email", "resetToken", resetToken));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        String newPassword = body.get("password");

        // Simple lookup by resetToken
        List<User> users = userRepository.findAll();
        Optional<User> userOpt = users.stream()
                .filter(u -> token.equals(u.getResetToken()))
                .findFirst();

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Invalid or expired reset token"));
        }

        User user = userOpt.get();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password has been reset successfully"));
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Missing Authorization header"));
        }
        
        String token = authHeader.substring(7);
        try {
            String email = jwtUtil.extractEmail(token);
            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
            }
            User user = userOpt.get();
            return ResponseEntity.ok(Map.of(
                "email", user.getEmail(),
                "firstName", user.getFirstName(),
                "lastName", user.getLastName(),
                "phoneNumber", user.getPhoneNumber() != null ? user.getPhoneNumber() : "",
                "isActive", user.getIsActive(),
                "emailVerified", user.getEmailVerified()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid token"));
        }
    }
}
