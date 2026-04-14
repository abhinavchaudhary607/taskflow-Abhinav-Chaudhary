package com.taskmanager.repository;

import com.taskmanager.entity.Task;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
public class TaskRepository {

    private final JdbcClient jdbc;

    public TaskRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<Task> findById(UUID id) {
        return jdbc.sql("SELECT * FROM tasks WHERE id = :id")
                .param("id", id)
                .query(this::mapRow)
                .optional();
    }

    public List<Task> findByProjectId(UUID projectId, String status, UUID assigneeId,
                                       int page, int limit) {
        // Build query dynamically based on filters
        StringBuilder sql = new StringBuilder("SELECT * FROM tasks WHERE project_id = :projectId");
        List<String> conditions = new ArrayList<>();

        if (status != null) conditions.add(" AND status = :status::task_status");
        if (assigneeId != null) conditions.add(" AND assignee_id = :assigneeId");

        conditions.forEach(sql::append);
        sql.append(" ORDER BY created_at DESC LIMIT :limit OFFSET :offset");

        int offset = (page - 1) * limit;

        var spec = jdbc.sql(sql.toString())
                .param("projectId", projectId)
                .param("limit", limit)
                .param("offset", offset);

        if (status != null) spec = spec.param("status", status);
        if (assigneeId != null) spec = spec.param("assigneeId", assigneeId);

        return spec.query(this::mapRow).list();
    }

    public long countByProjectId(UUID projectId, String status, UUID assigneeId) {
        StringBuilder sql = new StringBuilder("SELECT COUNT(*) FROM tasks WHERE project_id = :projectId");
        if (status != null) sql.append(" AND status = :status::task_status");
        if (assigneeId != null) sql.append(" AND assignee_id = :assigneeId");

        var spec = jdbc.sql(sql.toString()).param("projectId", projectId);
        if (status != null) spec = spec.param("status", status);
        if (assigneeId != null) spec = spec.param("assigneeId", assigneeId);

        return spec.query(Long.class).single();
    }

    public Task save(Task task) {
        if (task.getId() == null) {
            task.setId(UUID.randomUUID());
        }
        jdbc.sql("""
                INSERT INTO tasks (id, title, description, status, priority,
                                   project_id, assignee_id, creator_id, due_date, created_at, updated_at)
                VALUES (:id, :title, :description, :status::task_status, :priority::task_priority,
                        :projectId, :assigneeId, :creatorId, :dueDate, NOW(), NOW())
                """)
                .param("id", task.getId())
                .param("title", task.getTitle())
                .param("description", task.getDescription())
                .param("status", task.getStatus())
                .param("priority", task.getPriority())
                .param("projectId", task.getProjectId())
                .param("assigneeId", task.getAssigneeId())
                .param("creatorId", task.getCreatorId())
                .param("dueDate", task.getDueDate())
                .update();

        return findById(task.getId()).orElseThrow();
    }

    public Task update(Task task) {
        jdbc.sql("""
                UPDATE tasks
                SET title       = COALESCE(:title, title),
                    description = COALESCE(:description, description),
                    status      = COALESCE(:status::task_status, status),
                    priority    = COALESCE(:priority::task_priority, priority),
                    assignee_id = CASE WHEN :clearAssignee THEN NULL ELSE COALESCE(:assigneeId, assignee_id) END,
                    due_date    = COALESCE(:dueDate, due_date),
                    updated_at  = NOW()
                WHERE id = :id
                """)
                .param("id", task.getId())
                .param("title", task.getTitle())
                .param("description", task.getDescription())
                .param("status", task.getStatus())
                .param("priority", task.getPriority())
                .param("assigneeId", task.getAssigneeId())
                .param("clearAssignee", task.getAssigneeId() == null && task.getUpdatedAt() != null)
                .param("dueDate", task.getDueDate())
                .update();

        return findById(task.getId()).orElseThrow();
    }

    public void deleteById(UUID id) {
        jdbc.sql("DELETE FROM tasks WHERE id = :id")
                .param("id", id)
                .update();
    }

    /** Count tasks by status for a project. */
    public Map<String, Long> countByStatus(UUID projectId) {
        return jdbc.sql("""
                SELECT status::text, COUNT(*) as cnt
                FROM tasks WHERE project_id = :projectId
                GROUP BY status
                """)
                .param("projectId", projectId)
                .query((rs, n) -> Map.entry(rs.getString("status"), rs.getLong("cnt")))
                .list()
                .stream()
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    /** Count tasks by assignee for a project. */
    public Map<String, Long> countByAssignee(UUID projectId) {
        return jdbc.sql("""
                SELECT COALESCE(u.name, 'unassigned') as assignee_name, COUNT(*) as cnt
                FROM tasks t
                LEFT JOIN users u ON u.id = t.assignee_id
                WHERE t.project_id = :projectId
                GROUP BY u.name
                """)
                .param("projectId", projectId)
                .query((rs, n) -> Map.entry(rs.getString("assignee_name"), rs.getLong("cnt")))
                .list()
                .stream()
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    private Task mapRow(ResultSet rs, int rowNum) throws SQLException {
        Task t = new Task();
        t.setId(rs.getObject("id", UUID.class));
        t.setTitle(rs.getString("title"));
        t.setDescription(rs.getString("description"));
        t.setStatus(rs.getString("status"));
        t.setPriority(rs.getString("priority"));
        t.setProjectId(rs.getObject("project_id", UUID.class));
        t.setAssigneeId(rs.getObject("assignee_id", UUID.class));
        t.setCreatorId(rs.getObject("creator_id", UUID.class));
        var dueDate = rs.getDate("due_date");
        if (dueDate != null) t.setDueDate(dueDate.toLocalDate());
        t.setCreatedAt(rs.getObject("created_at", OffsetDateTime.class));
        t.setUpdatedAt(rs.getObject("updated_at", OffsetDateTime.class));
        return t;
    }
}
