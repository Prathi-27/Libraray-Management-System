package com.library.service;

import com.library.dao.BookDAO;
import com.library.dao.MemberDAO;
import com.library.dao.TransactionDAO;
import com.library.model.Book;
import com.library.model.Member;
import com.library.model.Transaction;

import java.math.BigDecimal;
import java.sql.Date;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

public class TransactionService {
    private final TransactionDAO transactionDAO = new TransactionDAO();
    private final BookDAO bookDAO = new BookDAO();
    private final MemberDAO memberDAO = new MemberDAO();

    public List<Transaction> getAllTransactions(String search, String status, String dateFrom, String dateTo) throws SQLException {
        return transactionDAO.findAll(search, status, dateFrom, dateTo);
    }

    public Transaction issueBook(int memberId, int bookId) throws SQLException {
        // 1. Check member existence & status
        Member member = memberDAO.findById(memberId);
        if (member == null) {
            throw new IllegalArgumentException("Member ID " + memberId + " does not exist.");
        }
        if (!"ACTIVE".equalsIgnoreCase(member.getStatus())) {
            throw new IllegalArgumentException("Member is inactive and cannot borrow books.");
        }

        // 2. Check book existence & stock availability
        Book book = bookDAO.findById(bookId);
        if (book == null) {
            throw new IllegalArgumentException("Book ID " + bookId + " does not exist.");
        }
        if (book.getAvailableQuantity() <= 0) {
            throw new IllegalArgumentException("Book '" + book.getTitle() + "' is currently out of stock.");
        }

        // 3. Check if member already has an active copy of this exact book
        Transaction activeTx = transactionDAO.findActiveByMemberAndBook(memberId, bookId);
        if (activeTx != null) {
            throw new IllegalArgumentException("Member '" + member.getFullName() + "' already has an active issue for book '" + book.getTitle() + "'.");
        }

        // 4. Calculate auto issue_date (today) and due_date (today + 14 days)
        LocalDate today = LocalDate.now();
        LocalDate due = today.plusDays(14);

        boolean success = transactionDAO.issueBookTransaction(
            memberId,
            bookId,
            Date.valueOf(today),
            Date.valueOf(due)
        );

        if (!success) {
            throw new RuntimeException("Failed to process book issuance.");
        }

        return transactionDAO.findActiveByMemberAndBook(memberId, bookId);
    }

    public Transaction returnBook(int transactionId) throws SQLException {
        Transaction tx = transactionDAO.findById(transactionId);
        if (tx == null) {
            throw new IllegalArgumentException("Transaction ID " + transactionId + " not found.");
        }
        if ("RETURNED".equalsIgnoreCase(tx.getStatus())) {
            throw new IllegalArgumentException("This book has already been returned.");
        }

        LocalDate today = LocalDate.now();
        LocalDate due = tx.getDueDate().toLocalDate();
        
        BigDecimal fine = BigDecimal.ZERO;
        if (today.isAfter(due)) {
            long daysOverdue = ChronoUnit.DAYS.between(due, today);
            fine = BigDecimal.valueOf(daysOverdue * 5); // ₹5 per overdue day
        }

        boolean success = transactionDAO.returnBookTransaction(
            transactionId,
            Date.valueOf(today),
            fine
        );

        if (!success) {
            throw new RuntimeException("Failed to process book return.");
        }

        return transactionDAO.findById(transactionId);
    }

    public Map<String, Object> getDashboardStats() throws SQLException {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalBooks", bookDAO.countTotalBooks());
        stats.put("availableBooks", bookDAO.countAvailableBooks());
        stats.put("issuedBooks", transactionDAO.countIssuedBooks());
        stats.put("totalMembers", memberDAO.countTotalMembers());
        stats.put("overdueBooks", transactionDAO.countOverdueBooks());
        stats.put("totalFine", transactionDAO.getTotalFines());

        // Recent 5 transactions
        List<Transaction> all = transactionDAO.findAll(null, null, null, null);
        List<Transaction> recent = all.subList(0, Math.min(5, all.size()));
        stats.put("recentTransactions", recent);

        // Overdue transactions
        List<Transaction> overdueList = new ArrayList<>();
        for (Transaction t : all) {
            if ("OVERDUE".equalsIgnoreCase(t.getStatus())) {
                overdueList.add(t);
            }
        }
        stats.put("overdueList", overdueList);

        return stats;
    }
}
