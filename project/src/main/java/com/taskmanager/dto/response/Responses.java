package com.taskmanager.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class Responses {

    @Data @Builder
    public static class TokenResponse {
        private String accessToken;
        private String tokenType;
        private long expiresIn;
        private String name;
        private UUID userId;
        private String email;
    }

    @Data @Builder
    public static class UserResponse {
        private UUID id;
        private String name;
        private String email;
        private OffsetDateTime createdAt;
    }

    @Data @Builder
    public static class ProjectResponse {
        private UUID id;
        private String name;
        private String description;
        private UUID ownerId;
        private OffsetDateTime createdAt;
        @JsonInclude(JsonInclude.Include.NON_NULL)
        private List<TaskResponse> tasks;
    }

    @Data @Builder
    public static class TaskResponse {
        private UUID id;
        private String title;
        private String description;
        private String status;
        private String priority;
        private UUID projectId;
        private UUID assigneeId;
        private UUID creatorId;
        private LocalDate dueDate;
        private OffsetDateTime createdAt;
        private OffsetDateTime updatedAt;
    }

    @Data @Builder
    public static class PagedResponse<T> {
        private List<T> data;
        private int page;
        private int limit;
        private long total;
        private int totalPages;
    }

    @Data @Builder
    public static class ProjectStats {
        private Map<String, Long> byStatus;
        private Map<String, Long> byAssignee;
    }

    @Data @Builder
    public static class ErrorResponse {
        private String error;
        @JsonInclude(JsonInclude.Include.NON_NULL)
        private Map<String, String> fields;
    }
}
