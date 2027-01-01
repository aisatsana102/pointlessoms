package org.pointlessoms.auth;

import org.junit.jupiter.api.Test;
import org.pointlessoms.auth.dto.RegisterRequest;
import org.pointlessoms.security.CustomUserDetailsService;
import org.pointlessoms.user.exception.EmailAlreadyExistsException;
import org.pointlessoms.user.model.Role;
import org.pointlessoms.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AuthServiceIT {
    @Autowired private AuthService service;
    @Autowired private UserRepository repository;
    @Autowired private PasswordEncoder encoder;
    @Autowired private CustomUserDetailsService detailsService;

    @Test
    void registrationPersistsHashAndCanBeLoadedForAuthentication() {
        long initialCount = repository.count();
        var request = new RegisterRequest("Ada", "L", " SERVICE@Example.COM ", "long-password-123");
        var response = service.register(request);
        repository.flush();
        var user = repository.findById(response.id()).orElseThrow();
        assertEquals("service@example.com", user.getEmail());
        assertEquals(Role.CUSTOMER, user.getRole());
        assertTrue(encoder.matches(request.password(), user.getPasswordHash()));
        assertNotEquals(request.password(), user.getPasswordHash());
        assertEquals(user.getPasswordHash(), detailsService.loadUserByUsername(" SERVICE@EXAMPLE.COM ").getPassword());
        assertThrows(EmailAlreadyExistsException.class, () -> service.register(request));
        assertEquals(initialCount + 1, repository.count());
    }
}
