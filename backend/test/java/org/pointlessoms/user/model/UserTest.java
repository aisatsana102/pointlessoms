package org.pointlessoms.user.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class UserTest {
    private static final UUID TEST_ID = UUID.randomUUID();
    private static final String FIRST_NAME = "John";
    private static final String LAST_NAME = "Smith";
    private static final String EMAIL = "test@example.com";
    private static final String TEST_PASSWORD_HASH = "mock-password-hash";

    private User user;

    @BeforeEach
    public void setUp() {
        user = createTestUser();
    }

    private User createTestUser() {
        return new User(
                TEST_ID,
                FIRST_NAME,
                LAST_NAME,
                EMAIL,
                TEST_PASSWORD_HASH
        );
    }

    @Test
    void onCreate_shouldInitialiseTimestamps() {
        user.onCreate();

        assertNotNull(user.getCreatedAt());
        assertNotNull(user.getUpdatedAt());
        assertEquals(user.getCreatedAt(), user.getUpdatedAt());
    }

    @Test
    void onUpdate_shouldUpdateTimestamp() {
        user.onCreate();
        Instant ts = Instant.EPOCH;
        user.setUpdatedAt(ts);

        user.onUpdate();

        assertNotEquals(ts, user.getUpdatedAt());
    }

    @Test
    void getId() {
        assertEquals(TEST_ID, user.getId());
    }

    @Test
    void setId() {
        UUID newUUID = UUID.randomUUID();
        user.setId(newUUID);

        assertEquals(newUUID, user.getId());
    }

    @Test
    void getFirstName() {
        assertEquals(FIRST_NAME, user.getFirstName());
    }

    @Test
    void setFirstName() {
        String newFName = "David";
        user.setFirstName(newFName);
        assertEquals(newFName, user.getFirstName());
    }

    @Test
    void getLastName() {
        assertEquals(LAST_NAME, user.getLastName());
    }

    @Test
    void setLastName() {
        String newLName = "Jones";
        user.setLastName(newLName);
        assertEquals(newLName, user.getLastName());
    }

    @Test
    void getEmail() {
        assertEquals(EMAIL, user.getEmail());
    }

    @Test
    void setEmail() {
        String newEmail = "david.jones@example.com";
        user.setEmail(newEmail);
        assertEquals(newEmail, user.getEmail());
    }

    @Test
    void getPasswordHash() {
        assertEquals(TEST_PASSWORD_HASH, user.getPasswordHash());
    }

    @Test
    void setPasswordHash() {
        String newPWHash = "this-is-a-password-hash";
        user.setPasswordHash(newPWHash);
        assertEquals(newPWHash, user.getPasswordHash());
    }

    @Test
    void getRole() {
        assertEquals(Role.CUSTOMER, user.getRole());
    }

    @Test
    void setRole() {
        user.setRole(Role.ADMIN);
        assertEquals(Role.ADMIN, user.getRole());
    }

    @Test
    void isLocked() {
        assertFalse(user.isLocked());
    }

    @Test
    void setLocked() {
        user.setLocked(true);
        assertTrue(user.isLocked());
    }

    @Test
    void lock() {
        user.lock();
        assertTrue(user.isLocked());
    }

    @Test
    void unlock() {
        user.lock();
        user.unlock();
        assertFalse(user.isLocked());
    }

    @Test
    void isEnabled() {
        assertTrue(user.isEnabled());
    }

    @Test
    void setEnabled() {
        user.setEnabled(true);
        assertTrue(user.isEnabled());
    }

    @Test
    void enable() {
        user.disable();
        user.enable();
        assertTrue(user.isEnabled());
    }

    @Test
    void disable() {
        user.disable();
        assertFalse(user.isEnabled());
    }

    @Test
    void isEmailVerified() {
        assertFalse(user.isEmailVerified());
    }

    @Test
    void verifyEmail() {
        user.verifyEmail();
        assertTrue(user.isEmailVerified());
    }

    @Test
    void getCreatedAt() {
        user.onCreate();
        assertNotNull(user.getCreatedAt());
    }

    @Test
    void setCreatedAt() {
        Instant newTime = Instant.now();
        user.setCreatedAt(newTime);
        assertEquals(newTime, user.getCreatedAt());
    }

    @Test
    void getUpdatedAt() {
        user.onUpdate();
        assertNotNull(user.getUpdatedAt());
    }

    @Test
    void setUpdatedAt() {
        Instant updatedAt = Instant.now();
        user.setUpdatedAt(updatedAt);
        assertEquals(updatedAt, user.getUpdatedAt());
    }

    @Test
    void getVersion() {
        assertEquals(1, user.getVersion());
    }

    @Test
    void setVersion() {
        user.setVersion(user.getVersion() + 1);
        assertEquals(2, user.getVersion());
    }

    @Test
    void updateEmail() {
        user.verifyEmail();
        String email = "johndoe345@email.com";
        user.updateEmail(email);

        assertEquals(email, user.getEmail());
        assertFalse(user.isEmailVerified());
    }

    @Test
    void updateProfile() {
        String fName = "John";
        String lName = "Doe";

        user.updateProfile(fName, lName);
        assertEquals(fName, user.getFirstName());
        assertEquals(lName, user.getLastName());
    }
}
