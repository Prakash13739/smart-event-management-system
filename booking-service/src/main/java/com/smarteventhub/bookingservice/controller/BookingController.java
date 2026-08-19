package com.smarteventhub.bookingservice.controller;

import com.smarteventhub.bookingservice.entity.Booking;
import com.smarteventhub.bookingservice.entity.Ticket;
import com.smarteventhub.bookingservice.repository.BookingRepository;
import com.smarteventhub.bookingservice.repository.TicketRepository;
import com.smarteventhub.bookingservice.service.PdfService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private PdfService pdfService;

    @GetMapping("/api/bookings")
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @PostMapping("/api/bookings")
    public ResponseEntity<?> createBooking(@RequestBody Map<String, Object> payload) {
        try {
            Booking booking = new Booking();
            booking.setEventId(Long.valueOf(payload.get("bookingId").toString())); // using simulated booking ID
            booking.setTotalAmount(new BigDecimal(payload.get("totalPaid").toString()));
            booking.setTaxAmount(new BigDecimal(payload.get("taxAmount").toString()));
            booking.setStatus("CONFIRMED");
            booking.setBookingDate(LocalDateTime.now());
            
            // Save Booking
            Booking savedBooking = bookingRepository.save(booking);

            // Generate Ticket
            Ticket ticket = new Ticket();
            ticket.setBookingId(savedBooking.getBookingId());
            String tktNo = "TKT-" + savedBooking.getBookingId() + "-" + (100 + new Random().nextInt(900));
            ticket.setTicketNumber(tktNo);
            
            Map<String, Object> qrMap = Map.of(
                "bookingId", savedBooking.getBookingId(),
                "event", payload.getOrDefault("eventTitle", "Event"),
                "seats", payload.getOrDefault("seats", "General"),
                "tier", payload.getOrDefault("tier", "STANDARD")
            );
            
            ticket.setQrCodeText(qrMap.toString());
            ticket.setTicketStatus("VALID");
            ticketRepository.save(ticket);

            return ResponseEntity.ok(savedBooking);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error confirming booking: " + e.getMessage()));
        }
    }

    @GetMapping("/api/bookings/{bookingId}/pdf")
    public ResponseEntity<byte[]> downloadTicketPdf(@PathVariable Long bookingId) {
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Optional<Ticket> ticketOpt = ticketRepository.findByBookingId(bookingId);
        if (ticketOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Ticket ticket = ticketOpt.get();
        Booking booking = bookingOpt.get();

        Map<String, Object> pdfData = Map.of(
            "eventTitle", "Decentralized AI & Web3 Conference", // Usually fetched from event-service
            "date", "Nov 02, 2026 | 10:00 AM",
            "venue", "Metropolitan Pavilion (New York)",
            "seats", "A3, A4",
            "tier", "STANDARD",
            "ticketNumber", ticket.getTicketNumber(),
            "totalPaid", booking.getTotalAmount().toString(),
            "paymentId", "pay_" + UUID.randomUUID().toString().substring(0,8).toUpperCase(),
            "transactionDate", booking.getBookingDate().toString(),
            "qrText", ticket.getQrCodeText()
        );

        byte[] pdfBytes = pdfService.generateTicketPdf(pdfData);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "ticket-" + bookingId + ".pdf");
        
        return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
    }

    @PostMapping("/api/tickets/scan")
    public ResponseEntity<?> scanTicket(@RequestBody Map<String, String> payload) {
        Optional<Ticket> ticketOpt = Optional.empty();
        
        if (payload.containsKey("ticketNumber")) {
            ticketOpt = ticketRepository.findByTicketNumber(payload.get("ticketNumber"));
        } else if (payload.containsKey("bookingId")) {
            try {
                Long bId = Long.parseLong(payload.get("bookingId"));
                ticketOpt = ticketRepository.findByBookingId(bId);
            } catch (NumberFormatException e) {
                // ignore
            }
        }

        if (ticketOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "Invalid ticket code or booking ID."));
        }

        Ticket ticket = ticketOpt.get();
        if ("USED".equalsIgnoreCase(ticket.getTicketStatus())) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "Ticket has already been scanned or is cancelled. Status: USED"
            ));
        }

        // Update ticket to USED (one-time scan constraint!)
        ticket.setTicketStatus("USED");
        ticketRepository.save(ticket);

        return ResponseEntity.ok(Map.of(
            "success", true,
            "customer", "Prakash Kumar",
            "eventTitle", "Decentralized AI & Web3 Conference",
            "seats", "A3, A4",
            "message", "Check-in successful"
        ));
    }
}
