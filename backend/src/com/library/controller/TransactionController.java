package com.library.controller;

import com.library.model.Transaction;
import com.library.service.TransactionService;
import com.library.util.JsonUtil;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

public class TransactionController {
    private final TransactionService transactionService = new TransactionService();

    public void handleTransactions(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();
        String query = exchange.getRequestURI().getQuery();

        try {
            if ("GET".equalsIgnoreCase(method)) {
                Map<String, String> qMap = parseQuery(query);
                List<Transaction> list = transactionService.getAllTransactions(
                    qMap.get("search"),
                    qMap.get("status"),
                    qMap.get("dateFrom"),
                    qMap.get("dateTo")
                );
                sendResponse(exchange, 200, Map.of("success", true, "count", list.size(), "data", list));
            } else if ("POST".equalsIgnoreCase(method) && "/api/transactions/issue".equalsIgnoreCase(path)) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                Map<String, String> map = JsonUtil.parseJsonBody(body);
                
                int memberId = Integer.parseInt(map.get("memberId"));
                int bookId = Integer.parseInt(map.get("bookId"));

                Transaction tx = transactionService.issueBook(memberId, bookId);
                sendResponse(exchange, 201, Map.of("success", true, "message", "Book issued successfully", "data", tx));
            } else if ("POST".equalsIgnoreCase(method) && "/api/transactions/return".equalsIgnoreCase(path)) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                Map<String, String> map = JsonUtil.parseJsonBody(body);

                int transactionId = Integer.parseInt(map.get("transactionId"));
                Transaction tx = transactionService.returnBook(transactionId);
                sendResponse(exchange, 200, Map.of("success", true, "message", "Book returned successfully", "data", tx));
            } else {
                sendResponse(exchange, 405, Map.of("error", "Method not allowed"));
            }
        } catch (IllegalArgumentException e) {
            sendResponse(exchange, 400, Map.of("success", false, "error", e.getMessage()));
        } catch (Exception e) {
            sendResponse(exchange, 500, Map.of("success", false, "error", e.getMessage()));
        }
    }

    public void handleDashboard(HttpExchange exchange) throws IOException {
        try {
            Map<String, Object> stats = transactionService.getDashboardStats();
            sendResponse(exchange, 200, Map.of("success", true, "data", stats));
        } catch (Exception e) {
            sendResponse(exchange, 500, Map.of("success", false, "error", e.getMessage()));
        }
    }

    private Map<String, String> parseQuery(String query) {
        if (query == null || query.isEmpty()) return Map.of();
        Map<String, String> map = new java.util.HashMap<>();
        for (String param : query.split("&")) {
            String[] pair = param.split("=");
            if (pair.length == 2) {
                map.put(pair[0], java.net.URLDecoder.decode(pair[1], StandardCharsets.UTF_8));
            }
        }
        return map;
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
