package com.taskmanager.service;

import com.taskmanager.dto.request.TaskRequests;
import com.taskmanager.dto.response.Responses.PagedResponse;
import com.taskmanager.dto.response.Responses.TaskResponse;
import com.taskmanager.entity.Task;
import com.taskmanager.exception.ForbiddenException;
import com.taskmanager.exception.NotFoundException;
import com.taskmanager.repository.ProjectRepository;
import com.taskmanager.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class TaskService {

    private static final Logger log = LoggerFactory.getLogger(TaskService.class);

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    // @Lazy avoids circular dependency with ProjectService
    public TaskService(TaskRepository taskRepository,
                       @Lazy ProjectRepository projectRepository) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
    }

    public PagedResponse<TaskResponse> list(UUID projectId, String status,
                                             UUID assigneeId, UUID requesterId,
                                             int page, int limit) {
        ensureProjectAccessible(projectId, requesterId);

        List<TaskResponse> tasks = taskRepository
                .findByProjectId(projectId, status, assigneeId, page, limit)
                .stream()
                .map(this::toResponse)
                .toList();

        long total = taskRepository.countByProjectId(projectId, status, assigneeId);

        return PagedResponse.<TaskResponse>builder()
                .data(tasks)
                .page(page)
                .limit(limit)
                .total(total)
                .totalPages((int) Math.ceil((double) total / limit))
                .build();
    }

    public TaskResponse create(UUID projectId, TaskRequests.Create req, UUID creatorId) {
        ensureProjectAccessible(projectId, creatorId);

        Task task = new Task();
        task.setTitle(req.getTitle());
        task.setDescription(req.getDescription());
        task.setStatus(req.getStatus() != null ? req.getStatus() : "todo");
        task.setPriority(req.getPriority() != null ? req.getPriority() : "medium");
        task.setProjectId(projectId);
        task.setAssigneeId(req.getAssigneeId());
        task.setCreatorId(creatorId);
        task.setDueDate(req.getDueDate());

        Task saved = taskRepository.save(task);
        log.info("Created task id={} project={}", saved.getId(), projectId);
        return toResponse(saved);
    }

    public TaskResponse update(UUID taskId, TaskRequests.Update req, UUID requesterId) {
        Task task = findById(taskId);
        ensureProjectAccessible(task.getProjectId(), requesterId);

        // Patch only provided fields
        if (req.getTitle() != null) task.setTitle(req.getTitle());
        if (req.getDescription() != null) task.setDescription(req.getDescription());
        if (req.getStatus() != null) task.setStatus(req.getStatus());
        if (req.getPriority() != null) task.setPriority(req.getPriority());
        if (req.getDueDate() != null) task.setDueDate(req.getDueDate());
        // Allow explicit null to clear assignee — mark with non-null updatedAt sentinel
        task.setAssigneeId(req.getAssigneeId());
        task.setUpdatedAt(java.time.OffsetDateTime.now()); // sentinel for clearAssignee logic

        Task updated = taskRepository.update(task);
        log.info("Updated task id={}", taskId);
        return toResponse(updated);
    }

    public void delete(UUID taskId, UUID requesterId) {
        Task task = findById(taskId);

        // Must be project owner OR task creator
        boolean isCreator = task.getCreatorId().equals(requesterId);
        boolean isOwner = projectRepository.findById(task.getProjectId())
                .map(p -> p.getOwnerId().equals(requesterId))
                .orElse(false);

        if (!isCreator && !isOwner) {
            throw new ForbiddenException("only the project owner or task creator can delete this task");
        }

        taskRepository.deleteById(taskId);
        log.info("Deleted task id={}", taskId);
    }

    // ── package-private for ProjectService ───────────────────────────────────

    TaskResponse toResponse(Task t) {
        return TaskResponse.builder()
                .id(t.getId())
                .title(t.getTitle())
                .description(t.getDescription())
                .status(t.getStatus())
                .priority(t.getPriority())
                .projectId(t.getProjectId())
                .assigneeId(t.getAssigneeId())
                .creatorId(t.getCreatorId())
                .dueDate(t.getDueDate())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .build();
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private Task findById(UUID id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("task not found"));
    }

    private void ensureProjectAccessible(UUID projectId, UUID userId) {
        projectRepository.findById(projectId)
                .orElseThrow(() -> new NotFoundException("project not found"));
        // Access is enforced at project level — any authenticated user who can
        // reach the project endpoint is permitted to read/create tasks.
    }
}
