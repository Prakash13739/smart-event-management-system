package com.smarteventhub.authservice.controller;

import com.smarteventhub.authservice.entity.Booking;
import com.smarteventhub.authservice.entity.Ticket;
import com.smarteventhub.authservice.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketRepository ticketRepository;

    @PostMapping("/scan")
    public ResponseEntity<?> scanTicket(@RequestBody Map<String, String> request) {
        String ticketNumber = request.get("ticketNumber");
        String bookingId = request.get("bookingId");
        
        Optional<Ticket> ticketOpt = Optional.empty();
        
        if (ticketNumber != null && !ticketNumber.trim().isEmpty()) {
            ticketOpt = ticketRepository.findByTicketNumber(ticketNumber.trim());
        } else if (bookingId != null && !bookingId.trim().isEmpty()) {
            try {
                ticketOpt = ticketRepository.findByBooking_BookingId(Long.parseLong(bookingId.trim()));
            } catch (NumberFormatException e) {
                // Ignore
            }
        }
        
        if (ticketOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of(
                "success", false,
                "message", "ACCESS DENIED: Invalid ticket code / does not exist."
            ));
        }
        
        Ticket ticket = ticketOpt.get();
        Booking booking = ticket.getBooking();
        
        if (!"VALID".equalsIgnoreCase(ticket.getTicketStatus())) {
            return ResponseEntity.status(400).body(Map.of(
                "success", false,
                "message", "ACCESS DENIED: Ticket has already been scanned or is cancelled. Status: " + ticket.getTicketStatus(),
                "scannedAt", ticket.getGeneratedAt() // mock or last scan
            ));
        }
        
        // Mark as USED (One-time-use)
        ticket.setTicketStatus("USED");
        ticketRepository.save(ticket);
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "ACCESS GRANTED: Ticket verified successfully!",
            "eventTitle", booking.getEvent().getTitle(),
            "seats", booking.getBookingItems().stream().map(com.smarteventhub.authservice.entity.BookingItem::getSeatNumber).reduce((a, b) -> a + ", " + b).orElse("General"),
            "customer", booking.getUser().getFirstName() + " " + booking.getUser().getLastName()
        ));
    }
    
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<?> getTicketByBookingId(@PathVariable Long bookingId) {
        return ticketRepository.findByBooking_BookingId(bookingId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
