package org.pointlessoms.user.dto;


import org.pointlessoms.user.model.Role;

import java.time.Instant;
import java.util.UUID;

public record UserResponse (
    UUID id,
    String firstName,
    String lastName,
    String email,
    Role role,
    boolean emailVerified,
    Instant createdAt
) { }
