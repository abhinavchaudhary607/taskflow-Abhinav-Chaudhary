package com.taskmanager.repository;

import com.taskmanager.entity.User;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public class UserRepository {

    private final JdbcClient jdbc;

    public UserRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<User> findByEmail(String email) {
        return jdbc.sql("SELECT * FROM users WHERE email = :email")
                .param("email", email)
                .query(this::mapRow)
                .optional();
    }

    public Optional<User> findById(UUID id) {
        return jdbc.sql("SELECT * FROM users WHERE id = :id")
                .param("id", id)
                .query(this::mapRow)
                .optional();
    }

    public boolean existsByEmail(String email) {
        Integer count = jdbc.sql("SELECT COUNT(*) FROM users WHERE email = :email")
                .param("email", email)
                .query(Integer.class)
                .single();
        return count != null && count > 0;
    }

    public User save(User user) {
        if (user.getId() == null) {
            user.setId(UUID.randomUUID());
        }
        jdbc.sql("""
                INSERT INTO users (id, name, email, password, created_at)
                VALUES (:id, :name, :email, :password, NOW())
                """)
                .param("id", user.getId())
                .param("name", user.getName())
                .param("email", user.getEmail())
                .param("password", user.getPassword())
                .update();

        return findById(user.getId()).orElseThrow();
    }

    private User mapRow(ResultSet rs, int rowNum) throws SQLException {
        User u = new User();
        u.setId(rs.getObject("id", UUID.class));
        u.setName(rs.getString("name"));
        u.setEmail(rs.getString("email"));
        u.setPassword(rs.getString("password"));
        u.setCreatedAt(rs.getObject("created_at", OffsetDateTime.class));
        return u;
    }
}
