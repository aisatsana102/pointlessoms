package org.pointlessoms.auth;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.pointlessoms.user.model.Role;
import org.pointlessoms.user.model.User;
import org.pointlessoms.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "spring.datasource.url=jdbc:h2:mem:auth-e2e;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
@ActiveProfiles("test")
class AuthE2EIT {
    @LocalServerPort private int port;
    @Autowired private UserRepository repository;
    @Autowired private PasswordEncoder encoder;
    private HttpClient client;
    private String csrf;
    private String csrfHeader;

    @BeforeEach
    void createIsolatedBrowserSession() {
        client = HttpClient.newBuilder().cookieHandler(new CookieManager(null, CookiePolicy.ACCEPT_ALL)).build();
        csrf = null;
    }

    private HttpResponse<String> request(String method, String path, String body, String contentType) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
        if (contentType != null) builder.header("Content-Type", contentType);
        if (csrf != null) builder.header(csrfHeader, csrf);
        builder.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        return client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    private void fetchCsrf() throws Exception {
        var response = request("GET", "/api/v1/auth/csrf", null, null);
        assertEquals(200, response.statusCode());
        csrf = field(response.body(), "token");
        csrfHeader = field(response.body(), "headerName");
        assertFalse(csrf.isBlank());
    }

    private String field(String json, String name) {
        var matcher = Pattern.compile("\"" + name + "\"\\s*:\\s*\"([^\"]+)\"").matcher(json);
        assertTrue(matcher.find(), json);
        return matcher.group(1);
    }

    private String email() { return UUID.randomUUID() + "@example.com"; }

    private HttpResponse<String> register(String email, String password) throws Exception {
        return request("POST", "/api/v1/auth/register", """
                {"firstName":"Ada","lastName":"Lovelace","email":"%s","password":"%s"}
                """.formatted(email, password), "application/json");
    }

    private HttpResponse<String> login(String email, String password) throws Exception {
        return request("POST", "/api/v1/auth/login", "email=" + email + "&password=" + password,
                "application/x-www-form-urlencoded");
    }

    @Test
    void registerLoginProfileAndLogoutOverRealHttp() throws Exception {
        String email = email();
        var registration = register(email.toUpperCase(), "long-password-123");
        assertEquals(201, registration.statusCode());
        assertEquals("", registration.body());
        assertEquals(401, request("GET", "/api/v1/auth/me", null, null).statusCode());
        assertEquals(409, register(email, "long-password-123").statusCode());
        fetchCsrf();
        assertEquals(204, login(email, "long-password-123").statusCode());
        var profile = request("GET", "/api/v1/auth/me", null, null);
        assertEquals(200, profile.statusCode());
        assertEquals(email, field(profile.body(), "email"));
        assertEquals("CUSTOMER", field(profile.body(), "role"));
        assertFalse(profile.body().contains("password"));
        fetchCsrf();
        assertEquals(204, request("POST", "/api/v1/auth/logout", null, null).statusCode());
        assertEquals(401, request("GET", "/api/v1/auth/me", null, null).statusCode());
    }

    @Test
    void invalidRegistrationAndMalformedJsonReturnBadRequest() throws Exception {
        assertEquals(400, register(email(), "short").statusCode());
        assertEquals(400, request("POST", "/api/v1/auth/register", "{}", "application/json").statusCode());
        assertEquals(400, request("POST", "/api/v1/auth/register", "{", "application/json").statusCode());
    }

    @Test
    void csrfAndInvalidCredentialsAreRejected() throws Exception {
        assertEquals(403, login(email(), "password").statusCode());
        assertEquals(403, request("POST", "/api/v1/auth/logout", null, null).statusCode());
        fetchCsrf();
        assertEquals(401, login(email(), "password").statusCode());
        String email = email();
        assertEquals(201, register(email, "long-password-123").statusCode());
        assertEquals(401, login(email, "wrong-password").statusCode());
        assertEquals(401, request("GET", "/api/v1/auth/me", null, null).statusCode());
    }

    @Test
    void lockedAndDisabledUsersCannotLogin() throws Exception {
        for (boolean locked : new boolean[] {true, false}) {
            var user = new User(null, "Ada", "L", email(), encoder.encode("long-password-123"));
            user.setLocked(locked);
            user.setEnabled(locked);
            repository.saveAndFlush(user);
            fetchCsrf();
            assertEquals(401, login(user.getEmail(), "long-password-123").statusCode());
        }
    }

    @Test
    void customersCannotAccessAdminOrInventory() throws Exception {
        String email = email();
        assertEquals(201, register(email, "long-password-123").statusCode());
        fetchCsrf();
        assertEquals(204, login(email, "long-password-123").statusCode());
        assertEquals(403, request("GET", "/api/v1/admin/probe", null, null).statusCode());
        assertEquals(403, request("GET", "/api/v1/inventory/probe", null, null).statusCode());
    }

    @Test
    void administratorsPassAuthorizationAndReachRouting() throws Exception {
        var user = new User(null, "Admin", "User", email(), encoder.encode("long-password-123"));
        user.setRole(Role.ADMIN);
        repository.saveAndFlush(user);
        fetchCsrf();
        assertEquals(204, login(user.getEmail(), "long-password-123").statusCode());
        // No admin/inventory controllers exist yet; authorized requests reach MVC's 404.
        assertEquals(404, request("GET", "/api/v1/admin/probe", null, null).statusCode());
        assertEquals(404, request("GET", "/api/v1/inventory/probe", null, null).statusCode());
    }

    @Test
    void anonymousCatalogueRequestsPassAuthorizationButPrivateRoutesDoNot() throws Exception {
        assertEquals(404, request("GET", "/api/v1/products", null, null).statusCode());
        assertEquals(404, request("GET", "/api/v1/categories/example", null, null).statusCode());
        assertEquals(401, request("GET", "/api/v1/admin/probe", null, null).statusCode());
        assertEquals(401, request("GET", "/api/v1/inventory/probe", null, null).statusCode());
    }
}
