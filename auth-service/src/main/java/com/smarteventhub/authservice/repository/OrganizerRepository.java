package com.smarteventhub.authservice.repository;

import com.smarteventhub.authservice.entity.Organizer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OrganizerRepository extends JpaRepository<Organizer, Long> {
    Optional<Organizer> findByUser_UserId(Long userId);
}
