package com.smarteventhub.authservice.controller;

import com.smarteventhub.authservice.entity.Notification;
import com.smarteventhub.authservice.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getNotificationsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationRepository.findByUser_UserIdOrderByCreatedAtDesc(userId));
    }

    @PostMapping("/user/{userId}/read")
    public ResponseEntity<?> markAllAsRead(@PathVariable Long userId) {
        List<Notification> list = notificationRepository.findByUser_UserIdOrderByCreatedAtDesc(userId);
        for (Notification n : list) {
            n.setRead(true);
        }
        notificationRepository.saveAll(list);
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }
}
