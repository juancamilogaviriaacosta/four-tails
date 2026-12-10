package co.com.ftails.be.services;

import co.com.ftails.be.entities.NotificationType;
import co.com.ftails.be.events.BookingCancelledNotificationEvent;
import co.com.ftails.be.events.BookingCreatedNotificationEvent;
import co.com.ftails.be.events.BookingUpdatedNotificationEvent;
import co.com.ftails.be.util.Utils;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class BookingNotificationAsyncService {

    private final NotificationService notificationService;
    private final EmailService emailService;

    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void sendBookingCreated(BookingCreatedNotificationEvent event) {
        String title = "New Booking 🐾";
        String body = "A new booking has been created. Check the details.";
        String relativeUrl = "/booking-details/" + event.bookingId();
        String absoluteUrl = "https://4tails.com" + relativeUrl;

        notificationService.sendToUser(
                event.providerUserId(),
                title,
                body,
                NotificationType.BOOKING_CREATED,
                relativeUrl,
                "BOOKING",
                event.bookingId());
        emailService.sendEmail(event.providerEmail(), "4 Tails - " + title, Utils.bookingUpdated(title, body, absoluteUrl));
        emailService.sendEmail(event.clientEmail(), "4 Tails - " + title, Utils.bookingUpdated(title, body, absoluteUrl));
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void sendBookingUpdated(BookingUpdatedNotificationEvent event) {
        String title = "Booking updated";
        String body = "Your booking has been " + event.status().toLowerCase(Locale.ROOT);
        String relativeUrl = "/booking-details/" + event.bookingId();
        String absoluteUrl = "https://4tails.com" + relativeUrl;

        notificationService.sendToUser(
                event.clientUserId(),
                title,
                body,
                NotificationType.GENERAL,
                relativeUrl,
                "BOOKING",
                event.bookingId());
        emailService.sendEmail(event.clientEmail(), "4 Tails - " + title, Utils.bookingUpdated(title, body, absoluteUrl));
        emailService.sendEmail(event.providerEmail(), "4 Tails - " + title, Utils.bookingUpdated(title, body, absoluteUrl));
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void sendBookingCancelled(BookingCancelledNotificationEvent event) {
        String title = "Booking cancelled";
        String body = "Your booking has been cancelled.";
        String relativeUrl = "/booking-details/" + event.bookingId();
        String absoluteUrl = "https://4tails.com" + relativeUrl;

        notificationService.sendToUser(
                event.recipientUserId(),
                title,
                body,
                NotificationType.BOOKING_CANCELLED,
                relativeUrl,
                "BOOKING",
                event.bookingId());
        emailService.sendEmail(event.clientEmail(), "4 Tails - " + title, Utils.bookingUpdated(title, body, absoluteUrl));
        emailService.sendEmail(event.providerEmail(), "4 Tails - " + title, Utils.bookingUpdated(title, body, absoluteUrl));
    }
}
