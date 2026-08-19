package com.smarteventhub.authservice.repository;

import com.smarteventhub.authservice.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByEventStatus(String status);
    List<Event> findByCity(String city);
}
