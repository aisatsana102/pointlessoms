package org.pointlessoms.user.repository;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.pointlessoms.user.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class UserRepositoryIT {
    @Autowired private UserRepository repository;
    @Autowired private EntityManager entityManager;

    @Test
    void persistsGeneratedIdentityDefaultsAndLifecycleTimestamps() {
        var user = repository.saveAndFlush(new User(null, "Ada", "L", "persist@example.com", "hash"));
        assertNotNull(user.getId());
        assertNotNull(user.getCreatedAt());
        assertEquals(user.getCreatedAt(), user.getUpdatedAt());
        long version = user.getVersion();
        entityManager.clear();
        user = repository.findUserByEmail("persist@example.com").orElseThrow();
        // Compare stored values: timestamp columns may round JVM nanoseconds.
        var created = user.getCreatedAt();
        assertNotNull(created);
        assertEquals(created, user.getUpdatedAt());
        assertTrue(user.isEnabled());
        assertFalse(user.isLocked());
        assertFalse(user.isEmailVerified());
        user.updateProfile("Grace", "Hopper");
        user.setUpdatedAt(java.time.Instant.EPOCH);
        repository.flush();
        entityManager.clear();
        var updated = repository.findById(user.getId()).orElseThrow();
        assertEquals("Grace", updated.getFirstName());
        assertEquals("Hopper", updated.getLastName());
        assertEquals(created, updated.getCreatedAt());
        assertTrue(updated.getUpdatedAt().isAfter(java.time.Instant.EPOCH));
        assertEquals(version + 1, updated.getVersion());
        assertTrue(repository.existsByEmail("persist@example.com"));
        assertFalse(repository.existsByEmail("absent@example.com"));
        assertTrue(repository.findUserByEmail("absent@example.com").isEmpty());
    }

    @Test
    void databaseRejectsDuplicateEmails() {
        repository.saveAndFlush(new User(null, "A", "B", "duplicate@example.com", "hash"));
        assertThrows(DataIntegrityViolationException.class, () -> repository.saveAndFlush(
                new User(null, "C", "D", "duplicate@example.com", "other")));
    }

    @Test
    void databaseRejectsMissingRequiredFields() {
        assertThrows(DataIntegrityViolationException.class, () -> repository.saveAndFlush(
                new User(null, null, "B", "null@example.com", "hash")));
    }
}
