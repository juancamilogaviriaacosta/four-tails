package co.com.ftails.be.controllers;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import co.com.ftails.be.dtos.*;
import co.com.ftails.be.repositories.AddressRepository;
import co.com.ftails.be.services.KindOfPetService;
import lombok.AllArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import co.com.ftails.be.services.ServiceService;

@RestController
@AllArgsConstructor
public class ServicesController {

	private final ServiceService ss;
    private final KindOfPetService ks;
    private final AddressRepository ar;
	
	@GetMapping("/api/initDatabase")
    public ResponseEntity<Map<String, String>> initDatabase() {
        return ResponseEntity.ok(ss.initDatabase());
    }
	
	@GetMapping("/api/getServices")
    public ResponseEntity<List<ServiceDto>> getServices() {
        return ResponseEntity.ok(ss.getServices());
    }

    @GetMapping("/api/getKindOfPets")
    public ResponseEntity<List<KindOfPetDto>> getKindOfPets() {
        return ResponseEntity.ok(ks.getKindOfPets());
    }

    @GetMapping("/api/getProviders")
    public ResponseEntity<List<ProviderDto>> getProviders(
            @RequestParam(defaultValue = "") String pets,
            @RequestParam(defaultValue = "") String address,
            @RequestParam(defaultValue = "") Long service,
            @RequestParam(defaultValue = "") String startDate,
            @RequestParam(defaultValue = "") String endDate,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude,
            @RequestParam(defaultValue = "5") Double radius) {

        //XOR either both values must be present or both must be absent
        if ((latitude == null) != (longitude == null)) {
            return ResponseEntity.badRequest().build();
        }
        if (radius <= 0) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(ss.getProviders( pets, address, service, startDate, endDate, latitude, longitude, radius));
    }

    @GetMapping("/api/getProvider/{id}")
    public ResponseEntity<ProviderDto> getProvider(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ss.getProvider(id));
    }

    @PostMapping("/api/confirmBooking")
    public ResponseEntity<Map<String, String>> confirmBooking(@RequestBody BookingDto bookingDto) {
        return ResponseEntity.ok(ss.confirmBooking(bookingDto));
    }

    @PostMapping("/api/replyBookingRequest")
    public ResponseEntity<Map<String, String>> replyBookingRequest(@RequestBody BookingDto bookingDto) {
        return ResponseEntity.ok(ss.replyBookingRequest(bookingDto));
    }

    @GetMapping("/api/getBookings/{userId}")
    public ResponseEntity<List<BookingDto>> getBookings(
            @PathVariable("userId") Long userId,
            @RequestParam("role") String role,
            @RequestParam("startDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam("endDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ss.getBookings(userId, role, startDate, endDate));
    }

    @GetMapping("/api/getBooking/{bookingId}")
    public ResponseEntity<BookingDto> getBooking(@PathVariable("bookingId") Long bookingId) {
        return ResponseEntity.ok(ss.getBooking(bookingId));
    }

    @PostMapping("/api/cancelBooking")
    public ResponseEntity<List<BookingDto>> cancelBooking(@RequestBody BookingDto bookingDto) {
        return ResponseEntity.ok(ss.cancelBooking(bookingDto));
    }

    @GetMapping("/api/getAddressSuggestions")
    public ResponseEntity<List<AddressSuggestionDto>> getAddressSuggestions(@RequestParam String query) {
        if (query == null || query.trim().length() < 3) {
            return ResponseEntity.ok(List.of());
        }
        List<AddressSuggestionDto> results = ar.searchAddressSuggestions(query.trim());
        return ResponseEntity.ok(results);
    }

    @GetMapping("/api/getProviderRequest")
    public ResponseEntity<ProviderRequestDto> getProviderRequest(Authentication authentication) {
        return ResponseEntity.ok(ss.getProviderRequest(authentication));
    }

    @GetMapping("/api/getProviderRequests/{pageNumber}")
    public ResponseEntity<List<ProviderRequestDto>> getProviderRequests(@PathVariable("pageNumber") Integer pageNumber) {
        return ResponseEntity.ok(ss.getProviderRequests(pageNumber));
    }

    @PostMapping("/api/createProviderRequest")
    public ResponseEntity<ProviderRequestDto> createProviderRequest(Authentication authentication, @RequestBody ProviderRequestDto dto) {
        return ResponseEntity.ok(ss.createProviderRequest(authentication, dto));
    }

    @PostMapping("/api/replyProviderRequest")
    public ResponseEntity<ProviderRequestDto> replyProviderRequest(Authentication authentication, @RequestBody ProviderRequestDto dto) {
        return ResponseEntity.ok(ss.replyProviderRequest(authentication, dto));
    }
}
