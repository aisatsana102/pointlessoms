package org.pointlessoms.auth.dto;

import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import java.util.stream.Stream;
import static org.junit.jupiter.api.Assertions.*;

class RequestValidationTest {
    private static final ValidatorFactory FACTORY = Validation.buildDefaultValidatorFactory();

    @AfterAll
    static void closeFactory() { FACTORY.close(); }

    static Stream<RegisterRequest> invalidRegistrations() {
        return Stream.of(
                new RegisterRequest(null, "L", "a@b.com", "123456789012"),
                new RegisterRequest(" ", "L", "a@b.com", "123456789012"),
                new RegisterRequest("a".repeat(51), "L", "a@b.com", "123456789012"),
                new RegisterRequest("A", " ", "a@b.com", "123456789012"),
                new RegisterRequest("A", "l".repeat(51), "a@b.com", "123456789012"),
                new RegisterRequest("A", "L", " ", "123456789012"),
                new RegisterRequest("A", "L", "e".repeat(255), "123456789012"),
                new RegisterRequest("A", "L", "a@b.com", "12345678901"),
                new RegisterRequest("A", "L", "a@b.com", "            "));
    }

    @ParameterizedTest
    @MethodSource("invalidRegistrations")
    void rejectsInvalidRegistration(RegisterRequest request) {
        assertFalse(FACTORY.getValidator().validate(request).isEmpty());
    }

    @Test
    void acceptsBoundaryLengths() {
        assertTrue(FACTORY.getValidator().validate(new RegisterRequest(
                "a".repeat(50), "l".repeat(50), "e".repeat(254), "123456789012")).isEmpty());
    }

    @Test
    void loginRequiresEmailAndNonblankPassword() {
        var validator = FACTORY.getValidator();
        assertTrue(validator.validate(new LoginRequest("ada@example.com", "password")).isEmpty());
        for (var request : java.util.List.of(new LoginRequest("bad", "password"),
                new LoginRequest("", "password"), new LoginRequest("ada@example.com", " "),
                new LoginRequest("a".repeat(255) + "@example.com", "password"))) {
            assertFalse(validator.validate(request).isEmpty());
        }
    }
}
