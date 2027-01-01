package org.pointlessoms.auth;

import org.junit.jupiter.api.Test;
import org.pointlessoms.auth.dto.RegisterRequest;
import org.pointlessoms.user.exception.EmailAlreadyExistsException;
import org.pointlessoms.user.model.User;
import org.pointlessoms.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthServiceTest {
    private final UserRepository repository = mock(UserRepository.class);
    private final PasswordEncoder encoder = mock(PasswordEncoder.class);
    private final AuthService service = new AuthService(repository, encoder);
    private final RegisterRequest request = new RegisterRequest("Ada", "Lovelace", " ADA@Example.COM ", "long-password-123");

    @Test
    void normalizesEmailHashesPasswordAndReturnsSavedUser() {
        when(encoder.encode(request.password())).thenReturn("encoded");
        when(repository.save(any(User.class))).thenAnswer(call -> {
            User user = call.getArgument(0);
            assertEquals("ada@example.com", user.getEmail());
            assertEquals("encoded", user.getPasswordHash());
            assertEquals("Ada", user.getFirstName());
            assertEquals("Lovelace", user.getLastName());
            user.setId(java.util.UUID.randomUUID());
            return user;
        });
        var response = service.register(request);
        assertNotNull(response.id());
        assertEquals("ada@example.com", response.email());
        verify(repository).existsByEmail("ada@example.com");
        verify(encoder).encode(request.password());
    }

    @Test
    void rejectsDuplicateBeforeHashingOrSaving() {
        when(repository.existsByEmail("ada@example.com")).thenReturn(true);
        assertThrows(EmailAlreadyExistsException.class, () -> service.register(request));
        verifyNoInteractions(encoder);
        verify(repository, never()).save(any());
    }
}
