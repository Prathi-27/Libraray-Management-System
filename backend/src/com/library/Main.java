package com.library;

import com.library.controller.*;
import com.library.model.User;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;

public class Main {
    private static final int PORT = 8080;
    private static final Map<String, User> SESSIONS = new ConcurrentHashMap<>();

    private static final AuthController authController = new AuthController();
    private static final BookController bookController = new BookController();
    private static final MemberController memberController = new MemberController();
    private static final TransactionController transactionController = new TransactionController();

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.setExecutor(Executors.newFixedThreadPool(10));

        System.out.println("=================================================");
        System.out.println("Library Management System - Core Java Backend");
        System.out.println("Server running at: http://localhost:" + PORT);
        System.out.println("=================================================");

        // Router handler
        server.createContext("/api", new HttpHandler() {
            @Override
            public void handle(HttpExchange exchange) throws IOException {
                // Handle CORS preflight
                exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
                exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
                exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Session-Id");

                if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                    exchange.sendResponseHeaders(204, -1);
                    return;
                }

                String path = exchange.getRequestURI().getPath();
                String sessionId = exchange.getRequestHeaders().getFirst("X-Session-Id");
                User currentUser = sessionId != null ? SESSIONS.get(sessionId) : null;

                try {
                    if (path.startsWith("/api/auth/login")) {
                        authController.handleLogin(exchange, SESSIONS);
                    } else if (path.startsWith("/api/auth/logout")) {
                        authController.handleLogout(exchange, sessionId, SESSIONS);
                    } else if (path.startsWith("/api/auth/session")) {
                        authController.handleSession(exchange, currentUser);
                    } else if (path.startsWith("/api/books")) {
                        bookController.handle(exchange);
                    } else if (path.startsWith("/api/members")) {
                        memberController.handle(exchange);
                    } else if (path.startsWith("/api/transactions")) {
                        transactionController.handleTransactions(exchange);
                    } else if (path.startsWith("/api/dashboard")) {
                        transactionController.handleDashboard(exchange);
                    } else {
                        byte[] err = "{\"error\":\"Route not found\"}".getBytes(StandardCharsets.UTF_8);
                        exchange.getResponseHeaders().set("Content-Type", "application/json");
                        exchange.sendResponseHeaders(404, err.length);
                        try (OutputStream os = exchange.getResponseBody()) { os.write(err); }
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                    byte[] err = ("{\"error\":\"Server error: " + e.getMessage() + "\"}").getBytes(StandardCharsets.UTF_8);
                    exchange.getResponseHeaders().set("Content-Type", "application/json");
                    exchange.sendResponseHeaders(500, err.length);
                    try (OutputStream os = exchange.getResponseBody()) { os.write(err); }
                }
            }
        });

        server.start();
    }
}
