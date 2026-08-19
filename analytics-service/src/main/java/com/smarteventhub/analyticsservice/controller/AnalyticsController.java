package com.smarteventhub.analyticsservice.controller;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @GetMapping("/overview")
    public Map<String, Object> getAnalyticsOverview() {
        return Map.of(
            "totalSpend", 6487,
            "totalTickets", 3,
            "totalEvents", 2,
            "spendingTrend", List.of(4500, 7800, 2400, 9500, 1100, 14200, 3000, 5200, 9800, 1499),
            "occupancyRates", List.of(88, 76, 94, 62, 81),
            "genres", Map.of("Tech", 4, "Music", 3, "Sports", 2, "Arts", 1)
        );
    }
}
