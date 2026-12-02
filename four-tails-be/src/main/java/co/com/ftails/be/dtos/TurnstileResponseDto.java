package co.com.ftails.be.dtos;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record TurnstileResponseDto(
        boolean success, String hostname, @JsonProperty("error-codes") List<String> errorCodes, String action) {
}