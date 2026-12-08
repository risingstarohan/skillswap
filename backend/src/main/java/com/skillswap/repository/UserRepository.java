package com.skillswap.repository;

import com.skillswap.entity.Role;
import com.skillswap.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    Optional<User> findByPhoneNumber(String phoneNumber);

    boolean existsByPhoneNumber(String phoneNumber);

    long countByRole(Role role);

    @Query("select u from User u left join fetch u.profile where u.role = :role order by u.fullName asc")
    List<User> findAllByRole(@Param("role") Role role);

    /** {@code pattern} must already be lower-case and wrapped in % wildcards. */
    @Query("select u from User u left join fetch u.profile p where u.role = :role and "
            + "(lower(u.fullName) like :pattern or lower(p.college) like :pattern or lower(p.department) like :pattern) "
            + "order by u.fullName asc")
    List<User> searchByRole(@Param("role") Role role, @Param("pattern") String pattern);

    List<User> findAllByOrderByCreatedAtDescIdDesc();

    List<User> findTop5ByOrderByCreatedAtDescIdDesc();
}
