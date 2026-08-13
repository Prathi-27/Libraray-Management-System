package com.library.dao;

import com.library.model.Transaction;
import com.library.util.DBConnection;

import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

public class TransactionDAO {

    public List<Transaction> findAll(String search, String status, String dateFrom, String dateTo) throws SQLException {
        List<Transaction> list = new ArrayList<>();
        StringBuilder sql = new StringBuilder(
            "SELECT t.*, b.title as book_title, b.isbn as book_isbn, m.full_name as member_name, m.email as member_email " +
            "FROM transactions t " +
            "JOIN books b ON t.book_id = b.id " +
            "JOIN members m ON t.member_id = m.id " +
            "WHERE 1=1"
        );
        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            sql.append(" AND (b.title LIKE ? OR b.isbn LIKE ? OR m.full_name LIKE ? OR m.email LIKE ? OR t.id = ?)");
            String term = "%" + search.trim() + "%";
            params.add(term);
            params.add(term);
            params.add(term);
            params.add(term);
            try {
                params.add(Integer.parseInt(search.trim()));
            } catch (NumberFormatException e) {
                params.add(-1);
            }
        }

        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            sql.append(" AND t.status = ?");
            params.add(status.trim().toUpperCase());
        }

        if (dateFrom != null && !dateFrom.trim().isEmpty()) {
            sql.append(" AND t.issue_date >= ?");
            params.add(Date.valueOf(dateFrom.trim()));
        }

        if (dateTo != null && !dateTo.trim().isEmpty()) {
            sql.append(" AND t.issue_date <= ?");
            params.add(Date.valueOf(dateTo.trim()));
        }

        sql.append(" ORDER BY t.id DESC");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql.toString())) {
            
            for (int i = 0; i < params.size(); i++) {
                stmt.setObject(i + 1, params.get(i));
            }

            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    list.add(mapResultSetToTransaction(rs));
                }
            }
        }
        return list;
    }

    public Transaction findById(int id) throws SQLException {
        String sql = "SELECT t.*, b.title as book_title, b.isbn as book_isbn, m.full_name as member_name, m.email as member_email " +
                     "FROM transactions t " +
                     "JOIN books b ON t.book_id = b.id " +
                     "JOIN members m ON t.member_id = m.id " +
                     "WHERE t.id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToTransaction(rs);
                }
            }
        }
        return null;
    }

    public Transaction findActiveByMemberAndBook(int memberId, int bookId) throws SQLException {
        String sql = "SELECT t.*, b.title as book_title, b.isbn as book_isbn, m.full_name as member_name, m.email as member_email " +
                     "FROM transactions t " +
                     "JOIN books b ON t.book_id = b.id " +
                     "JOIN members m ON t.member_id = m.id " +
                     "WHERE t.member_id = ? AND t.book_id = ? AND t.status IN ('ISSUED', 'OVERDUE') " +
                     "ORDER BY t.id DESC LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, memberId);
            stmt.setInt(2, bookId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToTransaction(rs);
                }
            }
        }
        return null;
    }

    public boolean issueBookTransaction(int memberId, int bookId, Date issueDate, Date dueDate) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            // 1. Decrease available quantity of book
            String updateBookSql = "UPDATE books SET available_quantity = available_quantity - 1 WHERE id = ? AND available_quantity > 0";
            try (PreparedStatement stmt = conn.prepareStatement(updateBookSql)) {
                stmt.setInt(1, bookId);
                int rows = stmt.executeUpdate();
                if (rows == 0) {
                    conn.rollback();
                    return false; // Book not available
                }
            }

            // 2. Insert transaction
            String insertTxSql = "INSERT INTO transactions (book_id, member_id, issue_date, due_date, fine, status) VALUES (?, ?, ?, ?, 0.00, 'ISSUED')";
            try (PreparedStatement stmt = conn.prepareStatement(insertTxSql)) {
                stmt.setInt(1, bookId);
                stmt.setInt(2, memberId);
                stmt.setDate(3, issueDate);
                stmt.setDate(4, dueDate);
                stmt.executeUpdate();
            }

            conn.commit();
            return true;
        } catch (SQLException e) {
            if (conn != null) conn.rollback();
            throw e;
        } finally {
            if (conn != null) conn.setAutoCommit(true);
        }
    }

    public boolean returnBookTransaction(int transactionId, Date returnDate, BigDecimal fine) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            // Get book_id for this transaction
            int bookId = -1;
            String getBookSql = "SELECT book_id, status FROM transactions WHERE id = ?";
            try (PreparedStatement stmt = conn.prepareStatement(getBookSql)) {
                stmt.setInt(1, transactionId);
                try (ResultSet rs = stmt.executeQuery()) {
                    if (rs.next()) {
                        if ("RETURNED".equalsIgnoreCase(rs.getString("status"))) {
                            conn.rollback();
                            return false; // Already returned
                        }
                        bookId = rs.getInt("book_id");
                    } else {
                        conn.rollback();
                        return false;
                    }
                }
            }

            // 1. Update transaction
            String updateTxSql = "UPDATE transactions SET return_date = ?, fine = ?, status = 'RETURNED' WHERE id = ?";
            try (PreparedStatement stmt = conn.prepareStatement(updateTxSql)) {
                stmt.setDate(1, returnDate);
                stmt.setBigDecimal(2, fine);
                stmt.setInt(3, transactionId);
                stmt.executeUpdate();
            }

            // 2. Increase available quantity
            String updateBookSql = "UPDATE books SET available_quantity = available_quantity + 1 WHERE id = ?";
            try (PreparedStatement stmt = conn.prepareStatement(updateBookSql)) {
                stmt.setInt(1, bookId);
                stmt.executeUpdate();
            }

            conn.commit();
            return true;
        } catch (SQLException e) {
            if (conn != null) conn.rollback();
            throw e;
        } finally {
            if (conn != null) conn.setAutoCommit(true);
        }
    }

    public int countIssuedBooks() throws SQLException {
        String sql = "SELECT COUNT(*) FROM transactions WHERE status IN ('ISSUED', 'OVERDUE')";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    public int countOverdueBooks() throws SQLException {
        String sql = "SELECT COUNT(*) FROM transactions WHERE (status = 'OVERDUE' OR (status = 'ISSUED' AND due_date < CURDATE()))";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    public BigDecimal getTotalFines() throws SQLException {
        String sql = "SELECT SUM(fine) FROM transactions";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            if (rs.next()) {
                BigDecimal sum = rs.getBigDecimal(1);
                return sum != null ? sum : BigDecimal.ZERO;
            }
        }
        return BigDecimal.ZERO;
    }

    private Transaction mapResultSetToTransaction(ResultSet rs) throws SQLException {
        Transaction tx = new Transaction(
            rs.getInt("id"),
            rs.getInt("book_id"),
            rs.getInt("member_id"),
            rs.getDate("issue_date"),
            rs.getDate("due_date"),
            rs.getDate("return_date"),
            rs.getBigDecimal("fine"),
            rs.getString("status"),
            rs.getTimestamp("created_at")
        );
        tx.setBookTitle(rs.getString("book_title"));
        tx.setBookIsbn(rs.getString("book_isbn"));
        tx.setMemberName(rs.getString("member_name"));
        tx.setMemberEmail(rs.getString("member_email"));

        // Auto calculate dynamic status & fine if currently issued but passed due date
        if ("ISSUED".equalsIgnoreCase(tx.getStatus()) && tx.getDueDate() != null) {
            LocalDate due = tx.getDueDate().toLocalDate();
            LocalDate now = LocalDate.now();
            if (now.isAfter(due)) {
                tx.setStatus("OVERDUE");
                long daysOverdue = ChronoUnit.DAYS.between(due, now);
                tx.setFine(BigDecimal.valueOf(daysOverdue * 5));
            }
        }
        return tx;
    }
}
