package com.example.service;

import com.example.model.dto.*;
import com.example.model.entity.*;
import com.example.repository.EventRepository;
import com.example.repository.RegistrationRepository;
import com.example.repository.UserRepository;
import com.example.repository.UserSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private RegistrationRepository registrationRepository;
    @Autowired
    private UserSessionRepository sessionRepository;

    @Autowired
    private UserRepository userRepository;


    // Create Event
    private EventDetails validateEventOrganizer(Integer eventId, String sessionId) {

        // Validate organizer & get email
        String organizerEmail = validateOrganizer(sessionId);

        EventDetails event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        // ❌ Only creator allowed
        if (!organizerEmail.equals(event.getOrganizerId())) {
            throw new RuntimeException(
                    "You are not allowed to perform this action for this event"
            );
        }

        return event;
    }


    private String validateOrganizer(String sessionId) {

        if (sessionId == null) {
            throw new RuntimeException("SessionId is required");
        }

        UserSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Invalid session. Please login again"));

        UserDetails user = userRepository.findByEmailId(session.getEmailId());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (user.getUserRole() != UserRole.ORGANIZER) {
            throw new RuntimeException("Your role is VOLUNTEER. You are not allowed to perform this action");
        }

        return user.getEmailId(); // organizer email
    }

    private UserDetails validateVolunteer(String sessionId) {

        UserSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Invalid session. Please login again"));

        UserDetails user = userRepository.findByEmailId(session.getEmailId());

        if (user == null)
            throw new RuntimeException("User not found");

        if (user.getUserRole() != UserRole.VOLUNTEER)
            throw new RuntimeException("Only volunteers can perform this action");

        return user;
    }

    public EventResponse createEvent(EventCreateRequest request) {

        EventResponse response = new EventResponse();

        try {
            // 🔐 Role validation
            String organizerEmail = validateOrganizer(request.getSessionId());

            boolean exists = eventRepository.existsByEventNameAndEventStartDate(
                    request.getEventName(),
                    request.getEventStartDate()
            );

            if (request.getEventStartDate().isBefore(LocalDate.now())) {
                response.setStatus("failed");
                response.setMessage("Give correct date");
                return response;
            }

            if (exists) {
                response.setStatus("failed");
                response.setMessage("Event already exists with same name and start date");
                return response;
            }

            EventDetails event = new EventDetails();
            event.setEventName(request.getEventName());
            event.setDescription(request.getDescription());
            event.setAddress(request.getAddress());
            event.setCity(request.getCity());
            event.setEventStartDate(request.getEventStartDate());
            event.setEventEndDate(request.getEventEndDate());
            event.setMaxAllowedRegistrations(request.getMaxAllowedRegistrations());
            event.setRegistrationAllowed(request.getRegistrationAllowed());
            event.setOrganizerId(organizerEmail); // ✅ from session

            EventDetails savedEvent = eventRepository.save(event);

            emailService.sendOrganizerEventCreatedMail(
                    organizerEmail,
                    savedEvent.getEventName(),
                    savedEvent.getEventStartDate(),
                    savedEvent.getEventEndDate()
            );

            response.setStatus("created");
            response.setEventId(savedEvent.getEventId());
            response.setMessage("Event created successfully");

        } catch (RuntimeException e) {
            response.setStatus("failed");
            response.setMessage(e.getMessage());
        }

        return response;
    }


    /*public EventResponse createEvent(EventCreateRequest request) {

        boolean exists = eventRepository.existsByEventNameAndEventStartDate(
                request.getEventName(),
                request.getEventStartDate()
        );
        EventResponse response1 = new EventResponse();


        if (request.getEventStartDate().isBefore(LocalDate.now())) {
            response1.setStatus("failed");
            response1.setMessage("Give correct date");
            return response1;
        }

        if (exists) {
            EventResponse res = new EventResponse();
            res.setStatus("failed");
            res.setMessage("Event already exists with same name and start date");
            return res;
        }

        EventDetails event = new EventDetails();
        event.setEventName(request.getEventName());
        event.setDescription(request.getDescription());
        event.setAddress(request.getAddress());
        event.setCity(request.getCity());
        event.setEventStartDate(request.getEventStartDate());
        event.setEventEndDate(request.getEventEndDate());
        event.setMaxAllowedRegistrations(request.getMaxAllowedRegistrations());
        event.setOrganizerId(request.getOrganizerId());
        event.setRegistrationAllowed(request.getRegistrationAllowed());

        EventDetails savedEvent = eventRepository.save(event);

        EventResponse response = new EventResponse();
        response.setStatus("created");
        response.setEventId(savedEvent.getEventId());
        response.setMessage("Event created successfully");
        return response;
    }*/

    // Update Event
    public EventResponse updateEvent(EventUpdateRequest request) {

        EventResponse response = new EventResponse();

        try {
            // 🔐 Organizer validation
            //validateOrganizer(request.getSessionId());
            EventDetails event1 = validateEventOrganizer(
                    request.getEventId(),
                    request.getSessionId()
            );

            EventDetails event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new RuntimeException("Event not found"));
            LocalDate today = LocalDate.now();

            // ❌ UPCOMING ONLY rule
            if (!event.getEventStartDate().isAfter(today)) {
                response.setStatus("failed");
                response.setMessage(
                        "Update is possible only for upcoming " +
                                "events"
                );
                return response;
            }

            List<String> updatedFields = new ArrayList<>();

            if (request.getEventName() != null && !request.getEventName().isBlank()) {
                event.setEventName(request.getEventName());
                updatedFields.add("name");
            }

            if (request.getAddress() != null && !request.getAddress().isBlank()) {
                event.setAddress(request.getAddress());
                updatedFields.add("address");
            }

            if (request.getCity() != null && !request.getCity().isBlank()) {
                event.setCity(request.getCity());
                updatedFields.add("city");
            }

            if (request.getEventStartDate() != null) {
                event.setEventStartDate(request.getEventStartDate());
                updatedFields.add("start date");
            }

            if (request.getEventEndDate() != null) {
                event.setEventEndDate(request.getEventEndDate());
                updatedFields.add("end date");
            }

            if (request.getMaxAllowedRegistrations() != null) {
                event.setMaxAllowedRegistrations(request.getMaxAllowedRegistrations());
                updatedFields.add("maximum registrations");
            }

            if (request.getRegistrationAllowed() != null) {
                event.setRegistrationAllowed(request.getRegistrationAllowed());
                updatedFields.add("registration allowed");
            }

            if (updatedFields.isEmpty()) {
                response.setStatus("failed");
                response.setMessage("No fields provided to update");
                return response;
            }

            eventRepository.save(event);

            response.setStatus("success");
            response.setEventId(event.getEventId());
            response.setMessage(
                    "Updated successfully: " + String.join(", ", updatedFields)
            );

        } catch (RuntimeException e) {
            response.setStatus("failed");
            response.setMessage(e.getMessage());
        }

        return response;
    }



/*
    @Autowired
    private EmailService emailService;

    public String deleteEvent(Integer eventId, String sessionId) {

        // 1️⃣ Validate organizer
        EventDetails event = validateEventOrganizer(eventId, sessionId);

        String organizerEmail = event.getOrganizerId();
        String eventName = event.getEventName();

        // 2️⃣ Registered volunteers
        List<RegistrationDetails> registrations =
                registrationRepository
                        .findByEventIdAndStatus(eventId, "REGISTERED");

        // 3️⃣ Email to volunteers
        for (RegistrationDetails reg : registrations) {

            String volunteerEmail = reg.getVolunteerId();

            emailService.sendEventCancelledMail(
                    volunteerEmail,
                    "Event Cancelled: " + eventName,
                    volunteerEmail,   // replace with name if you have it
                    eventName
            );
        }

        // 4️⃣ Email to organizer (CONFIRMATION)
        emailService.sendEventCancelledMail(
                organizerEmail,
                "Event Deleted Successfully",
                organizerEmail,
                eventName
        );

        // 5️⃣ Delete registrations
        registrationRepository.deleteAll(registrations);

        // 6️⃣ Delete event
        eventRepository.delete(event);

        return "Event deleted and HTML emails sent successfully";
    }

*/

    @Autowired
    private EmailService emailService;

    public String deleteEvent(Integer eventId, String sessionId) {

        // 1️⃣ Validate organizer
        EventDetails event = validateEventOrganizer(eventId, sessionId);

        String organizerEmail = event.getOrganizerId();
        String eventName = event.getEventName();

        // 2️⃣ Registered volunteers
        List<RegistrationDetails> registrations =
                registrationRepository.findByEventIdAndStatus(eventId, "REGISTERED");

        // 3️⃣ Email to volunteers
        for (RegistrationDetails reg : registrations) {
            String volunteerEmail = reg.getVolunteerId();

            emailService.sendVolunteerEventCancelledMail(
                    volunteerEmail,
                    volunteerEmail, // or name if available
                    eventName
            );
        }

        // 4️⃣ Email to organizer (DIFFERENT CONTENT)
        emailService.sendOrganizerEventDeletedMail(
                organizerEmail,
                eventName
        );

        // 5️⃣ Delete registrations
        registrationRepository.deleteAll(registrations);

        // 6️⃣ Delete event
        eventRepository.delete(event);

        return "Event deleted and emails sent successfully";
    }


    /* DELETE EVENT
    @Autowired
    private com.example.service.EmailService emailService;

    public String deleteEvent(Integer eventId, String sessionId) {

        // 1️⃣ Validate organizer & ownership
        EventDetails event = validateEventOrganizer(eventId, sessionId);
        String organizerEmail = event.getOrganizerId();

        // 2️⃣ Fetch registered volunteers
        List<RegistrationDetails> registrations =
                registrationRepository.findByEventIdAndStatus(eventId, "REGISTERED");

        // 3️⃣ Send email to volunteers
        for (RegistrationDetails reg : registrations) {

            String volunteerEmail = reg.getVolunteerId();

            String volunteerMailBody = """
                <html>
                <body>
                    <p>Hi <strong>%s</strong>,</p>
                    <p>
                        The event <strong>%s</strong> that you registered for
                        has been deleted by the organizer.
                    </p>
                    <p>You can explore and enroll in other upcoming events.</p>
                    <p>
                        Regards,<br>
                        <strong>Volunteer Management Team</strong>
                    </p>
                </body>
                </html>
                """.formatted(volunteerEmail, event.getEventName());

            emailService.sendHtmlMail(
                    volunteerEmail,
                    "Event Deleted: " + event.getEventName(),
                    volunteerMailBody
            );
        }

        // 4️⃣ Send confirmation email to organizer
        String organizerMailBody = """
            <html>
            <body>
                <p>Hi <strong>%s</strong>,</p>
                <p>
                    Your event <strong>%s</strong> has been successfully deleted.
                </p>
                <p>
                    All registered volunteers have been notified.
                </p>
                <p>
                    Regards,<br>
                    <strong>Volunteer Management Team</strong>
                </p>
            </body>
            </html>
            """.formatted(organizerEmail, event.getEventName());

        emailService.sendHtmlMail(
                organizerEmail,
                "Event Deleted Successfully",
                organizerMailBody
        );

        // 5️⃣ Delete registrations FIRST (avoid FK issue)
        registrationRepository.deleteAll(registrations);

        // 6️⃣ Delete event
        eventRepository.delete(event);

        return "Event deleted successfully and emails sent";
    }
*/




    // -------- LIST EVENTS BY STATUS --------
    public List<EventListResponseDTO> listEventsByStatus(String status) {

        List<EventDetails> allEvents = eventRepository.findAll();
        List<EventListResponseDTO> response = new ArrayList<>();

        LocalDate today = LocalDate.now();

        for (EventDetails event : allEvents) {

            boolean matches = false;

            if ("UPCOMING".equalsIgnoreCase(status)
                    && event.getEventStartDate().isAfter(today)) {
                matches = true;
            }

            if ("ONGOING".equalsIgnoreCase(status)
                    && !event.getEventStartDate().isAfter(today)
                    && !event.getEventEndDate().isBefore(today)) {
                matches = true;
            }

            if ("COMPLETED".equalsIgnoreCase(status)
                    && event.getEventEndDate().isBefore(today)) {
                matches = true;
            }

            if (matches) {
                //response.add(mapToListDTO(event));
                EventListResponseDTO dto = mapToListDTO(event);
                dto.setStatus(status.toUpperCase()); // ✅ FIX
                response.add(dto);
            }
        }

        return response;
    }

    // -------- GET EVENT BY ID --------
    public EventListResponseDTO getEventById(Integer eventId) {

        EventDetails event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        return mapToListDTO(event);
    }
    // ================= REGISTER EVENT =================
    public EventStatusResponse registerEvent(EventRegisterRequest request) {

        EventStatusResponse response = new EventStatusResponse();

        try {
            // 1️⃣ Validate volunteer
            UserDetails volunteer = validateVolunteer(request.getSessionId());

            // 2️⃣ Fetch event
            EventDetails event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new RuntimeException("Event not found"));

            LocalDate today = LocalDate.now();

            // ❌ COMPLETED EVENT → BLOCK
            if (event.getEventEndDate().isBefore(today)) {
                response.setStatus("failed");
                response.setMessage(
                        "The event was completed. Please register for another event"
                );
                return response;
            }

            // 3️⃣ Count current registrations
            int registeredCount = registrationRepository
                    .findByEventIdAndStatus(event.getEventId(), "REGISTERED")
                    .size();

            // ❌ MAX REGISTRATIONS FULL → BLOCK
            if (registeredCount >= event.getMaxAllowedRegistrations()) {
                response.setStatus("failed");
                response.setMessage("Maximum registrations reached");
                return response;
            }

            // 4️⃣ Check existing registration
            Optional<RegistrationDetails> existing =
                    registrationRepository.findByEventIdAndVolunteerId(
                            event.getEventId(),
                            volunteer.getEmailId()
                    );

            if (existing.isPresent()) {

                RegistrationDetails reg = existing.get();

                // 🔁 Re-register allowed
                if ("UNREGISTERED".equalsIgnoreCase(reg.getStatus())) {
                    reg.setStatus("REGISTERED");
                    registrationRepository.save(reg);

                    response.setStatus("success");
                    response.setMessage("Re-registered successfully");
                    return response;
                }

                response.setStatus("failed");
                response.setMessage("Already registered for this event");
                return response;
            }

            // 5️⃣ Fresh registration
            RegistrationDetails reg = new RegistrationDetails();
            reg.setEventId(event.getEventId());
            reg.setVolunteerId(volunteer.getEmailId());
            reg.setStatus("REGISTERED");
            reg.setCheckIn(false);

            registrationRepository.save(reg);

            /* Email Sending for Registration */
            emailService.sendVolunteerRegisteredMail(
                    volunteer.getEmailId(),
                    volunteer.getEmailId(),
                    event.getEventName()
            );

            // 📧 Mail to organizer
            emailService.sendOrganizerVolunteerRegisteredMail(
                    event.getOrganizerId(),
                    volunteer.getEmailId(),
                    event.getEventName(),
                    //event.getEventStartDate().toLocalDate(),
                    //event.getEventEndDate().toLocalDate()
                    event.getEventStartDate(),
                    event.getEventEndDate()
            );

            response.setStatus("success");
            response.setMessage("Registered successfully");

        } catch (RuntimeException e) {
            response.setStatus("failed");
            response.setMessage(e.getMessage());
        }

        return response;
    }

    /*public EventStatusResponse registerEvent(EventRegisterRequest request) {

        EventStatusResponse response = new EventStatusResponse();

        // 1️⃣ Validate session
        UserSession session = sessionRepository.findById(request.getSessionId())
                .orElse(null);

        if (session == null) {
            response.setStatus("failed");
            response.setMessage("Invalid session. Please login again");
            return response;
        }

        UserDetails user = userRepository.findByEmailId(session.getEmailId());

        // 2️⃣ Role check
        if (user.getUserRole() != UserRole.VOLUNTEER) {
            response.setStatus("failed");
            response.setMessage("Only volunteers can register for events");
            return response;
        }

        // 3️⃣ Event validation
        EventDetails event = eventRepository.findById(request.getEventId())
                .orElse(null);

        if (event == null) {
            response.setStatus("failed");
            response.setMessage("Event not found");
            return response;
        }

        LocalDate today = LocalDate.now();

        // ❌ Completed event
        if (event.getEventEndDate().isBefore(today)) {
            response.setStatus("failed");
            response.setMessage("The event was completed. Please register for another event");
            return response;
        }

        // ❌ Event already started
        if (!event.getEventStartDate().isAfter(today)) {
            response.setStatus("failed");
            response.setMessage("Event already started. Registration closed");
            return response;
        }

        // 4️⃣ Max registration check
        int registeredCount =
                registrationRepository.findByEventIdAndStatus(
                        request.getEventId(), "REGISTERED"
                ).size();

        if (registeredCount >= event.getMaxAllowedRegistrations()) {
            response.setStatus("failed");
            response.setMessage("Maximum registrations reached");
            return response;
        }

        // 5️⃣ Check previous registration
        Optional<RegistrationDetails> existing =
                registrationRepository.findByEventIdAndVolunteerId(
                        request.getEventId(), user.getEmailId()
                );

        if (existing.isPresent()) {

            RegistrationDetails reg = existing.get();

            // 🔁 Re-register logic
            if ("UNREGISTERED".equalsIgnoreCase(reg.getStatus())) {
                reg.setStatus("REGISTERED");
                registrationRepository.save(reg);

                response.setStatus("success");
                response.setMessage("Re-registered successfully");
                return response;
            }

            response.setStatus("failed");
            response.setMessage("Already registered for this event");
            return response;
        }

        // 6️⃣ New registration
        RegistrationDetails reg = new RegistrationDetails();
        reg.setEventId(request.getEventId());
        reg.setVolunteerId(user.getEmailId());
        reg.setStatus("REGISTERED");
        reg.setCheckIn(false);

        registrationRepository.save(reg);

        response.setStatus("success");
        response.setMessage("Registered successfully");
        return response;
    }*/
    public EventStatusResponse unregisterEvent(EventRegisterRequest request) {

        EventStatusResponse response = new EventStatusResponse();

        try {
            UserDetails volunteer = validateVolunteer(request.getSessionId());

            RegistrationDetails reg = registrationRepository
                    .findByEventIdAndVolunteerId(
                            request.getEventId(),
                            volunteer.getEmailId()
                    )
                    .orElseThrow(() -> new RuntimeException("Registration not found"));

            reg.setStatus("UNREGISTERED");
            reg.setCheckIn(false);
            registrationRepository.save(reg);

            /* event Unregister Mail*/
            EventDetails event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new RuntimeException("Event not found"));

            // 📧 SEND UNREGISTER SUCCESS EMAIL
            emailService.sendVolunteerUnregisteredMail(
                    volunteer.getEmailId(),     // to
                    volunteer.getEmailId(),     // name
                    event.getEventName()
            );

            // 📧 Mail to organizer
            emailService.sendOrganizerVolunteerUnregisteredMail(
                    event.getOrganizerId(),        // organizer email
                    volunteer.getEmailId(),        // volunteer name/email
                    event.getEventName()
            );

            response.setStatus("success");
            response.setMessage("Successfully unregistered from event");

        } catch (RuntimeException e) {
            response.setStatus("failed");
            response.setMessage(e.getMessage());
        }

        return response;
    }

    /*public EventStatusResponse registerEvent(EventRegisterRequest request) {

        EventStatusResponse response = new EventStatusResponse();

        if (!eventRepository.existsById(request.getEventId())) {
            response.setStatus("failed");
            response.setMessage("Event does not exist");
            return response;
        }

        Optional<RegistrationDetails> existing =
                registrationRepository.findByEventIdAndVolunteerId(
                        request.getEventId(), request.getEmailId()
                );

        if (existing.isPresent()) {
            response.setStatus("failed");
            response.setMessage("Already registered for this event");
            return response;
        }

        RegistrationDetails reg = new RegistrationDetails();
        reg.setEventId(request.getEventId());
        reg.setVolunteerId(request.getEmailId());
        reg.setStatus("REGISTERED");

        registrationRepository.save(reg);

        response.setStatus("success");
        response.setMessage("Registered successfully");
        return response;
    }*/

    // ================= UNREGISTER EVENT =================
    /*public EventStatusResponse unregisterEvent(EventRegisterRequest request) {

        RegistrationDetails reg = registrationRepository
                .findByEventIdAndVolunteerId(request.getEventId(), request.getEmailId())
                .orElseThrow(() -> new RuntimeException("Registration not found"));

        reg.setStatus("UNREGISTERED");
        registrationRepository.save(reg);

        EventStatusResponse response = new EventStatusResponse();
        response.setStatus("un-registered");
        response.setMessage("Successfully unregistered from event");
        return response;
    }*/

    // ================= EVENT FEEDBACK =================
    public EventStatusResponse submitFeedback(EventFeedbackRequest request) {

        EventStatusResponse response = new EventStatusResponse();

        try {
            // 🔎 Fetch event
            EventDetails event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new RuntimeException("Event not found"));

            LocalDate today = LocalDate.now();

            // ❌ Allow feedback ONLY after event completed
            if (!event.getEventEndDate().isBefore(today)) {
                response.setStatus("failed");
                response.setMessage("Feedback allowed only after event is completed");
                return response;
            }

            // 🔎 Fetch registration
            RegistrationDetails reg = registrationRepository
                    .findByEventIdAndVolunteerId(
                            request.getEventId(),
                            request.getEmailId()
                    )
                    .orElseThrow(() ->
                            new RuntimeException("User not registered for event")
                    );

            // ❌ Feedback only once
            if (reg.getRating() != null) {
                response.setStatus("failed");
                response.setMessage("Feedback is possible only one time");
                return response;
            }

            // ✅ Save feedback
            reg.setRating(request.getRating());
            registrationRepository.save(reg);

            response.setStatus("success");
            response.setMessage("Thanks for your feedback!");

        } catch (RuntimeException e) {
            response.setStatus("failed");
            response.setMessage(e.getMessage());
        }

        return response;
    }

    /*public EventStatusResponse submitFeedback(EventFeedbackRequest request) {

        RegistrationDetails reg = registrationRepository
                .findByEventIdAndVolunteerId(request.getEventId(), request.getEmailId())
                .orElseThrow(() -> new RuntimeException("User not registered for event"));

        reg.setRating(request.getRating());
        registrationRepository.save(reg);

        // Optional: update event rating
        EventDetails event = eventRepository.findById(request.getEventId()).orElse(null);
        if (event != null) {
            event.setRating(request.getRating().floatValue());
            eventRepository.save(event);
        }

        EventStatusResponse response = new EventStatusResponse();
        response.setStatus("success");
        response.setMessage("Thanks for rating!");
        return response;
    }*/

    // ================== API 8 ==================
    public EventRegistrationsResponse getEventRegistrations(Integer eventId) {

        if (!eventRepository.existsById(eventId)) {
            throw new RuntimeException("Event not found");
        }

        List<RegistrationDetails> registrations =
                registrationRepository.findByEventIdAndStatus(eventId, "REGISTERED");

        List<String> volunteers = new ArrayList<>();
        for (RegistrationDetails reg : registrations) {
            volunteers.add(reg.getVolunteerId());
        }

        EventRegistrationsResponse response = new EventRegistrationsResponse();
        response.setTotalRegistrations(volunteers.size());
        response.setVolunteers(volunteers);

        return response;
    }

    // ================== API 9 ==================
    public EventStatusResponse checkIn(EventCheckInRequest request) {

        EventStatusResponse response = new EventStatusResponse();

        try {
            // 🔐 Validate organizer
            //validateOrganizer(request.getSessionId());
            EventDetails event1 = validateEventOrganizer(
                    request.getEventId(),
                    request.getSessionId()
            );
            // 🔎 Fetch event
            EventDetails event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new RuntimeException("Event not found"));

            LocalDate today = LocalDate.now();

            // ❌ Only ONGOING events allowed
            if (event.getEventStartDate().isAfter(today) ||
                    event.getEventEndDate().isBefore(today)) {

                response.setStatus("failed");
                response.setMessage(
                        "Check-in is allowed only for ongoing events"
                );
                return response;
            }

            // 🔎 Fetch registration
            RegistrationDetails reg = registrationRepository
                    .findByEventIdAndVolunteerId(
                            request.getEventId(),
                            request.getVolunteerEmail()
                    )
                    .orElseThrow(() ->
                            new RuntimeException("Volunteer is not registered for this event")
                    );

            // ❌ Must be REGISTERED
            if (!"REGISTERED".equalsIgnoreCase(reg.getStatus())) {
                response.setStatus("failed");
                response.setMessage("Volunteer is not in REGISTERED state");
                return response;
            }

            // ❌ Prevent duplicate check-in
            if (Boolean.TRUE.equals(reg.getCheckIn())) {
                response.setStatus("failed");
                response.setMessage("Volunteer already checked in");
                return response;
            }

            // ✅ Check-in success
            reg.setCheckIn(true);
            registrationRepository.save(reg);

            response.setStatus("success");
            response.setMessage("Volunteer check-in successful");

        } catch (RuntimeException e) {
            response.setStatus("failed");
            response.setMessage(e.getMessage());
        }

        return response;
    }

    /*public EventStatusResponse checkIn(EventCheckInRequest request) {

        EventStatusResponse response = new EventStatusResponse();

        try {
            EventDetails event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new RuntimeException("Event not found"));

            LocalDate today = LocalDate.now();

            if (event.getEventStartDate().isAfter(today) ||
                    event.getEventEndDate().isBefore(today)) {

                response.setStatus("failed");
                response.setMessage(
                        "Check-in is not possible because the event is not started or already completed"
                );
                return response;
            }

            RegistrationDetails reg = registrationRepository
                    .findByEventIdAndVolunteerId(
                            request.getEventId(),
                            request.getEmailId()
                    )
                    .orElseThrow(() -> new RuntimeException("User not registered"));

            if (!"REGISTERED".equalsIgnoreCase(reg.getStatus())) {
                response.setStatus("failed");
                response.setMessage("User is not registered for this event");
                return response;
            }

            if (Boolean.TRUE.equals(reg.getCheckIn())) {
                response.setStatus("failed");
                response.setMessage("User already checked in");
                return response;
            }

            reg.setCheckIn(true);
            registrationRepository.save(reg);

            response.setStatus("success");
            response.setMessage("Check-in successful");

        } catch (RuntimeException e) {
            response.setStatus("failed");
            response.setMessage(e.getMessage());
        }

        return response;
    }*/



    // ================== API 10 ==================
    public EventRegistrationsResponse getParticipants(Integer eventId) {

        if (!eventRepository.existsById(eventId)) {
            throw new RuntimeException("Event not found");
        }

        List<RegistrationDetails> participants =
                registrationRepository.findByEventIdAndCheckInTrue(eventId);

        List<String> volunteers = new ArrayList<>();
        for (RegistrationDetails reg : participants) {
            volunteers.add(reg.getVolunteerId());
        }

        EventRegistrationsResponse response = new EventRegistrationsResponse();
        response.setTotalRegistrations(volunteers.size());
        response.setVolunteers(volunteers);

        return response;
    }
    private String getEventStatus(EventDetails event) {

        LocalDate today = LocalDate.now();

        if (event.getEventStartDate().isAfter(today)) {
            return "UPCOMING";
        }
        if (!event.getEventEndDate().isBefore(today)) {
            return "ONGOING";
        }
        return "COMPLETED";
    }
    // ==============================
    // ORGANIZER - MY EVENTS
    // ==============================
    public List<MyEventResponseDTO> getOrganizerMyEvents(String sessionId) {

        UserSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Invalid session"));

        UserDetails user = userRepository.findByEmailId(session.getEmailId());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (user.getUserRole() != UserRole.ORGANIZER) {
            throw new RuntimeException("Only organizers can access this");
        }

        String organizerEmail = user.getEmailId();

        List<EventDetails> events = eventRepository.findAll();
        List<MyEventResponseDTO> response = new ArrayList<>();

        for (EventDetails event : events) {

            if (!organizerEmail.equals(event.getOrganizerId())) continue;

            MyEventResponseDTO dto = new MyEventResponseDTO();
            dto.setEventId(event.getEventId());
            dto.setEventName(event.getEventName());
            dto.setDescription(event.getDescription());
            dto.setAddress(event.getAddress()); // ✅ VERY IMPORTANT
            dto.setCity(event.getCity());
            dto.setStartDate(event.getEventStartDate());
            dto.setEndDate(event.getEventEndDate());
            dto.setStatus(getEventStatus(event));

            response.add(dto);
        }

        return response;
    }

    // ==============================
    // VOLUNTEER - MY EVENTS
    // ==============================
    public List<MyEventResponseDTO> getVolunteerMyEvents(String sessionId) {

        UserSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Invalid session"));

        UserDetails user = userRepository.findByEmailId(session.getEmailId());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (user.getUserRole() != UserRole.VOLUNTEER) {
            throw new RuntimeException("Only volunteers can access this");
        }

        String volunteerEmail = user.getEmailId();

        List<RegistrationDetails> registrations = registrationRepository.findAll();
        List<MyEventResponseDTO> response = new ArrayList<>();

        for (RegistrationDetails reg : registrations) {

            if (!volunteerEmail.equals(reg.getVolunteerId())) continue;

            EventDetails event = eventRepository
                    .findById(reg.getEventId())
                    .orElse(null);

            if (event == null) continue;

            MyEventResponseDTO dto = new MyEventResponseDTO();
            dto.setEventId(event.getEventId());
            dto.setEventName(event.getEventName());
            dto.setDescription(event.getDescription());
            dto.setAddress(event.getAddress()); // ✅ VERY IMPORTANT
            dto.setCity(event.getCity());
            dto.setStartDate(event.getEventStartDate());
            dto.setEndDate(event.getEventEndDate());
            dto.setStatus(getEventStatus(event));

            dto.setRegistrationStatus(reg.getStatus());
            dto.setFeedbackGiven(reg.getRating() != null);

            response.add(dto);
        }

        return response;
    }

    // -------- COMMON MAPPER --------
    private EventListResponseDTO mapToListDTO(EventDetails event) {

        EventListResponseDTO dto = new EventListResponseDTO();
        dto.setEventId(event.getEventId());
        dto.setName(event.getEventName());
        dto.setDescription(event.getDescription());
        dto.setAddress(event.getAddress());
        dto.setCity(event.getCity());
        dto.setStartDate(event.getEventStartDate());
        dto.setEndDate(event.getEventEndDate());
        dto.setVolunteersNeeded(event.getMaxAllowedRegistrations());
        dto.setRegistrationAllowed(event.getRegistrationAllowed());
        dto.setRating(event.getRating());
        dto.setOrganizerId(event.getOrganizerId());

        return dto;
    }
}

