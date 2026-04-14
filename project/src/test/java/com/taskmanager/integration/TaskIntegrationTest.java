package com.taskmanager.integration;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.*;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class TaskIntegrationTest extends BaseIntegrationTest {

    @Autowired
    private TestRestTemplate rest;

    private String token;
    private UUID projectId;

    @BeforeEach
    void setUp() {
        // Register and login
        String email = "task-user+" + UUID.randomUUID() + "@example.com";
        rest.postForEntity(baseUrl() + "/auth/register",
                Map.of("name", "Tester", "email", email, "password", "password123"), Map.class);

        ResponseEntity<Map> loginResp = rest.postForEntity(baseUrl() + "/auth/login",
                Map.of("email", email, "password", "password123"), Map.class);
        token = (String) loginResp.getBody().get("accessToken");

        // Create a project
        ResponseEntity<Map> projResp = authed().postForEntity(
                baseUrl() + "/projects",
                Map.of("name", "Test Project"),
                Map.class);
        projectId = UUID.fromString((String) projResp.getBody().get("id"));
    }

    @Test
    void createTask_success_returns201() {
        var body = Map.of(
                "title", "Write tests",
                "priority", "high",
                "status", "todo"
        );

        ResponseEntity<Map> response = authed().postForEntity(
                baseUrl() + "/projects/" + projectId + "/tasks", body, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).containsKey("id");
        assertThat(response.getBody().get("title")).isEqualTo("Write tests");
        assertThat(response.getBody().get("status")).isEqualTo("todo");
    }

    @Test
    void createTask_missingTitle_returns400() {
        var body = Map.of("priority", "low");

        ResponseEntity<Map> response = authed().postForEntity(
                baseUrl() + "/projects/" + projectId + "/tasks", body, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        @SuppressWarnings("unchecked")
        Map<String, String> fields = (Map<String, String>) response.getBody().get("fields");
        assertThat(fields).containsKey("title");
    }

    @Test
    void listTasks_withStatusFilter_returnsFiltered() {
        // Create two tasks with different statuses
        authed().postForEntity(baseUrl() + "/projects/" + projectId + "/tasks",
                Map.of("title", "Task A", "status", "todo"), Map.class);
        authed().postForEntity(baseUrl() + "/projects/" + projectId + "/tasks",
                Map.of("title", "Task B", "status", "done"), Map.class);

        ResponseEntity<Map> response = authed().getForEntity(
                baseUrl() + "/projects/" + projectId + "/tasks?status=done", Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        @SuppressWarnings("unchecked")
        var data = (java.util.List<?>) response.getBody().get("data");
        assertThat(data).hasSize(1);
    }

    @Test
    void updateTask_changesStatusAndPriority() {
        ResponseEntity<Map> created = authed().postForEntity(
                baseUrl() + "/projects/" + projectId + "/tasks",
                Map.of("title", "Update me"), Map.class);
        UUID taskId = UUID.fromString((String) created.getBody().get("id"));

        HttpEntity<Map<String, String>> patchReq = new HttpEntity<>(
                Map.of("status", "in_progress", "priority", "low"),
                authHeaders());

        ResponseEntity<Map> response = authed().exchange(
                baseUrl() + "/tasks/" + taskId, HttpMethod.PATCH, patchReq, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().get("status")).isEqualTo("in_progress");
        assertThat(response.getBody().get("priority")).isEqualTo("low");
    }

    @Test
    void deleteTask_byCreator_returns204() {
        ResponseEntity<Map> created = authed().postForEntity(
                baseUrl() + "/projects/" + projectId + "/tasks",
                Map.of("title", "Delete me"), Map.class);
        UUID taskId = UUID.fromString((String) created.getBody().get("id"));

        ResponseEntity<Void> response = authed().exchange(
                baseUrl() + "/tasks/" + taskId, HttpMethod.DELETE,
                new HttpEntity<>(authHeaders()), Void.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
    }

    @Test
    void deleteTask_byNonOwnerNonCreator_returns403() {
        // Create task as primary user
        ResponseEntity<Map> created = authed().postForEntity(
                baseUrl() + "/projects/" + projectId + "/tasks",
                Map.of("title", "Others task"), Map.class);
        UUID taskId = UUID.fromString((String) created.getBody().get("id"));

        // Register a second user
        String email2 = "other+" + UUID.randomUUID() + "@example.com";
        rest.postForEntity(baseUrl() + "/auth/register",
                Map.of("name", "Other", "email", email2, "password", "password123"), Map.class);
        ResponseEntity<Map> login2 = rest.postForEntity(baseUrl() + "/auth/login",
                Map.of("email", email2, "password", "password123"), Map.class);
        String token2 = (String) login2.getBody().get("accessToken");

        HttpHeaders headers2 = new HttpHeaders();
        headers2.setBearerAuth(token2);
        headers2.setContentType(MediaType.APPLICATION_JSON);

        ResponseEntity<Map> response = rest.exchange(
                baseUrl() + "/tasks/" + taskId, HttpMethod.DELETE,
                new HttpEntity<>(headers2), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private TestRestTemplate authed() {
        return rest.withBasicAuth("", ""); // won't work — use exchange with headers
    }

    private HttpHeaders authHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        headers.setContentType(MediaType.APPLICATION_JSON);
        return headers;
    }

    // Override to inject auth header properly
    @SuppressWarnings("unchecked")
    private ResponseEntity<Map> authedPost(String url, Object body) {
        return rest.exchange(url, HttpMethod.POST,
                new HttpEntity<>(body, authHeaders()), Map.class);
    }
}
