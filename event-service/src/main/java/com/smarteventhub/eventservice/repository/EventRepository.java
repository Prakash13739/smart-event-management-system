package com.smarteventhub.eventservice.repository;

import com.smarteventhub.eventservice.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {
}
