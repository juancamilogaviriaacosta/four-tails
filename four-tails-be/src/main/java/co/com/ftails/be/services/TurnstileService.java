package co.com.ftails.be.services;

import co.com.ftails.be.dtos.TurnstileResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Map;

@Service
public class TurnstileService {

    private static final Logger log = LoggerFactory.getLogger(TurnstileService.class);
    private static final String SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
    private final RestClient restClient;

    @Value("${TURNSTILE_SECRET_KEY}")
    private String turnstileSecretKey;

    @Value("${TURNSTILE_HOSTNAME:localhost}")
    private String turnstileExpectedHostname;

    public TurnstileService() {
        this.restClient = RestClient.create();
    }

    public boolean validateToken(String token) {

        if (token == null || token.isBlank() || token.length() > 2048) {
            return false;
        }

        try {
            TurnstileResponseDto response = restClient.post()
                    .uri(SITEVERIFY_URL)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "secret", turnstileSecretKey,
                            "response", token
                    ))
                    .retrieve()
                    .body(TurnstileResponseDto  .class);

            if (response == null || !response.success()) {
                log.warn("Turnstile verification rejected: {}",
                        response != null ? response.errorCodes() : "Empty response");
                return false;
            }

            if (!turnstileExpectedHostname.equals(response.hostname())) {
                log.warn("Turnstile hostname mismatch");
                return false;
            }

            return true;

        } catch (RestClientException exception) {
            log.error("Turnstile verification service unavailable", exception);
            return false;
        }
    }
}