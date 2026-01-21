package com.example.service;

import com.example.model.entity.EventDetails;
import com.example.model.entity.RegistrationDetails;
import com.example.repository.EventRepository;
import com.example.repository.RegistrationRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class EventReminderScheduler {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    private final EmailService emailService;

    public EventReminderScheduler(
            EventRepository eventRepository,
            RegistrationRepository registrationRepository,
            EmailService emailService
    ) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
        this.emailService = emailService;
    }

    // ⏰ Runs every day at 9 AM
    //@Scheduled(cron = "0 * * * * *")
    @Scheduled(cron = "0 0 9 * * *")
    public void sendEventReminders() {

        LocalDate today = LocalDate.now();

        sendReminder(today.plusDays(3), "in 3 days");
        sendReminder(today.plusDays(1), "tomorrow");
        sendReminder(today, "today");
    }

    private void sendReminder(LocalDate eventDate, String label) {

        List<EventDetails> events =
                eventRepository.findByEventStartDate(eventDate);

        for (EventDetails event : events) {

            // ✅ Organizer reminder
            emailService.sendOrganizerEventReminder(
                    event.getOrganizerId(),
                    event.getEventName(),
                    label
            );

            // ✅ Volunteer reminders
            List<RegistrationDetails> registrations =
                    registrationRepository.findByEventIdAndStatus(
                            event.getEventId(),
                            "REGISTERED"
                    );

            for (RegistrationDetails reg : registrations) {
                emailService.sendVolunteerEventReminder(
                        reg.getVolunteerId(),
                        event.getEventName(),
                        label
                );
            }
        }
    }
}

