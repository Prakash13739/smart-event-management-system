package com.smarteventhub.authservice.repository;

import com.smarteventhub.authservice.entity.Booking;
import com.smarteventhub.authservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUser(User user);
    List<Booking> findByUser_UserId(Long userId);
}
