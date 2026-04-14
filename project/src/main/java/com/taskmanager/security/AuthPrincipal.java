package com.taskmanager.security;

import lombok.Getter;
import java.util.UUID;

@Getter
public class AuthPrincipal {
    private final UUID userId;
    private final String email;

    public AuthPrincipal(UUID userId, String email) {
        this.userId = userId;
        this.email = email;
    }
}
