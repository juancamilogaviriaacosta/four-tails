package co.com.ftails.be.services;

import co.com.ftails.be.dtos.*;
import co.com.ftails.be.entities.*;
import co.com.ftails.be.repositories.*;
import co.com.ftails.be.util.Utils;
import co.com.ftails.be.events.BookingCreatedNotificationEvent;
import co.com.ftails.be.events.BookingCancelledNotificationEvent;
import co.com.ftails.be.events.BookingUpdatedNotificationEvent;
import lombok.AllArgsConstructor;
import org.springframework.security.core.Authentication;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@org.springframework.stereotype.Service
@AllArgsConstructor
public class ServiceService {

	private final ServiceRepository sr;
	private final UserRepository ur;
    private final ClientRepository cr;
	private final ProviderRepository pr;
	private final RoleRepository rr;
	private final KindOfPetRepository kr;
    private final BookingRepository br;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;
    private final GeoLocationService geoLocationService;
    private final ObjectMapper objectMapper;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final ProviderRequestRepository prr;

    @Transactional
	public Map<String, String> initDatabase() {
		Instant now = Instant.now();
		Service service1 = new Service();
		service1.setName("Hosting");
        service1.setColor("#4a7144");
        service1.setPricingUnit(PricingUnit.PER_NIGHT);
		sr.save(service1);

		Service service2 = new Service();
		service2.setName("Daycare");
        service2.setColor("#8b6ca8");
        service2.setPricingUnit(PricingUnit.PER_DAY);
		sr.save(service2);

		Service service3 = new Service();
		service3.setName("House visits");
        service3.setColor("#668bb5");
        service3.setPricingUnit(PricingUnit.PER_SESSION);
		sr.save(service3);

		Service service4 = new Service();
		service4.setName("Walking");
        service4.setColor("#d69a55");
        service4.setPricingUnit(PricingUnit.PER_SESSION);
		sr.save(service4);

		Service service5 = new Service();
		service5.setName("Grooming");
        service5.setColor("#b5a05c");
        service5.setPricingUnit(PricingUnit.PER_SESSION);
		sr.save(service5);

		Role roleAdmin = new Role();
		roleAdmin.setName(RoleType.ADMIN.name());
		rr.save(roleAdmin);
		
		Role roleProvider = new Role();
		roleProvider.setName(RoleType.PROVIDER.name());
		rr.save(roleProvider);
		
		Role roleClient = new Role();
		roleClient.setName(RoleType.CLIENT.name());
		rr.save(roleClient);

        String password = passwordEncoder.encode("123456");
        User user0 = new User();
        user0.setFirstName("Admin");
        user0.setLastName("Four Tails");
        user0.setAddress("Williamsburg, Brooklyn, NY");
        user0.setEmailVerified(true);
        user0.setEmail("admin.fourtails@example.com");
        user0.setPassword(password);
        user0.setIdentityProvider(IdentityProvider.LOCAL.name());
        user0.setIdentityProviderId(null);
        user0.setEnabled(true);
        user0.setRoles(Arrays.asList(roleAdmin));
        user0.setPhotos(Utils.createPhotos(user0,
            "https://img.magnific.com/foto-gratis/joven-bella-mujer-caminando-su-perro-parque_1301-3557.jpg"
        ));
        ur.save(user0);

        User user1 = new User();
        user1.setFirstName("Ashley");
        user1.setLastName("Dombrowsky");
        user1.setAddress("Williamsburg, Brooklyn, NY");
        user1.setEmailVerified(true);
        user1.setEmail("Ashley.dombrowsky@example.com");
        user1.setPassword(password);
        user1.setIdentityProvider(IdentityProvider.LOCAL.name());
        user1.setIdentityProviderId(null);
        user1.setEnabled(true);
        user1.setRoles(Arrays.asList(roleProvider));
        user1.setLastSeen(now);
        user1.setPhotos(Utils.createPhotos(user1,
            "https://img.magnific.com/foto-gratis/vista-frontal-hermosa-mujer-abrazando-su-gato-atigrado-parque_23-2148045835.jpg",
            "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85",
            "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=85",
            "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=85",
            "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user1);

        User user2 = new User();
        user2.setFirstName("Maya");
        user2.setLastName("Watson");
        user2.setAddress("Williamsburg, Brooklyn, NY");
        user2.setEmailVerified(true);
        user2.setEmail("maya.watson@example.com");
        user2.setPassword(password);
        user2.setIdentityProvider(IdentityProvider.LOCAL.name());
        user2.setIdentityProviderId(null);
        user2.setEnabled(true);
        user2.setRoles(Arrays.asList(roleProvider));
        user2.setPhotos(Utils.createPhotos(user2,
                "https://img.magnific.com/foto-gratis/joven-bella-mujer-caminando-su-perro-parque_1301-3557.jpg",
                "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85",
                "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user2);

        User user3 = new User();
        user3.setFirstName("Liam");
        user3.setLastName("Parker");
        user3.setAddress("Williamsburg, Brooklyn, NY");
        user3.setEmailVerified(true);
        user3.setEmail("liam.parker@example.com");
        user3.setPassword(password);
        user3.setIdentityProvider(IdentityProvider.LOCAL.name());
        user3.setIdentityProviderId(null);
        user3.setEnabled(true);
        user3.setRoles(Arrays.asList(roleProvider));
        user3.setPhotos(Utils.createPhotos(user3,
                "https://img.magnific.com/foto-gratis/paseo-matutino-perro_158595-4280.jpg",
                "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85",
                "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user3);

        User user4 = new User();
        user4.setFirstName("Jenny");
        user4.setLastName("Anderson");
        user4.setAddress("Williamsburg, Brooklyn, NY");
        user4.setEmailVerified(true);
        user4.setEmail("jenny.anderson@example.com");
        user4.setPassword(password);
        user4.setIdentityProvider(IdentityProvider.LOCAL.name());
        user4.setIdentityProviderId(null);
        user4.setEnabled(true);
        user4.setRoles(Arrays.asList(roleProvider));
        user4.setLastSeen(now);
        user4.setPhotos(Utils.createPhotos(user4,
                "https://img.magnific.com/foto-gratis/vista-joven-mujer-caucasica-jugando-entrenando-su-perro-dalmata_158595-7698.jpg",
                "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85",
                "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user4);

        User user5 = new User();
        user5.setFirstName("Martin");
        user5.setLastName("Dawson");
        user5.setAddress("Williamsburg, Brooklyn, NY");
        user5.setEmailVerified(true);
        user5.setEmail("martin.dawson@example.com");
        user5.setPassword(password);
        user5.setIdentityProvider(IdentityProvider.LOCAL.name());
        user5.setIdentityProviderId(null);
        user5.setEnabled(true);
        user5.setRoles(Arrays.asList(roleProvider));
        user5.setLastSeen(now);
        user5.setPhotos(Utils.createPhotos(user5,
                "https://img.magnific.com/foto-gratis/retrato-joven-atractivo-caminando-calle-mochila-sobre-hombros-concepto-urbano_58466-11938.jpg",
                "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85",
                "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user5);

        User user6 = new User();
        user6.setFirstName("Sarah");
        user6.setLastName("Chen");
        user6.setAddress("Williamsburg, Brooklyn, NY");
        user6.setEmailVerified(true);
        user6.setEmail("sarah.chen@example.com");
        user6.setPassword(password);
        user6.setIdentityProvider(IdentityProvider.LOCAL.name());
        user6.setIdentityProviderId(null);
        user6.setEnabled(true);
        user6.setRoles(Arrays.asList(roleProvider));
        user6.setLastSeen(now);
        user6.setPhotos(Utils.createPhotos(user6,
                "https://img.magnific.com/foto-gratis/mujer-asiatica-paseando-su-perro-husky-al-aire-libre_23-2150764844.jpg",
                "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85",
                "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user6);

        User user7 = new User();
        user7.setFirstName("Lilian");
        user7.setLastName("Alper");
        user7.setAddress("Williamsburg, Brooklyn, NY");
        user7.setEmailVerified(true);
        user7.setEmail("lilian.alper@example.com");
        user7.setPassword(password);
        user7.setIdentityProvider(IdentityProvider.LOCAL.name());
        user7.setIdentityProviderId(null);
        user7.setEnabled(true);
        user7.setRoles(Arrays.asList(roleProvider));
        user7.setLastSeen(now);
        user7.setPhotos(Utils.createPhotos(user7,
                "https://img.magnific.com/foto-gratis/persona-que-trabaja-casa-perro-mascota_23-2149104714.jpg",
                "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85",
                "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=85",
                "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user7);

		Provider provider1 = new Provider();
		provider1.setDescription("Calm, attentive care for dogs who love a little extra company.");
		provider1.setRating(4.9);
        provider1.setReviews(12);
        provider1.setServiceFees(Arrays.asList(
                new ServiceFee(BigDecimal.valueOf(10), "AUD", provider1, service1),
                new ServiceFee(BigDecimal.valueOf(20), "AUD", provider1, service2),
                new ServiceFee(BigDecimal.valueOf(30), "AUD", provider1, service3),
                new ServiceFee(BigDecimal.valueOf(40), "AUD", provider1, service4),
                new ServiceFee(BigDecimal.valueOf(50), "AUD", provider1, service5)
        ));
		provider1.setVerified(true);
		provider1.setUser(user1);
        provider1.setAddress("Calle 85 # 15-20");
        provider1.setCity("Bogotá");
        provider1.setNeighborhood("Chicó");
        provider1.setLocation(geoLocationService.createPoint(-74.0520, 4.6760));
		pr.save(provider1);
		
		Provider provider2 = new Provider();
        provider2.setDescription("Calm, attentive care for dogs who love a little extra company.");
        provider2.setRating(4.9);
        provider2.setReviews(12);
        provider2.setServiceFees(Arrays.asList(new ServiceFee(BigDecimal.valueOf(22), "AUD", provider2, service2)));
		provider2.setVerified(true);
		provider2.setUser(user2);
        provider2.setAddress("Calle 85 # 15-20");
        provider2.setCity("Bogotá");
        provider2.setNeighborhood("Chicó");
        provider2.setLocation(geoLocationService.createPoint(-74.0520, 4.6760));
		pr.save(provider2);
		
		Provider provider3 = new Provider();
        provider3.setDescription("Calm, attentive care for dogs who love a little extra company.");
        provider3.setRating(4.9);
        provider3.setReviews(12);
        provider3.setServiceFees(Arrays.asList(new ServiceFee(BigDecimal.valueOf(33), "AUD", provider3, service3)));
		provider3.setVerified(true);
		provider3.setUser(user3);
        provider3.setAddress("Calle 85 # 15-20");
        provider3.setCity("Bogotá");
        provider3.setNeighborhood("Chicó");
        provider3.setLocation(geoLocationService.createPoint(-74.0520, 4.6760));
		pr.save(provider3);

        Provider provider4 = new Provider();
        provider4.setDescription("Calm, attentive care for dogs who love a little extra company.");
        provider4.setRating(4.9);
        provider4.setReviews(12);
        provider4.setServiceFees(Arrays.asList(new ServiceFee(BigDecimal.valueOf(44), "AUD", provider4, service4)));
        provider4.setVerified(true);
        provider4.setUser(user4);
        provider4.setAddress("Calle 85 # 15-20");
        provider4.setCity("Bogotá");
        provider4.setNeighborhood("Chicó");
        provider4.setLocation(geoLocationService.createPoint(-74.0520, 4.6760));
        pr.save(provider4);

        Provider provider5 = new Provider();
        provider5.setDescription("Calm, attentive care for dogs who love a little extra company.");
        provider5.setRating(4.9);
        provider5.setReviews(12);
        provider5.setServiceFees(Arrays.asList(new ServiceFee(BigDecimal.valueOf(55), "AUD", provider5, service5)));
        provider5.setVerified(true);
        provider5.setUser(user5);
        provider5.setAddress("Calle 85 # 15-20");
        provider5.setCity("Bogotá");
        provider5.setNeighborhood("Chicó");
        provider5.setLocation(geoLocationService.createPoint(-74.0520, 4.6760));
        pr.save(provider5);

        Provider provider6 = new Provider();
        provider6.setDescription("Calm, attentive care for dogs who love a little extra company.");
        provider6.setRating(4.9);
        provider6.setReviews(12);
        provider6.setServiceFees(Arrays.asList(
                new ServiceFee(BigDecimal.valueOf(16), "AUD", provider6, service1),
                new ServiceFee(BigDecimal.valueOf(36), "AUD", provider6, service3),
                new ServiceFee(BigDecimal.valueOf(56), "AUD", provider6, service5)
        ));
        provider6.setVerified(true);
        provider6.setUser(user6);
        provider6.setAddress("Calle 85 # 15-20");
        provider6.setCity("Bogotá");
        provider6.setNeighborhood("Chicó");
        provider6.setLocation(geoLocationService.createPoint(-74.0520, 4.6760));
        pr.save(provider6);

        Provider provider7 = new Provider();
        provider7.setDescription("Calm, attentive care for dogs who love a little extra company.");
        provider7.setRating(4.9);
        provider7.setReviews(12);
        provider7.setVerified(true);
        provider7.setUser(user7);
        provider7.setAddress("Calle 85 # 15-20");
        provider7.setCity("Bogotá");
        provider7.setNeighborhood("Chicó");
        provider7.setLocation(geoLocationService.createPoint(-74.0520, 4.6760));
        pr.save(provider7);

        User user8 = new User();
        user8.setFirstName("Abraham");
        user8.setLastName("Simpson");
        user8.setAddress("Evergreen AV 742");
        user8.setEmailVerified(true);
        user8.setEmail("abraham.simpson@example.com");
        user8.setPassword(password);
        user8.setIdentityProvider(IdentityProvider.LOCAL.name());
        user8.setIdentityProviderId(null);
        user8.setEnabled(true);
        user8.setRoles(Arrays.asList(roleClient));
        user8.setLastSeen(now);
        user8.setPhotos(Utils.createPhotos(user8,
                "https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=700&q=85"
        ));
        ur.save(user8);

        Client client1 = new Client();
        client1.setUser(user8);
        cr.save(client1);

		KindOfPet kp1 =  new KindOfPet();
		kp1.setName("Dog");
		kr.save(kp1);

		KindOfPet kp2 =  new KindOfPet();
		kp2.setName("Cat");
		kr.save(kp2);

		KindOfPet kp3 =  new KindOfPet();
		kp3.setName("Bird");
		kr.save(kp3);
		return Map.of("message","ok");
	}

    /*public List<ServiceDto> getServices() {
		List<Service> services = sr.findAll();
	    List<ServiceDto> response = new ArrayList<>();
	    for (Service service : services) {
	        List<ProviderDto> providers = new ArrayList<>();
	        for (ServiceFee serviceFee : service.getServiceFees()) {
	            ProviderDto pDto = new ProviderDto();
	            pDto.setId(serviceFee.getProvider().getId());
	            pDto.setName(serviceFee.getProvider().getUser().getFirstName());
	            providers.add(pDto);
	        }
	        ServiceDto sDto = new ServiceDto();
	        sDto.setId(service.getId());
	        sDto.setName(service.getName());
	        sDto.setPicture(service.getPicture());
	        sDto.setProviders(providers);
	        response.add(sDto);
	    }
	    return response;
	}*/

    public List<ServiceDto> getServices() {
        List<Service> services = sr.findAll();
        List<ServiceDto> response = new ArrayList<>();
        for (Service service : services) {
            ServiceDto sDto = new ServiceDto();
            sDto.setId(service.getId());
            sDto.setName(service.getName());
            sDto.setPicture(service.getPicture());
            sDto.setPricingUnit(service.getPricingUnit().name());
            response.add(sDto);
        }
        return response;
    }

    public List<ProviderDto> getProviders (String pets, String address, Long service, String startDate, String endDate, Double latitude, Double longitude, Double radius) {
        List<ProviderDto> response = new ArrayList<>();
        List<Provider> providers;
        if (latitude != null && longitude != null) {
            providers = pr.findNearbyProviders(service, longitude, latitude, radius * 1000);
        } else {
            providers = pr.findAll();
        }
        for (Provider provider : providers) {
            ProviderDto dto = new ProviderDto();
            dto.setId(provider.getId());
            dto.setName(provider.getUser().getFirstName() + " " + provider.getUser().getLastName());
            dto.setDescription(provider.getDescription());
            dto.setAddress(provider.getAddress());
            dto.setRating(provider.getRating() == null ? null : String.valueOf(provider.getRating()));
            dto.setReviews(provider.getReviews());
            dto.setFeeToDisplay(provider.getServiceFees().stream().filter(sf -> sf.getService().getId().equals(service)).map(ServiceFee::getAmount).findFirst().get());
            dto.setLastSeen(provider.getUser().getLastSeen());
            dto.setPhotos(provider.getUser().getPhotos().stream().map(UserPhoto::getUrl).toList());
            response.add(dto);
        }
        return response;
    }

    public ProviderDto getProvider(Long id) {
        Provider provider = pr.findById(id).get();
        ProviderDto dto = new ProviderDto();
        dto.setId(provider.getId());
        dto.setName(provider.getUser().getFirstName() + " " + provider.getUser().getLastName());
        dto.setDescription(provider.getDescription());
        dto.setAddress(provider.getUser().getAddress());
        dto.setRating(provider.getRating() == null ? null : String.valueOf(provider.getRating()));
        dto.setReviews(provider.getReviews());
        List<ServiceFeeDto> serviceFeesList = new ArrayList<>();
        for (ServiceFee serviceFee : provider.getServiceFees()) {
            ServiceFeeDto sfDto = new ServiceFeeDto();
            sfDto.setServiceId(serviceFee.getService().getId());
            sfDto.setServiceName(serviceFee.getService().getName());
            sfDto.setAmount(serviceFee.getAmount());
            sfDto.setCurrency(serviceFee.getCurrency());
            sfDto.setPricingUnit(serviceFee.getService().getPricingUnit().name());
            serviceFeesList.add(sfDto);
        }
        dto.setServiceFees(serviceFeesList);
        dto.setLastSeen(provider.getUser().getLastSeen());
        dto.setPhotos(provider.getUser().getPhotos().stream().map(UserPhoto::getUrl).toList());
        return dto;
    }

    @Transactional
    public Map<String, String> confirmBooking(BookingDto bookingDto) {
        Client client = cr.finByUserId(bookingDto.getClientId());
        Provider provider = pr.findById(bookingDto.getProviderId())
                .orElseThrow(() -> new IllegalArgumentException("Provider not found: " + bookingDto.getProviderId()));

        Booking booking = new Booking();
        booking.setClient(client);
        booking.setProvider(provider);
        booking.setService(sr.getReferenceById(bookingDto.getServiceId()));
        booking.setStartDate(bookingDto.getStartDate());
        booking.setEndDate(bookingDto.getEndDate());
        booking.setFare(bookingDto.getFee());
        booking.setNotes(bookingDto.getNotes());
        booking.setStatus(BookingStatus.PENDING);
        booking.setPets(bookingDto.getPets());
        booking.setAddress(bookingDto.getAddress());
        final Booking savedBooking = br.save(booking);

        applicationEventPublisher.publishEvent(new BookingCreatedNotificationEvent(
                savedBooking.getId(),
                provider.getUser().getId(),
                provider.getUser().getEmail(),
                client.getUser().getEmail()));

        return Map.of("message", "ok");
    }

    @Transactional
    public Map<String, String> replyBookingRequest(BookingDto bookingDto) {
        if (!RoleType.PROVIDER.name().equals(bookingDto.getCurrentRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only providers can reply to booking requests");
        }
        if (!BookingStatus.CONFIRMED.name().equals(bookingDto.getStatus())
                && !BookingStatus.REJECTED.name().equals(bookingDto.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking reply status must be CONFIRMED or REJECTED");
        }

        Booking booking = br.findById(bookingDto.getBookingId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (!booking.getProvider().getUser().getId().equals(bookingDto.getProviderId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Booking does not belong to this provider");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending bookings can receive a reply");
        }

        booking.setStatus(BookingStatus.valueOf(bookingDto.getStatus()));
        br.save(booking);

        applicationEventPublisher.publishEvent(new BookingUpdatedNotificationEvent(
                booking.getId(),
                booking.getClient().getUser().getId(),
                booking.getClient().getUser().getEmail(),
                booking.getProvider().getUser().getEmail(),
                booking.getStatus().name()));
        return Map.of("message", "ok");
    }

    public List<BookingDto> getBookings(Long userId, String role, LocalDate startLocalDate, LocalDate endLocalDate) {
        List<BookingDto> response = new ArrayList<>();
        Instant startDate = startLocalDate.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant endDate = endLocalDate.atStartOfDay(ZoneOffset.UTC).toInstant();
        List<Booking> bookings = RoleType.CLIENT.name().equals(role) ? br.findBookingsForClient(userId) : br.findBookingsForProvider(userId);
        for (Booking booking : bookings) {
            BookingDto dto = createBookingDto(booking);
            response.add(dto);
        }
        return response;
    }

    private BookingDto createBookingDto(Booking booking) {
        List<KindOfPet> pets = kr.findAll();
        BookingDto dto = new BookingDto();
        dto.setBookingId(booking.getId());
        dto.setStartDate(booking.getStartDate());
        dto.setEndDate(booking.getEndDate());
        dto.setFee(booking.getFare());
        dto.setClientId(booking.getClient().getUser().getId());
        dto.setClientName(booking.getClient().getUser().getFirstName() + " " + booking.getClient().getUser().getLastName());
        dto.setProviderId(booking.getProvider().getUser().getId());
        dto.setProviderName(booking.getProvider().getUser().getFirstName() + " " + booking.getProvider().getUser().getLastName());
        dto.setPets(formatPets(booking.getPets(), pets, booking.getId()));
        dto.setServiceId(booking.getService().getId());
        dto.setServiceName(booking.getService().getName());
        dto.setServiceColor(booking.getService().getColor());
        dto.setStatus(booking.getStatus().name());
        return dto;
    }

    private String formatPets(String petsJson, List<KindOfPet> petTypes, Long bookingId) {
        if (petsJson == null || petsJson.isBlank()) {
            return "";
        }

        List<KindOfPetDto> selectedPets;
        try {
            selectedPets = objectMapper.readValue(petsJson, new TypeReference<>() {});
        } catch (JacksonException exception) {
            throw new IllegalStateException("Invalid pets JSON for booking " + bookingId, exception);
        }
        if (selectedPets == null) {
            return "";
        }

        Map<Long, String> petNamesById = new HashMap<>();
        for (KindOfPet petType : petTypes) {
            petNamesById.put(petType.getId(), petType.getName());
        }

        List<String> formattedPets = new ArrayList<>();
        for (KindOfPetDto selectedPet : selectedPets) {
            if (selectedPet == null || selectedPet.getId() == null || selectedPet.getQuantity() == null) {
                throw new IllegalStateException("Invalid pet entry for booking " + bookingId);
            }

            int quantity = selectedPet.getQuantity();
            if (quantity < 0) {
                throw new IllegalStateException("Negative pet quantity for booking " + bookingId);
            }
            if (quantity == 0) {
                continue;
            }

            String petName = petNamesById.get(selectedPet.getId());
            if (petName == null || petName.isBlank()) {
                throw new IllegalStateException("Unknown pet type " + selectedPet.getId() + " for booking " + bookingId);
            }
            formattedPets.add(quantity + " " + petName + (quantity == 1 ? "" : "s"));
        }

        return String.join(", ", formattedPets);
    }

    @Transactional
    public List<BookingDto> cancelBooking(BookingDto bookingDto) {
        Booking booking = br.findById(bookingDto.getBookingId()).get();
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancellationReason(bookingDto.getCancellationReason());
        br.save(booking);

        boolean cancelledByClient = RoleType.CLIENT.name().equals(bookingDto.getCurrentRole());
        applicationEventPublisher.publishEvent(new BookingCancelledNotificationEvent(
                booking.getId(),
                cancelledByClient
                        ? booking.getProvider().getUser().getId()
                        : booking.getClient().getUser().getId(),
                booking.getClient().getUser().getEmail(),
                booking.getProvider().getUser().getEmail()));

        Long id = RoleType.CLIENT.name().equals(bookingDto.getCurrentRole()) ? bookingDto.getClientId() : bookingDto.getProviderId();
        LocalDate date = booking.getStartDate().atZone(ZoneOffset.UTC).toLocalDate();
        LocalDate firstDayOfMonth = date.withDayOfMonth(1);
        LocalDate lastDayOfMonth = date.withDayOfMonth(date.lengthOfMonth());
        List<BookingDto> bookings = getBookings(id, bookingDto.getCurrentRole(), firstDayOfMonth, lastDayOfMonth);
        return bookings;
    }

    public BookingDto getBooking(Long bookingId) {
        Booking booking = br.findById(bookingId).get();
        return createBookingDto(booking);
    }

    private ProviderRequestDto toProviderRequestDto(ProviderRequest providerRequest) {
        ProviderRequestDto dto = new ProviderRequestDto();
        if (providerRequest != null) {
            dto.setId(providerRequest.getId());
            dto.setCreatedAt(providerRequest.getCreatedAt());
            dto.setInsurance(providerRequest.getInsurance());
            dto.setPhotId(providerRequest.getPhotId());
            dto.setPoliceCheck(providerRequest.getPoliceCheck());
            dto.setSelfie(providerRequest.getSelfie());
            dto.setUserName(providerRequest.getUser().getFirstName() + " " + providerRequest.getUser().getLastName());
            dto.setUpdatedAt(providerRequest.getUpdatedAt());
            dto.setStatus(providerRequest.getStatus().name());
        }
        return dto;
    }

    public ProviderRequestDto getProviderRequest(Authentication authentication) {
        User user = ur.findByEmail(authentication.getName()).get();
        ProviderRequest tmp = prr.findByUserId(user.getId());
        ProviderRequestDto dto = toProviderRequestDto(tmp);
        return dto;
    }

    public List<ProviderRequestDto> getProviderRequests(Integer pageNumber) {
        List<ProviderRequestDto> providerRequests = new ArrayList<>();
        List<ProviderRequest> all = prr.findUnverifiedProviderRequests();
        for (ProviderRequest tmp : all) {
            ProviderRequestDto dto = toProviderRequestDto(tmp);
            providerRequests.add(dto);
        }
        return providerRequests;
    }

    public ProviderRequestDto createProviderRequest(Authentication authentication, ProviderRequestDto dto) {
        ProviderRequest providerRequest = dto.getId() != null ? prr.findById(dto.getId()).get() : new ProviderRequest();
        providerRequest.setId(dto.getId());
        providerRequest.setInsurance(dto.getInsurance());
        providerRequest.setPhotId(dto.getPhotId());
        providerRequest.setPoliceCheck(dto.getPoliceCheck());
        providerRequest.setSelfie(dto.getSelfie());
        providerRequest.setStatus(ProviderRequestStatus.CHECKING);
        providerRequest.setUser(ur.findByEmail(authentication.getName()).get());
        prr.save(providerRequest);
        return dto;
    }

    public ProviderRequestDto replyProviderRequest(Authentication authentication, ProviderRequestDto dto) {
        ProviderRequest providerRequest = prr.findById(dto.getId()).get();
        providerRequest.setStatus(ProviderRequestStatus.valueOf(dto.getStatus()));
        Provider provider = pr.findByUserEmail(providerRequest.getUser().getEmail()).get();
        provider.setVerified(ProviderRequestStatus.COMPLETED.equals(providerRequest.getStatus()));
        pr.save(provider);
        prr.save(providerRequest);
        return toProviderRequestDto(providerRequest);
    }
}
