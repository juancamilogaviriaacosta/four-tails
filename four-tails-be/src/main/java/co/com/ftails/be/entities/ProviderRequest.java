package co.com.ftails.be.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "provider_requests")
public class ProviderRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column
    private Long id;

    @Version
    private Long version;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "phot_id", nullable = false, columnDefinition = "TEXT")
    private String photId;

    @Column(name = "police_check", nullable = false, columnDefinition = "TEXT")
    private String policeCheck;

    @Column(name = "insurance", columnDefinition = "TEXT")
    private String insurance;

    @Column(name = "selfie", nullable = false, columnDefinition = "TEXT")
    private String selfie;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 50)
    private ProviderRequestStatus status;

    @PrePersist
    public void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = Instant.now();
    }
}