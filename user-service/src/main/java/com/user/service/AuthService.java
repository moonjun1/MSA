package com.user.service;

import com.user.dto.AuthResponse;
import com.user.dto.LoginRequest;
import com.user.dto.SignupRequest;
import com.user.entity.User;
import com.user.entity.UserRole;
import com.user.repository.UserRepository;
import com.user.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    
    public AuthResponse signup(SignupRequest request) {
        // 중복 체크
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("이미 존재하는 사용자명입니다.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("이미 등록된 이메일입니다.");
        }
        
        // 사용자 생성
        User user = new User(
            request.getUsername(),
            passwordEncoder.encode(request.getPassword()),
            request.getName(),
            request.getEmail(),
            request.getPhone()
        );
        user.setRole(UserRole.USER);
        
        user = userRepository.save(user);
        
        // JWT 토큰 생성
        String token = jwtTokenProvider.createToken(user);
        
        return new AuthResponse(token, user);
    }
    
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
        
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("비밀번호가 일치하지 않습니다.");
        }
        
        // JWT 토큰 생성
        String token = jwtTokenProvider.createToken(user);
        
        return new AuthResponse(token, user);
    }
    
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
    }
    
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
    }
}