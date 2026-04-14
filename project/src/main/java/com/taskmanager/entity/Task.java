package com.taskmanager.entity;

import lombok.Data;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Data
public class Task {
    private UUID id;
    private String title;
    private String description;
    private String status;   // todo | in_progress | done
    private String priority; // low | medium | high
    private UUID projectId;
    private UUID assigneeId;
    private UUID creatorId;
    private LocalDate dueDate;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
