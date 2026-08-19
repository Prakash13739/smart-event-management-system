package com.smarteventhub.authservice.repository;

import com.smarteventhub.authservice.entity.EventCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EventCategoryRepository extends JpaRepository<EventCategory, Integer> {
    Optional<EventCategory> findByCategoryName(String categoryName);
}
