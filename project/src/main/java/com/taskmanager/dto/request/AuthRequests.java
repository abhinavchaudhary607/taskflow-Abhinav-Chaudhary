package com.taskmanager.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class AuthRequests {

    @Data
    public static class Register {
        @NotBlank(message = "is required")
        private String name;

        @NotBlank(message = "is required")
        @Email(message = "must be a valid email")
        private String email;

        @NotBlank(message = "is required")
        @Size(min = 8, message = "must be at least 8 characters")
        private String password;
    }

    @Data
    public static class Login {
        @NotBlank(message = "is required")
        @Email(message = "must be a valid email")
        private String email;

        @NotBlank(message = "is required")
        private String password;
    }
}
