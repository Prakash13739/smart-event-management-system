package com.smarteventhub.authservice.controller;

import com.smarteventhub.authservice.entity.*;
import com.smarteventhub.authservice.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingRepository.findAll());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Booking>> getBookingsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(bookingRepository.findByUser_UserId(userId));
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Map<String, Object> payload) {
        try {
            // Find or seed a default user (e.g. user_id = 1)
            User user = userRepository.findAll().stream().findFirst()
                    .orElseGet(() -> {
                        User u = new User();
                        u.setFirstName("Prakash");
                        u.setLastName("Kumar");
                        u.setEmail("prakash@gmail.com");
                        u.setPasswordHash("$2a$10$abcdefghijklmnopqrstuv"); // Dummy bcrypt hash
                        u.setPhoneNumber("9999999999");
                        u.setEmailVerified(true);
                        return userRepository.save(u);
                    });

            // Find event by title or ID
            String title = (String) payload.get("eventTitle");
            Event event = eventRepository.findAll().stream()
                    .filter(e -> e.getTitle().equalsIgnoreCase(title))
                    .findFirst()
                    .orElseGet(() -> {
                        // Return first event or create dummy
                        List<Event> all = eventRepository.findAll();
                        if (!all.isEmpty()) return all.get(0);
                        
                        Event e = new Event();
                        e.setTitle(title != null ? title : "Silicon Valley Tech Summit 2026");
                        e.setDescription("Silicon Valley event description");
                        e.setVenue("San Jose Convention Center");
                        e.setCity("Silicon Valley");
                        e.setEventDate(java.time.LocalDate.now().plusDays(20));
                        e.setStartTime(java.time.LocalTime.of(9,0));
                        e.setEndTime(java.time.LocalTime.of(17,0));
                        e.setTicketPrice(BigDecimal.valueOf(999));
                        e.setTotalSeats(100);
                        e.setAvailableSeats(98);
                        e.setEventStatus("PUBLISHED");
                        return eventRepository.save(e);
                    });

            // 1. Create Booking
            Booking booking = new Booking();
            booking.setUser(user);
            booking.setEvent(event);
            
            double totalPaid = Double.parseDouble(payload.get("totalPaid").toString());
            booking.setTotalAmount(BigDecimal.valueOf(totalPaid));
            
            double taxAmount = payload.get("taxAmount") != null ? Double.parseDouble(payload.get("taxAmount").toString()) : (totalPaid * 0.18 / 1.18);
            booking.setTaxAmount(BigDecimal.valueOf(taxAmount));
            booking.setCouponCode((String) payload.get("couponCode"));
            booking.setStatus("CONFIRMED");
            booking.setBookingDate(LocalDateTime.now());

            // 2. Parse Seats and create Booking Items
            String seatsStr = (String) payload.get("seats");
            List<BookingItem> items = new ArrayList<>();
            if (seatsStr != null && !seatsStr.trim().isEmpty()) {
                String[] seats = seatsStr.split(",");
                for (String seat : seats) {
                    BookingItem item = new BookingItem();
                    item.setBooking(booking);
                    item.setSeatNumber(seat.trim());
                    // Proportional price per seat
                    item.setPrice(BigDecimal.valueOf(totalPaid / seats.length));
                    items.add(item);
                }
            } else {
                BookingItem item = new BookingItem();
                item.setBooking(booking);
                item.setSeatNumber("General");
                item.setPrice(BigDecimal.valueOf(totalPaid));
                items.add(item);
            }
            booking.setBookingItems(items);

            // Deduct available seats
            int qty = payload.get("quantity") != null ? Integer.parseInt(payload.get("quantity").toString()) : items.size();
            event.setAvailableSeats(Math.max(0, event.getAvailableSeats() - qty));
            eventRepository.save(event);

            Booking savedBooking = bookingRepository.save(booking);

            // 3. Create Ticket with QR text
            Ticket ticket = new Ticket();
            ticket.setBooking(savedBooking);
            ticket.setTicketNumber("TKT-" + savedBooking.getBookingId() + "-" + (int)(100 + Math.random() * 900));
            
            String qrText = "BookingID: " + savedBooking.getBookingId() + " | Event: " + event.getTitle() + " | Seats: " + seatsStr;
            ticket.setQrCodeText(qrText);
            ticket.setTicketStatus("VALID");
            ticketRepository.save(ticket);

            // 4. Create Payment
            Payment payment = new Payment();
            payment.setBooking(savedBooking);
            payment.setUser(user);
            payment.setAmount(BigDecimal.valueOf(totalPaid));
            payment.setRazorpayOrderId((String) payload.get("orderId"));
            payment.setRazorpayPaymentId((String) payload.get("paymentId"));
            payment.setRazorpaySignature((String) payload.get("signature"));
            payment.setStatus("SUCCESS");
            paymentRepository.save(payment);

            // 5. Create Notification
            Notification notification = new Notification();
            notification.setUser(user);
            notification.setTitle("Booking Confirmed! 🎉");
            notification.setMessage("Your ticket for " + event.getTitle() + " (Seats: " + (seatsStr != null ? seatsStr : "General") + ") is verified. Present QR Pass at the venue.");
            notification.setType("BOOKING_CONFIRMATION");
            notificationRepository.save(notification);

            return ResponseEntity.ok(Map.of(
                "bookingId", savedBooking.getBookingId(),
                "eventTitle", event.getTitle(),
                "date", event.getEventDate().toString(),
                "venue", event.getVenue(),
                "seats", seatsStr != null ? seatsStr : "General",
                "tier", payload.get("tier") != null ? payload.get("tier") : "STANDARD",
                "quantity", qty,
                "totalPaid", totalPaid,
                "status", "CONFIRMED"
            ));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @Autowired
    private com.smarteventhub.authservice.service.PdfService pdfService;

    @GetMapping("/{bookingId}/pdf")
    public ResponseEntity<byte[]> downloadTicketPdf(@PathVariable Long bookingId) {
        java.util.Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        java.util.Optional<Ticket> ticketOpt = ticketRepository.findByBooking_BookingId(bookingId);
        if (ticketOpt.isEmpty()) {
            return ResponseEntity.status(404).build();
        }

        Ticket ticket = ticketOpt.get();
        Booking booking = bookingOpt.get();
        Event event = booking.getEvent();

        String seatsStr = booking.getBookingItems().stream()
                .map(BookingItem::getSeatNumber)
                .reduce((a, b) -> a + ", " + b)
                .orElse("General");

        java.util.Map<String, Object> pdfData = java.util.Map.of(
            "eventTitle", event.getTitle(),
            "date", event.getEventDate().toString() + " | " + event.getStartTime().toString(),
            "venue", event.getVenue() + " (" + event.getCity() + ")",
            "seats", seatsStr,
            "tier", "STANDARD",
            "ticketNumber", ticket.getTicketNumber(),
            "totalPaid", booking.getTotalAmount().toString(),
            "paymentId", "pay_" + java.util.UUID.randomUUID().toString().substring(0,8).toUpperCase(),
            "transactionDate", booking.getBookingDate().toString(),
            "qrText", ticket.getQrCodeText()
        );

        byte[] pdfBytes = pdfService.generateTicketPdf(pdfData);

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "ticket-" + bookingId + ".pdf");
        
        return new ResponseEntity<>(pdfBytes, headers, org.springframework.http.HttpStatus.OK);
    }
}
