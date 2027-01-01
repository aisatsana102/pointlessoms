package org.pointlessoms.auth;

import org.pointlessoms.auth.dto.RegisterRequest;
import org.pointlessoms.user.dto.UserResponse;
import org.pointlessoms.user.exception.EmailAlreadyExistsException;
import org.pointlessoms.user.mapper.UserMapper;
import org.pointlessoms.user.model.User;
import org.pointlessoms.user.repository.UserRepository;

import jakarta.transaction.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;


    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }
@SuppressWarnings("")
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = request.email().strip().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException();
        }

        User user = new User(
                null,
                request.firstName(),
                request.lastName(),
                email,
                passwordEncoder.encode(request.password())
        );

        return UserMapper.toResponse(userRepository.save(user));
    }
}
