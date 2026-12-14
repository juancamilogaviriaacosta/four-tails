package co.com.ftails.be.dtos;

import lombok.Getter;
import lombok.Setter;
import java.time.Instant;

@Getter
@Setter
public class ProviderRequestDto {
    private Long id;
    private Instant createdAt;
    private Instant updatedAt;
    private String userName;
    private String photId;
    private String policeCheck;
    private String insurance;
    private String selfie;
    private String status;
}
