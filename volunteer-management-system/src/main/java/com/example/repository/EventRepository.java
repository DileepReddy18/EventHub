package com.example.repository;

import com.example.model.entity.EventDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<EventDetails, Integer> {
    boolean existsByEventNameAndEventStartDate(String eventName, LocalDate eventStartDate);
    // Optional: add custom queries if needed
    List<EventDetails> findByEventStartDate(LocalDate eventStartDate);
}
