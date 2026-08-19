package com.smarteventhub.bookingservice.service;

import com.smarteventhub.bookingservice.entity.Booking;
import com.smarteventhub.bookingservice.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Transactional
    public Booking reserveSeatsAndCreateBooking(Booking booking) {
        // Logic to lock seats using REST call to event-service or shared DB
        // For microservices, it's better to call event-service via Feign or RestTemplate
        // to atomically lock seats. 

        booking.setStatus("PENDING_PAYMENT");
        return bookingRepository.save(booking);
    }

    @Transactional
    public void confirmBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId).orElseThrow();
        booking.setStatus("CONFIRMED");
        bookingRepository.save(booking);
        // Call event-service to mark seats as BOOKED
        // Call notification-service to send WebSocket alert
    }
}
