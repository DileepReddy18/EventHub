package com.example.controller;

import com.example.model.dto.*;
import com.example.service.EventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/event")
@CrossOrigin("*")
public class EventController {

    @Autowired
    private EventService eventService;

    // ---------------- CREATE ----------------
    @PostMapping("/create")
    public EventResponse createEvent(@RequestBody EventCreateRequest request) {
        return eventService.createEvent(request);
    }

    // ---------------- UPDATE ----------------
    @PutMapping("/update")
    public EventResponse updateEvent(@RequestBody EventUpdateRequest request) {
        return eventService.updateEvent(request);
    }

    // ---------------- DELETE ----------------
    @DeleteMapping("/delete/{eventId}")
    public String deleteEvent(
            @PathVariable Integer eventId,
            @RequestParam String sessionId) {

        return eventService.deleteEvent(eventId, sessionId);
    }

    /*@DeleteMapping("/delete/{eventId}")
    public String deleteEvent(@PathVariable Integer eventId) {
        return eventService.deleteEvent(eventId);
    }
    /*@DeleteMapping("/delete")
    public String deleteEvent(@RequestParam("eventId") Integer eventId) {
        return eventService.deleteEvent(eventId);
    }*/
    // -------- LIST EVENTS BY STATUS --------
    @GetMapping("/list/status/{status}")
    public List<EventListResponseDTO> listEventsByStatus(@PathVariable String status) {
        return eventService.listEventsByStatus(status);
    }

    // -------- GET EVENT BY ID --------
    @GetMapping("/list/{eventId}")
    public EventListResponseDTO getEventById(@PathVariable Integer eventId) {
        return eventService.getEventById(eventId);
    }
    @PostMapping("/register")
    public EventStatusResponse register(@RequestBody EventRegisterRequest request) {
        return eventService.registerEvent(request);
    }

    @PostMapping("/unregister")
    public EventStatusResponse unregister(@RequestBody EventRegisterRequest request) {
        return eventService.unregisterEvent(request);
    }

    @PostMapping("/feedback")
    public EventStatusResponse feedback(@RequestBody EventFeedbackRequest request) {
        return eventService.submitFeedback(request);
    }
    // ========== API 8 ==========
    @GetMapping("/{eventId}/registrations")
    public EventRegistrationsResponse getRegistrations(
            @PathVariable Integer eventId) {
        return eventService.getEventRegistrations(eventId);
    }

    // ========== API 9 ==========
    @PostMapping("/checkin")
    public EventStatusResponse checkIn(
            @RequestBody EventCheckInRequest request) {
        return eventService.checkIn(request);
    }

    // ========== API 10 ==========
    @GetMapping("/{eventId}/participants")
    public EventRegistrationsResponse getParticipants(
            @PathVariable Integer eventId) {
        return eventService.getParticipants(eventId);
    }

    @GetMapping("/my-events/organizer")
    public List<MyEventResponseDTO> organizerMyEvents(
            @RequestParam String sessionId) {

        return eventService.getOrganizerMyEvents(sessionId);
    }

    @GetMapping("/my-events/volunteer")
    public List<MyEventResponseDTO> volunteerMyEvents(
            @RequestParam String sessionId) {

        return eventService.getVolunteerMyEvents(sessionId);
    }


}
