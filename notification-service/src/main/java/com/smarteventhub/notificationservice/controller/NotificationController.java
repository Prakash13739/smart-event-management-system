package com.smarteventhub.notificationservice.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @PostMapping("/send")
    public String sendNotification(@RequestBody Map<String, Object> payload) {
        String topic = (String) payload.getOrDefault("topic", "alerts");
        String message = (String) payload.getOrDefault("message", "");
        
        // Broadcast via WebSockets
        messagingTemplate.convertAndSend("/topic/" + topic, payload);
        
        return "Notification sent to topic /topic/" + topic + ": " + message;
    }
}
