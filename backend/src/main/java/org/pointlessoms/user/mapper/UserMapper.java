package org.pointlessoms.user.mapper;

import org.pointlessoms.user.dto.UserResponse;
import org.pointlessoms.user.model.User;

public final class UserMapper {
    private UserMapper() { }

    public static UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole(),
                user.isEmailVerified(),
                user.getCreatedAt()
        );
    }
}
