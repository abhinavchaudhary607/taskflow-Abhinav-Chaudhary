package com.taskmanager.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
import java.time.LocalDate;
import java.util.UUID;

public class TaskRequests {

    @Data
    public static class Create {
        @NotBlank(message = "is required")
        private String title;

        private String description;

        @Pattern(regexp = "todo|in_progress|done", message = "must be todo, in_progress, or done")
        private String status = "todo";

        @Pattern(regexp = "low|medium|high", message = "must be low, medium, or high")
        private String priority = "medium";

        private UUID assigneeId;
        private LocalDate dueDate;
    }

    @Data
    public static class Update {
        private String title;
        private String description;

        @Pattern(regexp = "todo|in_progress|done", message = "must be todo, in_progress, or done")
        private String status;

        @Pattern(regexp = "low|medium|high", message = "must be low, medium, or high")
        private String priority;

        private UUID assigneeId;
        private LocalDate dueDate;
    }
}
