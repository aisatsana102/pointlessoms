package org.pointlessoms.user.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;
import static org.junit.jupiter.api.Assertions.*;

class UserExceptionsTest {
    @Test
    void exceptionsDescribeFailuresAndDuplicateEmailMapsToConflict() {
        assertEquals("Email already exists.", new EmailAlreadyExistsException().getMessage());
        assertEquals("User not found.", new UserNotFoundException().getMessage());
        assertEquals(HttpStatus.CONFLICT,
                EmailAlreadyExistsException.class.getAnnotation(ResponseStatus.class).value());
    }
}
