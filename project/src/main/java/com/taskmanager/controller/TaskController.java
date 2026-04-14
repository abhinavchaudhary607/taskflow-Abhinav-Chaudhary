package com.taskmanager.controller;

import com.taskmanager.dto.request.TaskRequests;
import com.taskmanager.dto.response.Responses.PagedResponse;
import com.taskmanager.dto.response.Responses.TaskResponse;
import com.taskmanager.security.AuthPrincipal;
import com.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/projects/{projectId}/tasks")
    public PagedResponse<TaskResponse> list(
            @PathVariable UUID projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) UUID assignee,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return taskService.list(projectId, status, assignee, principal.getUserId(), page, limit);
    }

    @PostMapping("/projects/{projectId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse create(
            @PathVariable UUID projectId,
            @Valid @RequestBody TaskRequests.Create req,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return taskService.create(projectId, req, principal.getUserId());
    }

    @PatchMapping("/tasks/{id}")
    public TaskResponse update(
            @PathVariable UUID id,
            @RequestBody TaskRequests.Update req,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return taskService.update(id, req, principal.getUserId());
    }

    @DeleteMapping("/tasks/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal AuthPrincipal principal) {
        taskService.delete(id, principal.getUserId());
    }
}
