package com.user.controller;

import com.user.dto.AuthResponse;
import com.user.dto.LoginRequest;
import com.user.dto.SignupRequest;
import com.user.entity.User;
import com.user.security.JwtTokenProvider;
import com.user.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {
    
    @Autowired
    private AuthService authService;
    
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    
    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest request) {
        try {
            AuthResponse response = authService.signup(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("회원가입 실패: " + e.getMessage());
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("로그인 실패: " + e.getMessage());
        }
    }
    
    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                
                if (jwtTokenProvider.validateToken(token)) {
                    String username = jwtTokenProvider.getUsernameFromToken(token);
                    User user = authService.getUserByUsername(username);
                    return ResponseEntity.ok(new AuthResponse(token, user));
                }
            }
            return ResponseEntity.status(401).body("유효하지 않은 토큰입니다.");
        } catch (Exception e) {
            return ResponseEntity.status(401).body("토큰 검증 실패: " + e.getMessage());
        }
    }
    
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                
                if (jwtTokenProvider.validateToken(token)) {
                    Long userId = jwtTokenProvider.getUserIdFromToken(token);
                    User user = authService.getUserById(userId);
                    
                    // 비밀번호 제외하고 반환
                    user.setPassword(null);
                    return ResponseEntity.ok(user);
                }
            }
            return ResponseEntity.status(401).body("인증이 필요합니다.");
        } catch (Exception e) {
            return ResponseEntity.status(401).body("프로필 조회 실패: " + e.getMessage());
        }
    }
}