package com.bloodbank.service;

import com.bloodbank.dto.AuthResponse;
import com.bloodbank.dto.LoginRequest;
import com.bloodbank.dto.RegisterRequest;
import com.bloodbank.model.User;
import com.bloodbank.repository.UserRepository;
import com.bloodbank.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse register(RegisterRequest req){
        if (userRepository.existsByEmail(req.getEmail())){
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        User.Role role;
        try{
            role = User.Role.valueOf(req.getRole().toUpperCase());
        }catch(Exception e){
            throw new IllegalArgumentException("Role must be STAFF or DONOR.");
        }

        if (role == User.Role.DONOR && (req.getBloodType() == null || req.getBloodType().isBlank())){
            throw new IllegalArgumentException("Blood type is required for donor accounts.");
        }

        User user = new User();
        user.setFullName(req.getFullName());
        user.setEmail(req.getEmail().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setPhone(req.getPhone());
        user.setRole(role);
        user.setBloodType(req.getBloodType());
        user.setSpecialization(req.getSpecialization());

        User saved = userRepository.save(user);
        String token = jwtUtil.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());

        return new AuthResponse(token, toProfile(saved));
    }

    public AuthResponse login(LoginRequest req){
        User user = userRepository.findByEmail(req.getEmail().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())){
            throw new IllegalArgumentException("Invalid email or password.");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, toProfile(user));
    }

    private AuthResponse.UserProfile toProfile(User user){
        return new AuthResponse.UserProfile(
                user.getId(), user.getFullName(), user.getEmail(),
                user.getRole().name(), user.getBloodType());
    }
}
