package com.taskmanager.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class ProjectRequests {

    @Data
    public static class Create {
        @NotBlank(message = "is required")
        private String name;
        private String description;
    }

    @Data
    public static class Update {
        private String name;
        private String description;
    }
}
