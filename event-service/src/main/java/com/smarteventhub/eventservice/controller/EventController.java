package com.smarteventhub.eventservice.controller;

import com.smarteventhub.eventservice.entity.Event;
import com.smarteventhub.eventservice.entity.Category;
import com.smarteventhub.eventservice.repository.EventRepository;
import com.smarteventhub.eventservice.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    public List<Event> getAllEvents(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String query) {
        
        List<Event> events = eventRepository.findAll();
        
        return events.stream()
                .filter(e -> category == null || "All".equalsIgnoreCase(category) || 
                        (e.getCategory() != null && category.equalsIgnoreCase(e.getCategory().getCategoryName())))
                .filter(e -> city == null || "All".equalsIgnoreCase(city) || city.equalsIgnoreCase(e.getCity()))
                .filter(e -> query == null || query.isBlank() || 
                        e.getTitle().toLowerCase().contains(query.toLowerCase()) || 
                        e.getDescription().toLowerCase().contains(query.toLowerCase()) ||
                        e.getVenue().toLowerCase().contains(query.toLowerCase()))
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        return eventRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody Event event) {
        if (event.getCategory() == null || event.getCategory().getCategoryName() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Category name must be provided");
        }
        
        String catName = event.getCategory().getCategoryName();
        Category category = categoryRepository.findByCategoryName(catName)
                .orElseGet(() -> categoryRepository.save(new Category(catName, catName + " Events")));
        
        event.setCategory(category);
        if (event.getAvailableSeats() == null) {
            event.setAvailableSeats(event.getTotalSeats());
        }
        
        Event saved = eventRepository.save(event);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateEvent(@PathVariable Long id, @RequestBody Event eventDetails) {
        Optional<Event> eventOpt = eventRepository.findById(id);
        if (eventOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Event event = eventOpt.get();
        event.setTitle(eventDetails.getTitle());
        event.setDescription(eventDetails.getDescription());
        event.setVenue(eventDetails.getVenue());
        event.setCity(eventDetails.getCity());
        event.setEventDate(eventDetails.getEventDate());
        event.setStartTime(eventDetails.getStartTime());
        event.setEndTime(eventDetails.getEndTime());
        event.setTicketPrice(eventDetails.getTicketPrice());
        event.setTotalSeats(eventDetails.getTotalSeats());
        event.setAvailableSeats(eventDetails.getAvailableSeats());
        event.setBannerImage(eventDetails.getBannerImage());
        event.setEventStatus(eventDetails.getEventStatus());
        
        if (eventDetails.getCategory() != null && eventDetails.getCategory().getCategoryName() != null) {
            String catName = eventDetails.getCategory().getCategoryName();
            Category category = categoryRepository.findByCategoryName(catName)
                    .orElseGet(() -> categoryRepository.save(new Category(catName, catName + " Events")));
            event.setCategory(category);
        }
        
        return ResponseEntity.ok(eventRepository.save(event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable Long id) {
        return eventRepository.findById(id)
                .map(event -> {
                    eventRepository.delete(event);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
