package com.smarteventhub.authservice.controller;

import com.smarteventhub.authservice.entity.Event;
import com.smarteventhub.authservice.entity.EventCategory;
import com.smarteventhub.authservice.entity.Organizer;
import com.smarteventhub.authservice.repository.EventCategoryRepository;
import com.smarteventhub.authservice.repository.EventRepository;
import com.smarteventhub.authservice.repository.OrganizerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private OrganizerRepository organizerRepository;

    @Autowired
    private EventCategoryRepository eventCategoryRepository;

    @GetMapping
    public ResponseEntity<List<Event>> getAllEvents() {
        List<Event> events = eventRepository.findAll();
        // If empty in database, let Hibernate auto-ddl update or return whatever is there
        return ResponseEntity.ok(events);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        return eventRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody Map<String, Object> payload) {
        try {
            Event event = new Event();
            event.setTitle((String) payload.get("title"));
            event.setDescription((String) payload.get("description"));
            event.setVenue((String) payload.get("venue"));
            event.setCity((String) payload.get("city"));
            
            // Handle Dates & Times safely
            if (payload.get("eventDate") != null) {
                event.setEventDate(LocalDate.parse((String) payload.get("eventDate")));
            } else {
                event.setEventDate(LocalDate.now().plusDays(30));
            }
            event.setStartTime(LocalTime.of(9, 0));
            event.setEndTime(LocalTime.of(17, 0));

            // Prices & Seats
            double priceDouble = Double.parseDouble(payload.get("price").toString());
            event.setTicketPrice(java.math.BigDecimal.valueOf(priceDouble));
            
            int seats = Integer.parseInt(payload.get("totalSeats").toString());
            event.setTotalSeats(seats);
            event.setAvailableSeats(seats);
            event.setBannerImage((String) payload.get("posterUrl"));
            event.setEventStatus("PUBLISHED");

            // Fetch or seed default category
            String catName = (String) payload.get("category");
            if (catName == null) catName = "Tech";
            String finalCatName = catName;
            EventCategory category = eventCategoryRepository.findByCategoryName(catName)
                    .orElseGet(() -> {
                        EventCategory ec = new EventCategory();
                        ec.setCategoryName(finalCatName);
                        ec.setDescription(finalCatName + " events category");
                        return eventCategoryRepository.save(ec);
                    });
            event.setCategory(category);

            // Fetch or seed default organizer
            Organizer organizer = organizerRepository.findAll().stream().findFirst()
                    .orElseGet(() -> {
                        Organizer o = new Organizer();
                        o.setCompanyName("Smart EventHub Inc.");
                        o.setWebsite("https://smarteventhub.com");
                        // We link to a dummy user if none exists
                        return organizerRepository.save(o);
                    });
            event.setOrganizer(organizer);

            Event savedEvent = eventRepository.save(event);
            return ResponseEntity.ok(savedEvent);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
