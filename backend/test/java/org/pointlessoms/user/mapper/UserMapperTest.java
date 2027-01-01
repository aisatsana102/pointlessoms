package org.pointlessoms.user.mapper;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.pointlessoms.user.dto.UserResponse;
import org.pointlessoms.user.model.Role;
import org.pointlessoms.user.model.User;
import static org.junit.jupiter.api.Assertions.*;

class UserMapperTest {
    @Test
    void copiesAllPublicFieldsIntoResponse() {
        UUID id = UUID.randomUUID();
        Instant created = Instant.parse("2026-01-01T00:00:00Z");
        User user = new User(id, "Ada", "Lovelace", "ada@example.com", "secret");
        user.setRole(Role.ADMIN);
        user.verifyEmail();
        user.setCreatedAt(created);
        assertEquals(new UserResponse(id, "Ada", "Lovelace", "ada@example.com", Role.ADMIN, true, created),
                UserMapper.toResponse(user));
    }
}
