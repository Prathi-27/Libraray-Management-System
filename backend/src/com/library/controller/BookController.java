package com.library.controller;

import com.library.model.Book;
import com.library.service.BookService;
import com.library.util.JsonUtil;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

public class BookController {
    private final BookService bookService = new BookService();

    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath(); // e.g. /api/books or /api/books/5
        String query = exchange.getRequestURI().getQuery();

        try {
            if ("GET".equalsIgnoreCase(method)) {
                if (path.matches("^/api/books/\\d+$")) {
                    int id = Integer.parseInt(path.substring(path.lastIndexOf('/') + 1));
                    Book book = bookService.getBookById(id);
                    sendResponse(exchange, 200, Map.of("success", true, "data", book));
                } else {
                    Map<String, String> qMap = parseQuery(query);
                    List<Book> books = bookService.getAllBooks(qMap.get("search"), qMap.get("category"));
                    sendResponse(exchange, 200, Map.of("success", true, "count", books.size(), "data", books));
                }
            } else if ("POST".equalsIgnoreCase(method)) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                Book book = parseBookFromBody(body);
                Book created = bookService.addBook(book);
                sendResponse(exchange, 201, Map.of("success", true, "message", "Book added successfully", "data", created));
            } else if ("PUT".equalsIgnoreCase(method) && path.matches("^/api/books/\\d+$")) {
                int id = Integer.parseInt(path.substring(path.lastIndexOf('/') + 1));
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                Book book = parseBookFromBody(body);
                Book updated = bookService.updateBook(id, book);
                sendResponse(exchange, 200, Map.of("success", true, "message", "Book updated successfully", "data", updated));
            } else if ("DELETE".equalsIgnoreCase(method) && path.matches("^/api/books/\\d+$")) {
                int id = Integer.parseInt(path.substring(path.lastIndexOf('/') + 1));
                bookService.deleteBook(id);
                sendResponse(exchange, 200, Map.of("success", true, "message", "Book deleted successfully"));
            } else {
                sendResponse(exchange, 405, Map.of("error", "Method not allowed"));
            }
        } catch (IllegalArgumentException e) {
            sendResponse(exchange, 400, Map.of("success", false, "error", e.getMessage()));
        } catch (Exception e) {
            sendResponse(exchange, 500, Map.of("success", false, "error", e.getMessage()));
        }
    }

    private Book parseBookFromBody(String json) {
        Map<String, String> map = JsonUtil.parseJsonBody(json);
        Book b = new Book();
        b.setIsbn(map.get("isbn"));
        b.setTitle(map.get("title"));
        b.setAuthor(map.get("author"));
        b.setCategory(map.get("category"));
        b.setPublisher(map.get("publisher"));
        b.setLanguage(map.getOrDefault("language", "English"));
        b.setShelfNumber(map.get("shelfNumber"));

        try { b.setPublicationYear(Integer.parseInt(map.getOrDefault("publicationYear", "2024"))); } catch (Exception ignored) {}
        try { b.setTotalQuantity(Integer.parseInt(map.getOrDefault("totalQuantity", "1"))); } catch (Exception ignored) {}
        try { b.setAvailableQuantity(Integer.parseInt(map.getOrDefault("availableQuantity", map.getOrDefault("totalQuantity", "1")))); } catch (Exception ignored) {}

        return b;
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
