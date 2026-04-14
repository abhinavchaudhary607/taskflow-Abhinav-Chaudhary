package com.taskmanager.controller;

import com.taskmanager.dto.request.AuthRequests;
import com.taskmanager.dto.response.Responses.TokenResponse;
import com.taskmanager.dto.response.Responses.UserResponse;
import com.taskmanager.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody AuthRequests.Register req) {
        return authService.register(req);
    }

    @PostMapping("/login")
    public TokenResponse login(@Valid @RequestBody AuthRequests.Login req) {
        return authService.login(req);
    }
}
