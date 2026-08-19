package com.smarteventhub.frauddetectionservice.controller;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fraud")
public class FraudController {

    @GetMapping("/logs")
    public List<Map<String, String>> getFraudLogs() {
        return List.of(
            Map.of("id", "AL-1029", "ip", "185.220.101.4", "risk", "HIGH", "activity", "Tor Exit Node transaction attempt", "status", "Resolved"),
            Map.of("id", "AL-1030", "ip", "45.138.89.12", "risk", "LOW", "activity", "Multiple fast search requests", "status", "Resolved"),
            Map.of("id", "AL-1031", "ip", "98.12.39.112", "risk", "MEDIUM", "activity", "Address verification failure", "status", "Resolved"),
            Map.of("id", "AL-1032", "ip", "128.9.11.23", "risk", "HIGH", "activity", "High value checkout from suspicious device", "status", "Resolved")
        );
    }
}
