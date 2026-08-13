-- ============================================================
-- Library Management System Database Schema & Initial Data
-- Database: MySQL 8.0+
-- Project: B.E. Computer Science & Engineering College Project
-- ============================================================

CREATE DATABASE IF NOT EXISTS library_management;
USE library_management;

-- Drop existing tables in reverse dependency order
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS users;

-- 1. USERS TABLE (Authentication & Roles)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- Stored as SHA-256 Hash
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. BOOKS TABLE (Inventory Management)
CREATE TABLE books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    publisher VARCHAR(150),
    publication_year INT,
    language VARCHAR(50) DEFAULT 'English',
    shelf_number VARCHAR(50),
    total_quantity INT NOT NULL DEFAULT 1 CHECK (total_quantity >= 0),
    available_quantity INT NOT NULL DEFAULT 1 CHECK (available_quantity >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_quantity CHECK (available_quantity <= total_quantity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. MEMBERS TABLE (Student & Faculty Directory)
CREATE TABLE members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    department VARCHAR(100) NOT NULL,
    course VARCHAR(100) NOT NULL,
    year VARCHAR(20) NOT NULL,
    address TEXT,
    registration_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. TRANSACTIONS TABLE (Borrowing, Returns, & Fines)
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE NULL,
    fine DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'ISSUED', -- ISSUED, RETURNED, OVERDUE
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE RESTRICT,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- INDEXES FOR OPTIMIZED QUERY PERFORMANCE
-- ============================================================
CREATE INDEX idx_books_isbn ON books(isbn);
CREATE INDEX idx_books_title_author ON books(title, author);
CREATE INDEX idx_books_category ON books(category);
CREATE INDEX idx_members_email ON members(email);
CREATE INDEX idx_members_status ON members(status);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_member_book ON transactions(member_id, book_id);
CREATE INDEX idx_transactions_due_date ON transactions(due_date);

-- ============================================================
-- INITIAL SEED DATA
-- ============================================================

-- Default Admin User: admin / admin123
-- Password SHA-256 hash for 'admin123': 8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918
INSERT INTO users (username, password, full_name, role) VALUES 
('admin', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 'Library Administrator', 'ADMIN'),
('librarian', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 'Head Librarian', 'LIBRARIAN');

-- 10 Realistic Computer Science & Engineering Books
INSERT INTO books (isbn, title, author, category, publisher, publication_year, language, shelf_number, total_quantity, available_quantity) VALUES 
('978-0131103627', 'The C Programming Language', 'Brian W. Kernighan, Dennis M. Ritchie', 'Computer Science', 'Prentice Hall', 1988, 'English', 'A1-101', 5, 3),
('978-0262033848', 'Introduction to Algorithms', 'Thomas H. Cormen, Charles E. Leiserson', 'Algorithms', 'MIT Press', 2009, 'English', 'A1-102', 8, 5),
('978-0132350884', 'Clean Code: A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', 'Software Engineering', 'Prentice Hall', 2008, 'English', 'A2-201', 4, 3),
('978-0133591620', 'Operating System Concepts', 'Abraham Silberschatz, Peter B. Galvin', 'Operating Systems', 'Wiley', 2018, 'English', 'B1-301', 6, 4),
('978-0133970777', 'Computer Networking: A Top-Down Approach', 'James Kurose, Keith Ross', 'Networking', 'Pearson', 2020, 'English', 'B2-302', 5, 2),
('978-0134685991', 'Effective Java', 'Joshua Bloch', 'Programming', 'Addison-Wesley', 2017, 'English', 'A2-202', 7, 6),
('978-0073523323', 'Database System Concepts', 'Silberschatz, Korth, Sudarshan', 'Databases', 'McGraw-Hill', 2019, 'English', 'C1-401', 6, 4),
('978-0201633610', 'Design Patterns: Elements of Reusable Object-Oriented Software', 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides', 'Software Design', 'Addison-Wesley', 1994, 'English', 'A2-203', 4, 2),
('978-0134610993', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell, Peter Norvig', 'Artificial Intelligence', 'Pearson', 2020, 'English', 'D1-501', 5, 3),
('978-0596007126', 'Head First Design Patterns', 'Eric Freeman, Elisabeth Robson', 'Software Engineering', 'O\'Reilly Media', 2004, 'English', 'A2-204', 3, 2);

-- 5 Realistic College Members
INSERT INTO members (full_name, email, phone, department, course, year, address, registration_date, status) VALUES 
('Aarav Sharma', 'aarav.sharma@college.edu', '+91 9876543210', 'Computer Science & Eng', 'B.E. CSE', '3rd Year', 'Hostel Block A, Room 304, Campus', '2024-01-15', 'ACTIVE'),
('Ananya Patel', 'ananya.patel@college.edu', '+91 9876543211', 'Computer Science & Eng', 'B.Tech IT', '4th Year', '42 Rosewood Apartments, City Center', '2023-08-10', 'ACTIVE'),
('Rohan Verma', 'rohan.verma@college.edu', '+91 9876543212', 'Electronics & Comm', 'B.E. ECE', '2nd Year', 'Hostel Block C, Room 112, Campus', '2024-09-01', 'ACTIVE'),
('Priya Sundaram', 'priya.sundaram@college.edu', '+91 9876543213', 'Computer Science & Eng', 'M.Tech CSE', '1st Year', '15 Green Valley Colony, North Campus', '2025-01-10', 'ACTIVE'),
('Vikram Malhotra', 'vikram.malhotra@college.edu', '+91 9876543214', 'Information Tech', 'B.Tech IT', '3rd Year', 'Hostel Block B, Room 205, Campus', '2024-02-20', 'ACTIVE');

-- Sample Borrowing Transactions
-- Transaction 1: Active Issue (Normal)
INSERT INTO transactions (book_id, member_id, issue_date, due_date, return_date, fine, status) VALUES 
(1, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 9 DAY), NULL, 0.00, 'ISSUED');

-- Transaction 2: Returned Book
INSERT INTO transactions (book_id, member_id, issue_date, due_date, return_date, fine, status) VALUES 
(2, 2, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_SUB(CURDATE(), INTERVAL 4 DAY), 10.00, 'RETURNED');

-- Transaction 3: Overdue Book (Issued 20 days ago, due 6 days ago -> 6 overdue days * ₹5 = ₹30 fine)
INSERT INTO transactions (book_id, member_id, issue_date, due_date, return_date, fine, status) VALUES 
(3, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), NULL, 30.00, 'OVERDUE');

-- Transaction 4: Active Issue (Issued yesterday)
INSERT INTO transactions (book_id, member_id, issue_date, due_date, return_date, fine, status) VALUES 
(5, 4, DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 13 DAY), NULL, 0.00, 'ISSUED');

-- Transaction 5: Overdue Book (Issued 25 days ago, due 11 days ago -> 11 overdue days * ₹5 = ₹55 fine)
INSERT INTO transactions (book_id, member_id, issue_date, due_date, return_date, fine, status) VALUES 
(8, 5, DATE_SUB(CURDATE(), INTERVAL 25 DAY), DATE_SUB(CURDATE(), INTERVAL 11 DAY), NULL, 55.00, 'OVERDUE');
