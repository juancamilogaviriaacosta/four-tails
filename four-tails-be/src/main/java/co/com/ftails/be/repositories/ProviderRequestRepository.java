package co.com.ftails.be.repositories;

import co.com.ftails.be.entities.ProviderRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProviderRequestRepository extends JpaRepository<ProviderRequest, Long> {
    ProviderRequest findByUserId(Long userId);
}