package com.taskmanager.integration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.*;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class AuthIntegrationTest extends BaseIntegrationTest {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void register_success_returns201AndUserPayload() {
        var body = Map.of(
                "name", "Alice",
                "email", "alice+" + UUID.randomUUID() + "@example.com",
                "password", "password123"
        );

        ResponseEntity<Map> response = rest.postForEntity(
                baseUrl() + "/auth/register", body, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).containsKey("id");
        assertThat(response.getBody()).containsKey("email");
        assertThat(response.getBody()).doesNotContainKey("password");
    }

    @Test
    void register_duplicateEmail_returns409() {
        String email = "dup+" + UUID.randomUUID() + "@example.com";
        var body = Map.of("name", "Bob", "email", email, "password", "password123");

        rest.postForEntity(baseUrl() + "/auth/register", body, Map.class);
        ResponseEntity<Map> second = rest.postForEntity(
                baseUrl() + "/auth/register", body, Map.class);

        assertThat(second.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void register_missingFields_returns400WithFieldErrors() {
        var body = Map.of("name", "NoEmail");

        ResponseEntity<Map> response = rest.postForEntity(
                baseUrl() + "/auth/register", body, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).containsKey("fields");
        @SuppressWarnings("unchecked")
        Map<String, String> fields = (Map<String, String>) response.getBody().get("fields");
        assertThat(fields).containsKey("email");
    }

    @Test
    void login_success_returnsJwt() {
        String email = "login+" + UUID.randomUUID() + "@example.com";
        var regBody = Map.of("name", "Carol", "email", email, "password", "password123");
        rest.postForEntity(baseUrl() + "/auth/register", regBody, Map.class);

        var loginBody = Map.of("email", email, "password", "password123");
        ResponseEntity<Map> response = rest.postForEntity(
                baseUrl() + "/auth/login", loginBody, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).containsKey("accessToken");
        assertThat(response.getBody().get("tokenType")).isEqualTo("Bearer");
    }

    @Test
    void login_wrongPassword_returns401() {
        String email = "wrong+" + UUID.randomUUID() + "@example.com";
        rest.postForEntity(baseUrl() + "/auth/register",
                Map.of("name", "Dave", "email", email, "password", "password123"), Map.class);

        var loginBody = Map.of("email", email, "password", "wrongpassword");
        ResponseEntity<Map> response = rest.postForEntity(
                baseUrl() + "/auth/login", loginBody, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void protectedEndpoint_withoutToken_returns401() {
        ResponseEntity<Map> response = rest.getForEntity(
                baseUrl() + "/projects", Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }
}
