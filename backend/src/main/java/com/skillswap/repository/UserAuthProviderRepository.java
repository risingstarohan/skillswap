package com.skillswap.repository;

import com.skillswap.entity.UserAuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserAuthProviderRepository extends JpaRepository<UserAuthProvider, Long> {

    @Query("select uap from UserAuthProvider uap join fetch uap.user u left join fetch u.profile where uap.provider = :provider and uap.providerUserId = :providerUserId")
    Optional<UserAuthProvider> findByProviderAndProviderUserId(@Param("provider") String provider, @Param("providerUserId") String providerUserId);

    Optional<UserAuthProvider> findByUserIdAndProvider(Long userId, String provider);

    boolean existsByProviderAndProviderUserId(String provider, String providerUserId);
}
