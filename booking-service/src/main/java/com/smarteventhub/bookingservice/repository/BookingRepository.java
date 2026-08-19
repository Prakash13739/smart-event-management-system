package com.smarteventhub.bookingservice.repository;

import com.smarteventhub.bookingservice.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {
}
