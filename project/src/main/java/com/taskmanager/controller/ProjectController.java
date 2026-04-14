package com.taskmanager.controller;

import com.taskmanager.dto.request.ProjectRequests;
import com.taskmanager.dto.response.Responses.*;
import com.taskmanager.security.AuthPrincipal;
import com.taskmanager.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public PagedResponse<ProjectResponse> list(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return projectService.listForUser(principal.getUserId(), page, limit);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse create(
            @Valid @RequestBody ProjectRequests.Create req,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return projectService.create(req, principal.getUserId());
    }

    @GetMapping("/{id}")
    public ProjectResponse get(
            @PathVariable UUID id,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return projectService.getWithTasks(id, principal.getUserId());
    }

    @PatchMapping("/{id}")
    public ProjectResponse update(
            @PathVariable UUID id,
            @RequestBody ProjectRequests.Update req,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return projectService.update(id, req, principal.getUserId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal AuthPrincipal principal) {
        projectService.delete(id, principal.getUserId());
    }

    @GetMapping("/{id}/stats")
    public ProjectStats stats(
            @PathVariable UUID id,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return projectService.stats(id, principal.getUserId());
    }
}
