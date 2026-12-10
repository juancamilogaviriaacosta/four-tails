package co.com.ftails.be.events;

public record BookingCreatedNotificationEvent(
        Long bookingId,
        Long providerUserId,
        String providerEmail,
        String clientEmail) {
}
