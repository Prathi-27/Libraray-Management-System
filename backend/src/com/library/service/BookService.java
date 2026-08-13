package com.library.service;

import com.library.dao.BookDAO;
import com.library.model.Book;

import java.sql.SQLException;
import java.util.List;

public class BookService {
    private final BookDAO bookDAO = new BookDAO();

    public List<Book> getAllBooks(String search, String category) throws SQLException {
        return bookDAO.findAll(search, category);
    }

    public Book getBookById(int id) throws SQLException {
        Book book = bookDAO.findById(id);
        if (book == null) {
            throw new IllegalArgumentException("Book with ID " + id + " not found.");
        }
        return book;
    }

    public Book addBook(Book book) throws SQLException {
        validateBook(book, true);
        
        // Check ISBN uniqueness
        Book existing = bookDAO.findByIsbn(book.getIsbn());
        if (existing != null) {
            throw new IllegalArgumentException("Book with ISBN '" + book.getIsbn() + "' already exists.");
        }

        if (book.getAvailableQuantity() == 0 && book.getTotalQuantity() > 0) {
            book.setAvailableQuantity(book.getTotalQuantity());
        }

        boolean success = bookDAO.insert(book);
        if (!success) {
            throw new RuntimeException("Failed to insert book into database.");
        }
        return book;
    }

    public Book updateBook(int id, Book book) throws SQLException {
        book.setId(id);
        validateBook(book, false);

        Book existingWithIsbn = bookDAO.findByIsbn(book.getIsbn());
        if (existingWithIsbn != null && existingWithIsbn.getId() != id) {
            throw new IllegalArgumentException("Another book with ISBN '" + book.getIsbn() + "' already exists.");
        }

        boolean success = bookDAO.update(book);
        if (!success) {
            throw new RuntimeException("Failed to update book.");
        }
        return book;
    }

    public void deleteBook(int id) throws SQLException {
        Book existing = bookDAO.findById(id);
        if (existing == null) {
            throw new IllegalArgumentException("Book with ID " + id + " not found.");
        }
        boolean success = bookDAO.delete(id);
        if (!success) {
            throw new RuntimeException("Cannot delete book. It may be referenced in borrowing transactions.");
        }
    }

    private void validateBook(Book book, boolean isNew) {
        if (book.getIsbn() == null || book.getIsbn().trim().isEmpty()) {
            throw new IllegalArgumentException("ISBN is required.");
        }
        if (book.getTitle() == null || book.getTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("Book title is required.");
        }
        if (book.getAuthor() == null || book.getAuthor().trim().isEmpty()) {
            throw new IllegalArgumentException("Author name is required.");
        }
        if (book.getCategory() == null || book.getCategory().trim().isEmpty()) {
            throw new IllegalArgumentException("Category is required.");
        }
        if (book.getTotalQuantity() < 0) {
            throw new IllegalArgumentException("Total quantity cannot be negative.");
        }
        if (book.getAvailableQuantity() < 0) {
            throw new IllegalArgumentException("Available quantity cannot be negative.");
        }
        if (book.getAvailableQuantity() > book.getTotalQuantity()) {
            throw new IllegalArgumentException("Available quantity (" + book.getAvailableQuantity() + 
                ") cannot exceed total quantity (" + book.getTotalQuantity() + ").");
        }
    }
}
