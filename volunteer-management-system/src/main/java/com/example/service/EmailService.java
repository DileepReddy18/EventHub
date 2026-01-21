/*package com.example.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    public void sendEventCancelledMail(
            String toEmail,
            String subject,
            String userName,
            String eventName
    ) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            Context context = new Context();
            context.setVariable("volunteerName", userName);
            context.setVariable("eventName", eventName);
            context.setVariable(
                    "eventsPageUrl",
                    "http://localhost:3000/events"
            );

            String html =
                    templateEngine.process("event-cancelled", context);

            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);

        } catch (Exception e) {
            throw new RuntimeException("Email send failed", e);
        }
    }
}*/

package com.example.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import java.time.LocalDate;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    public EmailService(JavaMailSender mailSender,
                        SpringTemplateEngine templateEngine) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }

    // ✅ Volunteer mail
    public void sendVolunteerEventCancelledMail(
            String to,
            String volunteerName,
            String eventName
    ) {
        Context context = new Context();
        context.setVariable("volunteerName", volunteerName);
        context.setVariable("eventName", eventName);

        sendHtmlMail(
                to,
                "Event Cancelled: " + eventName,
                "event-cancelled-volunteer",
                context
        );
    }

    // ✅ Organizer mail
    public void sendOrganizerEventDeletedMail(
            String to,
            String eventName
    ) {
        Context context = new Context();
        context.setVariable("organizerEmail", to);
        context.setVariable("eventName", eventName);

        sendHtmlMail(
                to,
                "Event Deleted Successfully",
                "event-cancelled-organizer",
                context
        );
    }

    private void sendHtmlMail(
            String to,
            String subject,
            String templateName,
            Context context
    ) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            String html = templateEngine.process(templateName, context);

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);

        } catch (Exception e) {
            // ❌ DO NOT THROW
            System.err.println("Email failed to " + to + ": " + e.getMessage());
        }
    }


    /*    private void sendHtmlMail(
            String to,
            String subject,
            String templateName,
            Context context
    ) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);

            String html = templateEngine.process(templateName, context);

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);

        } catch (Exception e) {
            throw new RuntimeException("Failed to send email to " + to, e);
        }
    }
*/
    // ✅ Volunteer registered mail
    public void sendVolunteerRegisteredMail(
            String to,
            String volunteerName,
            String eventName
    ) {
        Context context = new Context();
        context.setVariable("volunteerName", volunteerName);
        context.setVariable("eventName", eventName);

        sendHtmlMail(
                to,
                "Registration Successful: " + eventName,
                "volunteer-registered",
                context
        );
    }

    // ✅ Volunteer unregistered mail
    public void sendVolunteerUnregisteredMail(
            String to,
            String volunteerName,
            String eventName
    ) {
        Context context = new Context();
        context.setVariable("volunteerName", volunteerName);
        context.setVariable("eventName", eventName);

        sendHtmlMail(
                to,
                "Unregistration Successful: " + eventName,
                "volunteer-unregistered",
                context
        );
    }
    // ================= EVENT REMINDERS ================

    // ✅ Organizer reminder
    /*public void sendOrganizerEventReminder(
            String organizerEmail,
            String eventName,
            String label
    ) {
        Context context = new Context();
        context.setVariable("eventName", eventName);
        context.setVariable("label", label);

        sendHtmlMail(
                organizerEmail,
                "Reminder: Event starts " + label,
                "event-reminder-organizer",
                context
        );
    }

    // ✅ Volunteer reminder
    public void sendVolunteerEventReminder(
            String volunteerEmail,
            String eventName,
            String label
    ) {
        Context context = new Context();
        context.setVariable("eventName", eventName);
        context.setVariable("label", label);

        sendHtmlMail(
                volunteerEmail,
                "Reminder: Event starts " + label,
                "event-reminder-volunteer",
                context
        );
    }
    */

    // ✅ Volunteer reminder
    public void sendVolunteerEventReminder(
            String to,
            String eventName,
            String label
    ) {
        Context context = new Context();
        context.setVariable("eventName", eventName);
        context.setVariable("label", label);

        sendHtmlMail(
                to,
                "Reminder: Event starts " + label,
                "volunteer-event-reminder",
                context
        );
    }

    // ✅ Organizer reminder
    public void sendOrganizerEventReminder(
            String to,
            String eventName,
            String label
    ) {
        Context context = new Context();
        context.setVariable("eventName", eventName);
        context.setVariable("label", label);

        sendHtmlMail(
                to,
                "Reminder: Event starts " + label,
                "organizer-event-reminder",
                context
        );
    }

    // ✅ Organizer mail: volunteer registered
    public void sendOrganizerVolunteerRegisteredMail(
            String organizerEmail,
            String volunteerName,
            String eventName,
            LocalDate startDate,
            LocalDate endDate
    ) {
        Context context = new Context();
        context.setVariable("volunteerName", volunteerName);
        context.setVariable("eventName", eventName);
        context.setVariable("startDate", startDate);
        context.setVariable("endDate", endDate);

        sendHtmlMail(
                organizerEmail,
                "New Volunteer Registered – " + eventName,
                "organizer-volunteer-registered",
                context
        );
    }

    // ✅ Organizer mail: volunteer unregistered
    public void sendOrganizerVolunteerUnregisteredMail(
            String organizerEmail,
            String volunteerName,
            String eventName
    ) {
        Context context = new Context();
        context.setVariable("volunteerName", volunteerName);
        context.setVariable("eventName", eventName);

        sendHtmlMail(
                organizerEmail,
                "Volunteer Unregistered – " + eventName,
                "organizer-volunteer-unregistered",
                context
        );
    }
    // ✅ Organizer mail: event created successfully
    public void sendOrganizerEventCreatedMail(
            String organizerEmail,
            String eventName,
            LocalDate startDate,
            LocalDate endDate
    ) {
        Context context = new Context();
        context.setVariable("eventName", eventName);
        context.setVariable("startDate", startDate);
        context.setVariable("endDate", endDate);

        sendHtmlMail(
                organizerEmail,
                "Event Created Successfully – " + eventName,
                "organizer-event-created",
                context
        );
    }


}



/*package com.example.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    // ✅ HTML email using template
    public void sendEventCancelledMail(
            String toEmail,
            String subject,
            String userName,
            String eventName
    ) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            // Thymeleaf variables
            Context context = new Context();
            context.setVariable("volunteerName", userName);
            context.setVariable("eventName", eventName);
            context.setVariable(
                    "eventsPageUrl",
                    "http://localhost:3000/events"
            );

            String htmlContent =
                    templateEngine.process("event-cancelled", context);

            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlContent, true); // 🔥 HTML enabled

            mailSender.send(message);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to send HTML email to " + toEmail, e
            );
        }
    }
}*/

















