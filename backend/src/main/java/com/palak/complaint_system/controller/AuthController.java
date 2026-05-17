package com.palak.complaint_system.controller;

import com.palak.complaint_system.dto.AuthResponse;
import com.palak.complaint_system.dto.LoginRequest;
import com.palak.complaint_system.dto.RegisterUserRequest;
import com.palak.complaint_system.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService){
        this.userService = userService;
    }

    @GetMapping("/health-check")
    public String healthCheck(){
        return "OK";
    }

    @PostMapping("/signup")
    public ResponseEntity<String> signup(@Valid @RequestBody RegisterUserRequest userRequest){
        userService.registerUser(userRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("User created successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login( @RequestBody LoginRequest userRequest){
        AuthResponse authResponse = userService.loginUser(userRequest);
        return ResponseEntity.status(HttpStatus.OK).body(authResponse);
    }
}

