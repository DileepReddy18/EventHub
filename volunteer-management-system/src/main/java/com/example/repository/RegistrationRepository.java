package com.example.repository;

import com.example.model.entity.RegistrationDetails;
import com.example.model.entity.RegistrationId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface RegistrationRepository
        extends JpaRepository<RegistrationDetails, RegistrationId> {


    Optional<RegistrationDetails> findByEventIdAndVolunteerId(
            Integer eventId,
            String volunteerId
    );


    List<RegistrationDetails> findByEventIdAndStatus(
            Integer eventId,
            String status
    );


    List<RegistrationDetails> findByEventIdAndCheckInTrue(
            Integer eventId
    );
   // boolean existsByEventId(Integer eventId);
   @Modifying
   @Transactional
   @Query("DELETE FROM RegistrationDetails r WHERE r.eventId = :eventId")
   void deleteByEventId(Integer eventId);
}






/*package com.example.repository;

import com.example.model.entity.RegistrationDetails;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RegistrationRepository extends JpaRepository<RegistrationDetails, Integer> {

    Optional<RegistrationDetails> findByEventIdAndVolunteerId(Integer eventId, String volunteerId);
}*/
