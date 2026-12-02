package co.com.ftails.be.controllers;

import co.com.ftails.be.dtos.ProviderDto;
import co.com.ftails.be.dtos.UserDto;
import co.com.ftails.be.services.TurnstileService;
import co.com.ftails.be.services.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@AllArgsConstructor
public class UserController {

    private final UserService us;
    private final TurnstileService ts;

    @PostMapping(path = "api/signUp", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<UserDto> signUp(Authentication authentication, @RequestBody UserDto userDto) {
        if (userDto.getTurnstileToken() != null) {//TODO fix Play Integrity and App Attest
            if (!ts.validateToken(userDto.getTurnstileToken())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CAPTCHA verification failed");
            }
        }
        UserDto response = us.signUp(authentication, userDto);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/api/getProfile/{id}")
    public ResponseEntity<UserDto> getProfile(@PathVariable("id") Long id) {
        UserDto response = us.getProfile(id);
        return ResponseEntity.ok(response);
    }

    @PostMapping(path = "api/setProfile", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<UserDto> setProfile(@RequestBody UserDto userDto) {
        UserDto response = us.setProfile(userDto);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/api/getProvider")
    public ResponseEntity<ProviderDto> getProvider(Authentication authentication) {
        ProviderDto response = us.getProvider(authentication);
        return ResponseEntity.ok(response);
    }

    @PostMapping(path = "api/setSitterProfile", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<UserDto> setSitterProfile(@RequestBody ProviderDto providerDto, Authentication authentication) {
        UserDto response = us.setSitterProfile(providerDto, authentication);
        return ResponseEntity.ok(response);
    }
}
