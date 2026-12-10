package co.com.ftails.be.events;

public record BookingUpdatedNotificationEvent(
        Long bookingId,
        Long clientUserId,
        String clientEmail,
        String providerEmail,
        String status) {
}
