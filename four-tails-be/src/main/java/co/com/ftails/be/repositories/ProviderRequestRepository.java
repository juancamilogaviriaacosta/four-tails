package co.com.ftails.be.repositories;

import co.com.ftails.be.entities.ProviderRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProviderRequestRepository extends JpaRepository<ProviderRequest, Long> {
    ProviderRequest findByUserId(Long userId);

    @Query(value = """
        SELECT DISTINCT pr.*
        FROM provider_requests pr
        INNER JOIN users us ON pr.user_id = us.id
        INNER JOIN user_roles ur ON ur.user_id = us.id
        INNER JOIN roles ro ON ur.rol_id = ro.id
        INNER JOIN providers pro ON pro.user_id = us.id
        WHERE ro.name = 'PROVIDER'
        AND pro.verified = false
        AND pr.status = 'CHECKING'
        ORDER BY pr.created_at ASC
    """, nativeQuery = true)
    List<ProviderRequest> findUnverifiedProviderRequests();
}
