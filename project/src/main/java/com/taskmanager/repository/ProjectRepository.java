package com.taskmanager.repository;

import com.taskmanager.entity.Project;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ProjectRepository {

    private final JdbcClient jdbc;

    public ProjectRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<Project> findById(UUID id) {
        return jdbc.sql("SELECT * FROM projects WHERE id = :id")
                .param("id", id)
                .query(this::mapRow)
                .optional();
    }

    /**
     * Projects the user owns OR has tasks assigned to them in.
     */
    public List<Project> findAccessibleByUser(UUID userId, int page, int limit) {
        int offset = (page - 1) * limit;
        return jdbc.sql("""
                SELECT DISTINCT p.* FROM projects p
                LEFT JOIN tasks t ON t.project_id = p.id
                WHERE p.owner_id = :userId OR t.assignee_id = :userId
                ORDER BY p.created_at DESC
                LIMIT :limit OFFSET :offset
                """)
                .param("userId", userId)
                .param("limit", limit)
                .param("offset", offset)
                .query(this::mapRow)
                .list();
    }

    public long countAccessibleByUser(UUID userId) {
        return jdbc.sql("""
                SELECT COUNT(DISTINCT p.id) FROM projects p
                LEFT JOIN tasks t ON t.project_id = p.id
                WHERE p.owner_id = :userId OR t.assignee_id = :userId
                """)
                .param("userId", userId)
                .query(Long.class)
                .single();
    }

    public Project save(Project project) {
        if (project.getId() == null) {
            project.setId(UUID.randomUUID());
        }
        jdbc.sql("""
                INSERT INTO projects (id, name, description, owner_id, created_at)
                VALUES (:id, :name, :description, :ownerId, NOW())
                """)
                .param("id", project.getId())
                .param("name", project.getName())
                .param("description", project.getDescription())
                .param("ownerId", project.getOwnerId())
                .update();

        return findById(project.getId()).orElseThrow();
    }

    public Project update(Project project) {
        jdbc.sql("""
                UPDATE projects
                SET name        = COALESCE(:name, name),
                    description = COALESCE(:description, description)
                WHERE id = :id
                """)
                .param("id", project.getId())
                .param("name", project.getName())
                .param("description", project.getDescription())
                .update();

        return findById(project.getId()).orElseThrow();
    }

    public void deleteById(UUID id) {
        jdbc.sql("DELETE FROM projects WHERE id = :id")
                .param("id", id)
                .update();
    }

    private Project mapRow(ResultSet rs, int rowNum) throws SQLException {
        Project p = new Project();
        p.setId(rs.getObject("id", UUID.class));
        p.setName(rs.getString("name"));
        p.setDescription(rs.getString("description"));
        p.setOwnerId(rs.getObject("owner_id", UUID.class));
        p.setCreatedAt(rs.getObject("created_at", OffsetDateTime.class));
        return p;
    }
}
