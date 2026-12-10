package co.com.ftails.be.events;

public record BookingCancelledNotificationEvent(
        Long bookingId,
        Long recipientUserId,
        String clientEmail,
        String providerEmail) {
}
