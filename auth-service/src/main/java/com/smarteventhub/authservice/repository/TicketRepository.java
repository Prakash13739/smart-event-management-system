package com.smarteventhub.authservice.repository;

import com.smarteventhub.authservice.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Optional<Ticket> findByTicketNumber(String ticketNumber);
    Optional<Ticket> findByBooking_BookingId(Long bookingId);
}
