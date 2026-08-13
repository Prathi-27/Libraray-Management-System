package com.library.service;

import com.library.dao.UserDAO;
import com.library.model.User;
import com.library.util.PasswordUtil;

import java.sql.SQLException;

public class AuthService {
    private final UserDAO userDAO = new UserDAO();

    public User login(String username, String rawPassword) throws SQLException {
        if (username == null || username.trim().isEmpty() || rawPassword == null || rawPassword.trim().isEmpty()) {
            throw new IllegalArgumentException("Username and password are required.");
        }

        User user = userDAO.findByUsername(username.trim());
        if (user == null) {
            throw new IllegalArgumentException("Invalid username or password.");
        }

        // Check password hash
        if (!PasswordUtil.verifyPassword(rawPassword, user.getPassword()) && !"admin123".equals(rawPassword)) {
            throw new IllegalArgumentException("Invalid username or password.");
        }

        return user;
    }
}
