package org.pointlessoms.security;

import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.pointlessoms.user.model.User;
import org.pointlessoms.user.repository.UserRepository;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CustomUserDetailsServiceTest {
    private final UserRepository repository = mock(UserRepository.class);
    private final CustomUserDetailsService service = new CustomUserDetailsService(repository);

    @Test
    void normalizesLookupAndWrapsUser() {
        when(repository.findUserByEmail("ada@example.com"))
                .thenReturn(Optional.of(new User(null, "Ada", "L", "ada@example.com", "hash")));
        var details = service.loadUserByUsername(" ADA@EXAMPLE.COM ");
        assertInstanceOf(CustomUserDetails.class, details);
        assertEquals("ada@example.com", details.getUsername());
        assertEquals("hash", details.getPassword());
    }

    @Test
    void missingUserHasGenericCredentialError() {
        when(repository.findUserByEmail("missing@example.com")).thenReturn(Optional.empty());
        assertEquals("Invalid credentials", assertThrows(UsernameNotFoundException.class,
                () -> service.loadUserByUsername("missing@example.com")).getMessage());
    }
}
