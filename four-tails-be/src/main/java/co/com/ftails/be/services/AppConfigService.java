package co.com.ftails.be.services;

import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Getter
@Setter
@Service
public class AppConfigService {

    @Value("${GOOGLE_MAPS_API_KEY}")
    private String googleMapsApiKey;

    @Value("${TURNSTILE_SITE_KEY}")
    private String turnstileSiteKey;
}
