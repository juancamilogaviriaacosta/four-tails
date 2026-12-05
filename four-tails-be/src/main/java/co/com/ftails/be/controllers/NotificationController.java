package co.com.ftails.be.controllers;

import co.com.ftails.be.dtos.NotificationDto;
import co.com.ftails.be.entities.NotificationType;
import co.com.ftails.be.entities.User;
import co.com.ftails.be.repositories.UserRepository;
import co.com.ftails.be.services.EmailService;
import co.com.ftails.be.services.FirebaseMessagingService;
import co.com.ftails.be.services.NotificationService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@AllArgsConstructor
public class NotificationController {

    private final FirebaseMessagingService firebaseMessagingService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final EmailService emailService;

    /*TODO REMOVE*/
    @PostMapping("/api/notifications/sendNotificationAllDevices")
    public ResponseEntity<String> sendNotificationAllDevices(Authentication authentication) throws Exception {
        notificationService.sendToUser(
                getAuthenticatedUserId(authentication),
                "Booking TEST confirmed",
                "Your booking has been confirmed!",
                NotificationType.BOOKING_CONFIRMED,
                "/my-bookings",
                "BOOKING",
                1L);
        return ResponseEntity.ok("ok");
    }

    /*TODO REMOVE*/
    @PostMapping("/api/notifications/sendNotification")
    public ResponseEntity<String> sendNotification(@RequestParam String token, Authentication authentication) throws Exception {
        String messageId = firebaseMessagingService.sendNotification(token, "4Tails 🐾", "¡Las notificaciones están funcionando!", "/my-bookings");
        return ResponseEntity.ok(messageId);
    }

    @PostMapping("/api/sendEmail")
    public ResponseEntity<String> sendEmail(@RequestParam String to) {
        emailService.sendEmail(to, "4 Tails - Email Test",
            """
            <html>
                <body style="font-family: Arial, sans-serif;">
                    <h2>Welcome to 4 Tails!</h2>
                    <p>Your email configuration is working correctly.</p>
                    <p>Best regards,<br>4 Tails Team</p>
                </body>
            </html>
            """
        );
        return ResponseEntity.ok("Email sent successfully");
    }

    private Long getAuthenticatedUserId(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
        return user.getId();
    }

    @GetMapping("/api/notifications/getNotifications")
    public ResponseEntity<List<NotificationDto>> getNotifications(Authentication authentication) {
        Long userId = getAuthenticatedUserId(authentication);
        return ResponseEntity.ok(notificationService.getNotifications(userId));
    }

    @GetMapping("/api/notifications/getUnreadCount")
    public ResponseEntity<Long> getUnreadCount(Authentication authentication) {
        Long userId = getAuthenticatedUserId(authentication);
        return ResponseEntity.ok(notificationService.getUnreadCount(userId));
    }

    @PatchMapping("/api/notifications/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id, Authentication authentication) {
        Long userId = getAuthenticatedUserId(authentication);
        notificationService.markAsRead(id, userId);
        return ResponseEntity.noContent().build();
    }
}