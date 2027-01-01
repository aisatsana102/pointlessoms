package org.pointlessoms.security;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.pointlessoms.user.model.Role;
import org.pointlessoms.user.model.User;
import static org.junit.jupiter.api.Assertions.*;

class CustomUserDetailsTest {
    private final User user = new User(null, "Ada", "L", "ada@example.com", "hash");
    private final CustomUserDetails details = new CustomUserDetails(user);

    @ParameterizedTest
    @EnumSource(Role.class)
    void mapsEveryRoleToOneAuthority(Role role) {
        user.setRole(role);
        assertEquals(java.util.List.of("ROLE_" + role.name()),
                details.getAuthorities().stream().map(a -> a.getAuthority()).toList());
    }

    @Test
    void reflectsCredentialsAndAccountState() {
        assertEquals(user.getEmail(), details.getUsername());
        assertEquals(user.getPasswordHash(), details.getPassword());
        assertTrue(details.isEnabled());
        assertTrue(details.isAccountNonLocked());
        assertTrue(details.isAccountNonExpired());
        assertTrue(details.isCredentialsNonExpired());
        user.disable();
        user.lock();
        assertFalse(details.isEnabled());
        assertFalse(details.isAccountNonLocked());
        assertEquals(user.getEmail(), details.toResponse().email());
    }

    @Test
    void encoderUsesSaltedHashesThatMatchOnlyTheOriginalPassword() {
        var encoder = new SecurityConfig().passwordEncoder();
        String hash = encoder.encode("long-password-123");
        assertNotEquals("long-password-123", hash);
        assertTrue(encoder.matches("long-password-123", hash));
        assertFalse(encoder.matches("wrong", hash));
        assertNotEquals(hash, encoder.encode("long-password-123"));
    }
}
