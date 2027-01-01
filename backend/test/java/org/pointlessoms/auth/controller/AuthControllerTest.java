package org.pointlessoms.auth.controller;

import org.junit.jupiter.api.Test;
import org.pointlessoms.auth.AuthService;
import org.pointlessoms.auth.dto.RegisterRequest;
import org.pointlessoms.security.CustomUserDetails;
import org.pointlessoms.user.model.User;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.DefaultCsrfToken;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthControllerTest {
    private final AuthService service = mock(AuthService.class);
    private final AuthController controller = new AuthController(service);

    @Test
    void registrationDelegatesAndReturnsEmptyCreatedResponse() {
        var request = new RegisterRequest("Ada", "L", "ada@example.com", "long-password-123");
        var response = controller.register(request);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNull(response.getBody());
        verify(service).register(request);
    }

    @Test
    void csrfReturnsResolvedToken() {
        var token = new DefaultCsrfToken("X-CSRF-TOKEN", "_csrf", "token");
        assertSame(token, controller.csrfToken(token));
    }

    @Test
    void meReturnsAuthenticatedPublicProfile() {
        var details = new CustomUserDetails(new User(null, "Ada", "L", "ada@example.com", "hash"));
        assertEquals(details.toResponse(), controller.me(details));
    }
}
