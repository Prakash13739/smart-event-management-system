import os
import textwrap

base_dir = "d:/smart event management system"

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        f.write(textwrap.dedent(content).strip() + "\n")

# 1. Auth Service Files
auth_dir = os.path.join(base_dir, "auth-service/src/main/java/com/smarteventhub/authservice")

# JwtUtil
create_file(os.path.join(auth_dir, "security/JwtUtil.java"), """
package com.smarteventhub.authservice.security;

import org.springframework.stereotype.Component;

@Component
public class JwtUtil {
    // Basic Mock implementation for JWT
    public String generateToken(String username, String role) {
        return "mock-jwt-token-for-" + username + "-" + role;
    }
    
    public boolean validateToken(String token) {
        return token != null && token.startsWith("mock-jwt");
    }
}
""")

# SecurityConfig
create_file(os.path.join(auth_dir, "security/SecurityConfig.java"), """
package com.smarteventhub.authservice.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SecurityConfig {
    // In Spring Boot 3, Spring Security requires SecurityFilterChain
    // For this boilerplate, we'll assume a basic configuration will be added here
}
""")

# User Entity
create_file(os.path.join(auth_dir, "entity/User.java"), """
package com.smarteventhub.authservice.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String passwordHash;
    private String phoneNumber;

    // Getters and Setters
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
}
""")

# UserRepository
create_file(os.path.join(auth_dir, "repository/UserRepository.java"), """
package com.smarteventhub.authservice.repository;

import com.smarteventhub.authservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}
""")

# AuthController
create_file(os.path.join(auth_dir, "controller/AuthController.java"), """
package com.smarteventhub.authservice.controller;

import com.smarteventhub.authservice.entity.User;
import com.smarteventhub.authservice.repository.UserRepository;
import com.smarteventhub.authservice.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        // Implement BCrypt hashing here
        user.setPasswordHash(user.getPasswordHash()); // Mock
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "User registered successfully"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        // Mock authentication
        String token = jwtUtil.generateToken(email, "CUSTOMER");
        return ResponseEntity.ok(Map.of("token", token));
    }
}
""")

# 2. Event Service Files
event_dir = os.path.join(base_dir, "event-service/src/main/java/com/smarteventhub/eventservice")

# Event Entity
create_file(os.path.join(event_dir, "entity/Event.java"), """
package com.smarteventhub.eventservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long eventId;
    private Long organizerId;
    private Integer categoryId;
    private String title;
    private String description;
    private String venue;
    private String city;
    private LocalDateTime eventDate;
    private String posterUrl;
    private String status;

    // Getters and Setters
    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
}
""")

# EventRepository
create_file(os.path.join(event_dir, "repository/EventRepository.java"), """
package com.smarteventhub.eventservice.repository;

import com.smarteventhub.eventservice.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {
}
""")

# EventController
create_file(os.path.join(event_dir, "controller/EventController.java"), """
package com.smarteventhub.eventservice.controller;

import com.smarteventhub.eventservice.entity.Event;
import com.smarteventhub.eventservice.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Event> createEvent(@RequestBody Event event) {
        return ResponseEntity.ok(eventRepository.save(event));
    }
}
""")

# 3. Booking Service Files
booking_dir = os.path.join(base_dir, "booking-service/src/main/java/com/smarteventhub/bookingservice")

create_file(os.path.join(booking_dir, "entity/Booking.java"), """
package com.smarteventhub.bookingservice.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookingId;
    private Long userId;
    private Long eventId;
    private BigDecimal totalAmount;
    private BigDecimal taxAmount;
    private String status;

    // Getters and Setters
    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
""")

create_file(os.path.join(booking_dir, "repository/BookingRepository.java"), """
package com.smarteventhub.bookingservice.repository;

import com.smarteventhub.bookingservice.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {
}
""")

create_file(os.path.join(booking_dir, "controller/BookingController.java"), """
package com.smarteventhub.bookingservice.controller;

import com.smarteventhub.bookingservice.entity.Booking;
import com.smarteventhub.bookingservice.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    
    @Autowired
    private BookingRepository bookingRepository;

    @PostMapping
    public ResponseEntity<Booking> createBooking(@RequestBody Booking booking) {
        booking.setStatus("PENDING");
        return ResponseEntity.ok(bookingRepository.save(booking));
    }
}
""")

# 4. Payment Service Files
payment_dir = os.path.join(base_dir, "payment-service/src/main/java/com/smarteventhub/paymentservice")

create_file(os.path.join(payment_dir, "controller/PaymentController.java"), """
package com.smarteventhub.paymentservice.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    // Razorpay Integration Endpoint
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> data) {
        // Here you would integrate Razorpay Client
        String orderId = "order_" + UUID.randomUUID().toString();
        return ResponseEntity.ok(Map.of("order_id", orderId, "amount", data.get("amount")));
    }

    @PostMapping("/verify-signature")
    public ResponseEntity<?> verifySignature(@RequestBody Map<String, String> data) {
        // Razorpay signature validation logic
        return ResponseEntity.ok(Map.of("status", "SUCCESS"));
    }
}
""")

# 5. Notification Service
notify_dir = os.path.join(base_dir, "notification-service/src/main/java/com/smarteventhub/notificationservice")

create_file(os.path.join(notify_dir, "config/WebSocketConfig.java"), """
package com.smarteventhub.notificationservice.config;

import org.springframework.context.annotation.Configuration;

// Basic WebSocket Config annotation placeholder
@Configuration
public class WebSocketConfig {
}
""")

create_file(os.path.join(notify_dir, "controller/NotificationController.java"), """
package com.smarteventhub.notificationservice.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    @PostMapping("/send")
    public String sendNotification(@RequestBody String message) {
        return "Notification sent: " + message;
    }
}
""")

# 6. CI/CD GitHub Actions
github_dir = os.path.join(base_dir, ".github/workflows")
create_file(os.path.join(github_dir, "ci-cd.yml"), """
name: CI/CD Pipeline

on:
  push:
    branches:
      - main

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3

    - name: Set up JDK 21
      uses: actions/setup-java@v3
      with:
        java-version: '21'
        distribution: 'temurin'

    # Build services
    - name: Build with Maven
      run: |
        for d in auth-service event-service booking-service payment-service notification-service analytics-service fraud-detection-service api-gateway eureka-server; do
          cd $d && mvn clean package -DskipTests && cd ..
        done

    # Build Docker Images
    - name: Build Docker Images
      run: docker-compose build
""")

print("Java Code generation complete!")
