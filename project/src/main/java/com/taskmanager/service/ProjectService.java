package com.taskmanager.service;

import com.taskmanager.dto.request.ProjectRequests;
import com.taskmanager.dto.response.Responses.*;
import com.taskmanager.entity.Project;
import com.taskmanager.exception.ForbiddenException;
import com.taskmanager.exception.NotFoundException;
import com.taskmanager.repository.ProjectRepository;
import com.taskmanager.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class ProjectService {

    private static final Logger log = LoggerFactory.getLogger(ProjectService.class);

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final TaskService taskService;

    public ProjectService(ProjectRepository projectRepository,
                          TaskRepository taskRepository,
                          TaskService taskService) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.taskService = taskService;
    }

    public PagedResponse<ProjectResponse> listForUser(UUID userId, int page, int limit) {
        List<ProjectResponse> projects = projectRepository
                .findAccessibleByUser(userId, page, limit)
                .stream()
                .map(p -> toResponse(p, false))
                .toList();

        long total = projectRepository.countAccessibleByUser(userId);

        return PagedResponse.<ProjectResponse>builder()
                .data(projects)
                .page(page)
                .limit(limit)
                .total(total)
                .totalPages((int) Math.ceil((double) total / limit))
                .build();
    }

    public ProjectResponse create(ProjectRequests.Create req, UUID ownerId) {
        Project project = new Project();
        project.setName(req.getName());
        project.setDescription(req.getDescription());
        project.setOwnerId(ownerId);

        Project saved = projectRepository.save(project);
        log.info("Created project id={} owner={}", saved.getId(), ownerId);
        return toResponse(saved, false);
    }

    public ProjectResponse getWithTasks(UUID projectId, UUID requesterId) {
        Project project = findAndCheckAccess(projectId, requesterId);
        return toResponse(project, true);
    }

    public ProjectResponse update(UUID projectId, ProjectRequests.Update req, UUID requesterId) {
        Project project = findById(projectId);
        checkOwner(project, requesterId);

        project.setName(req.getName());
        project.setDescription(req.getDescription());

        Project updated = projectRepository.update(project);
        log.info("Updated project id={}", projectId);
        return toResponse(updated, false);
    }

    public void delete(UUID projectId, UUID requesterId) {
        Project project = findById(projectId);
        checkOwner(project, requesterId);

        projectRepository.deleteById(projectId); // tasks deleted via CASCADE
        log.info("Deleted project id={}", projectId);
    }

    public ProjectStats stats(UUID projectId, UUID requesterId) {
        findAndCheckAccess(projectId, requesterId);
        return ProjectStats.builder()
                .byStatus(taskRepository.countByStatus(projectId))
                .byAssignee(taskRepository.countByAssignee(projectId))
                .build();
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    public Project findById(UUID id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("project not found"));
    }

    /** Returns project if user is owner or has tasks in it, else 404. */
    private Project findAndCheckAccess(UUID projectId, UUID userId) {
        Project p = findById(projectId);
        // Owner always has access; otherwise check tasks list
        if (p.getOwnerId().equals(userId)) return p;

        long count = taskRepository.countByProjectId(projectId, null, userId);
        if (count == 0) throw new NotFoundException("project not found");
        return p;
    }

    private void checkOwner(Project project, UUID userId) {
        if (!project.getOwnerId().equals(userId)) {
            throw new ForbiddenException("only the project owner can perform this action");
        }
    }

    private ProjectResponse toResponse(Project p, boolean includeTasks) {
        var builder = ProjectResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .ownerId(p.getOwnerId())
                .createdAt(p.getCreatedAt());

        if (includeTasks) {
            List<TaskResponse> tasks = taskRepository
                    .findByProjectId(p.getId(), null, null, 1, 200)
                    .stream()
                    .map(taskService::toResponse)
                    .toList();
            builder.tasks(tasks);
        }

        return builder.build();
    }
}
