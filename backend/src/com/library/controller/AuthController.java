package com.library.controller;

import com.library.model.User;
import com.library.service.AuthService;
import com.library.util.JsonUtil;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

public class AuthController {
    private final AuthService authService = new AuthService();

    public void handleLogin(HttpExchange exchange, Map<String, User> sessions) throws IOException {
        if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
            sendResponse(exchange, 405, Map.of("error", "Method not allowed"));
            return;
        }

        try {
            String requestBody = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            Map<String, String> body = JsonUtil.parseJsonBody(requestBody);
            
            String username = body.get("username");
            String password = body.get("password");

            User user = authService.login(username, password);

            // Generate session ID
            String sessionId = "SESS_" + System.currentTimeMillis() + "_" + (int)(Math.random() * 10000);
            sessions.put(sessionId, user);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("sessionId", sessionId);
            response.put("user", Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "fullName", user.getFullName(),
                "role", user.getRole()
            ));

            sendResponse(exchange, 200, response);
        } catch (IllegalArgumentException e) {
            sendResponse(exchange, 400, Map.of("success", false, "error", e.getMessage()));
        } catch (Exception e) {
            sendResponse(exchange, 500, Map.of("success", false, "error", "Internal server error: " + e.getMessage()));
        }
    }

    public void handleLogout(HttpExchange exchange, String sessionId, Map<String, User> sessions) throws IOException {
        if (sessionId != null) {
            sessions.remove(sessionId);
        }
        sendResponse(exchange, 200, Map.of("success", true, "message", "Logged out successfully"));
    }

    public void handleSession(HttpExchange exchange, User currentUser) throws IOException {
        if (currentUser != null) {
            sendResponse(exchange, 200, Map.of(
                "authenticated", true,
                "user", Map.of(
                    "id", currentUser.getId(),
                    "username", currentUser.getUsername(),
                    "fullName", currentUser.getFullName(),
                    "role", currentUser.getRole()
                )
            ));
        } else {
            sendResponse(exchange, 401, Map.of("authenticated", false, "error", "No active session"));
        }
    }

    private void sendResponse(HttpExchange exchange, int statusCode, Object data) throws IOException {
        byte[] responseBytes = JsonUtil.toJson(data).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(statusCode, responseBytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(responseBytes);
        }
    }
}
