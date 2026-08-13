package com.library.controller;

import com.library.model.Member;
import com.library.service.MemberService;
import com.library.util.JsonUtil;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

public class MemberController {
    private final MemberService memberService = new MemberService();

    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();
        String query = exchange.getRequestURI().getQuery();

        try {
            if ("GET".equalsIgnoreCase(method)) {
                if (path.matches("^/api/members/\\d+$")) {
                    int id = Integer.parseInt(path.substring(path.lastIndexOf('/') + 1));
                    Member member = memberService.getMemberById(id);
                    sendResponse(exchange, 200, Map.of("success", true, "data", member));
                } else {
                    Map<String, String> qMap = parseQuery(query);
                    List<Member> members = memberService.getAllMembers(qMap.get("search"), qMap.get("department"));
                    sendResponse(exchange, 200, Map.of("success", true, "count", members.size(), "data", members));
                }
            } else if ("POST".equalsIgnoreCase(method)) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                Member member = parseMemberFromBody(body);
                Member created = memberService.addMember(member);
                sendResponse(exchange, 201, Map.of("success", true, "message", "Member registered successfully", "data", created));
            } else if ("PUT".equalsIgnoreCase(method) && path.matches("^/api/members/\\d+$")) {
                int id = Integer.parseInt(path.substring(path.lastIndexOf('/') + 1));
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                Member member = parseMemberFromBody(body);
                Member updated = memberService.updateMember(id, member);
                sendResponse(exchange, 200, Map.of("success", true, "message", "Member details updated successfully", "data", updated));
            } else if ("DELETE".equalsIgnoreCase(method) && path.matches("^/api/members/\\d+$")) {
                int id = Integer.parseInt(path.substring(path.lastIndexOf('/') + 1));
                memberService.deleteMember(id);
                sendResponse(exchange, 200, Map.of("success", true, "message", "Member deleted successfully"));
            } else {
                sendResponse(exchange, 405, Map.of("error", "Method not allowed"));
            }
        } catch (IllegalArgumentException e) {
            sendResponse(exchange, 400, Map.of("success", false, "error", e.getMessage()));
        } catch (Exception e) {
            sendResponse(exchange, 500, Map.of("success", false, "error", e.getMessage()));
        }
    }

    private Member parseMemberFromBody(String json) {
        Map<String, String> map = JsonUtil.parseJsonBody(json);
        Member m = new Member();
        m.setFullName(map.get("fullName"));
        m.setEmail(map.get("email"));
        m.setPhone(map.get("phone"));
        m.setDepartment(map.get("department"));
        m.setCourse(map.get("course"));
        m.setYear(map.get("year"));
        m.setAddress(map.get("address"));
        m.setStatus(map.getOrDefault("status", "ACTIVE"));
        return m;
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
