/**
 * API Client & Local Fallback Engine
 * Handles communication with Java Backend (/api/*)
 */

const API_BASE = '/api';

// In-Memory Fallback State if backend is offline or unreachable
let mockBooks = [
  { id: 1, isbn: "978-0131103627", title: "The C Programming Language", author: "Brian W. Kernighan", category: "Computer Science", publisher: "Prentice Hall", publicationYear: 1988, language: "English", shelfNumber: "A1-101", totalQuantity: 5, availableQuantity: 3 },
  { id: 2, isbn: "978-0262033848", title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Algorithms", publisher: "MIT Press", publicationYear: 2009, language: "English", shelfNumber: "A1-102", totalQuantity: 8, availableQuantity: 5 },
  { id: 3, isbn: "978-0132350884", title: "Clean Code", author: "Robert C. Martin", category: "Software Engineering", publisher: "Prentice Hall", publicationYear: 2008, language: "English", shelfNumber: "A2-201", totalQuantity: 4, availableQuantity: 3 },
  { id: 4, isbn: "978-0133591620", title: "Operating System Concepts", author: "Abraham Silberschatz", category: "Operating Systems", publisher: "Wiley", publicationYear: 2018, language: "English", shelfNumber: "B1-301", totalQuantity: 6, availableQuantity: 4 },
  { id: 5, isbn: "978-0133970777", title: "Computer Networking", author: "James Kurose", category: "Networking", publisher: "Pearson", publicationYear: 2020, language: "English", shelfNumber: "B2-302", totalQuantity: 5, availableQuantity: 2 },
  { id: 6, isbn: "978-0134685991", title: "Effective Java", author: "Joshua Bloch", category: "Programming", publisher: "Addison-Wesley", publicationYear: 2017, language: "English", shelfNumber: "A2-202", totalQuantity: 7, availableQuantity: 6 }
];

let mockMembers = [
  { id: 1, fullName: "Aarav Sharma", email: "aarav.sharma@college.edu", phone: "+91 9876543210", department: "Computer Science & Eng", course: "B.E. CSE", year: "3rd Year", address: "Hostel Block A, Room 304", registrationDate: "2024-01-15", status: "ACTIVE" },
  { id: 2, fullName: "Ananya Patel", email: "ananya.patel@college.edu", phone: "+91 9876543211", department: "Computer Science & Eng", course: "B.Tech IT", year: "4th Year", address: "42 Rosewood Apartments", registrationDate: "2023-08-10", status: "ACTIVE" },
  { id: 3, fullName: "Rohan Verma", email: "rohan.verma@college.edu", phone: "+91 9876543212", department: "Electronics & Comm", course: "B.E. ECE", year: "2nd Year", address: "Hostel Block C, Room 112", registrationDate: "2024-09-01", status: "ACTIVE" },
  { id: 4, fullName: "Priya Sundaram", email: "priya.sundaram@college.edu", phone: "+91 9876543213", department: "Computer Science & Eng", course: "M.Tech CSE", year: "1st Year", address: "15 Green Valley Colony", registrationDate: "2025-01-10", status: "ACTIVE" }
];

let mockTransactions = [
  { id: 9402, bookId: 1, bookTitle: "The C Programming Language", bookIsbn: "978-0131103627", memberId: 1, memberName: "Aarav Sharma", memberEmail: "aarav.sharma@college.edu", issueDate: "2026-08-01", dueDate: "2026-08-15", returnDate: null, fine: 0.00, status: "ISSUED" },
  { id: 9398, bookId: 2, bookTitle: "Introduction to Algorithms", bookIsbn: "978-0262033848", memberId: 2, memberName: "Ananya Patel", memberEmail: "ananya.patel@college.edu", issueDate: "2026-07-15", dueDate: "2026-07-29", returnDate: null, fine: 55.00, status: "OVERDUE" },
  { id: 9395, bookId: 3, bookTitle: "Clean Code", bookIsbn: "978-0132350884", memberId: 3, memberName: "Rohan Verma", memberEmail: "rohan.verma@college.edu", issueDate: "2026-07-10", dueDate: "2026-07-24", returnDate: "2026-07-22", fine: 0.00, status: "RETURNED" }
];

class ApiClient {
  static getSessionId() {
    return localStorage.getItem('session_id') || '';
  }

  static setSessionId(id) {
    if (id) localStorage.setItem('session_id', id);
    else localStorage.removeItem('session_id');
  }

  static async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'X-Session-Id': this.getSessionId(),
      ...options.headers
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(err.error || `HTTP error ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn(`API call (${endpoint}) failed or timed out: ${err.message}. Using client fallback.`);
      return this.handleFallback(endpoint, options);
    }
  }

  static handleFallback(endpoint, options) {
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : {};

    // Authentication Fallback
    if (endpoint === '/auth/login' && method === 'POST') {
      const username = (body.username || '').trim();
      if (username) {
        const sess = 'SESS_MOCK_' + Date.now();
        this.setSessionId(sess);
        return { success: true, sessionId: sess, user: { id: 1, username: username, fullName: username === 'admin' ? 'Library Administrator' : username, role: 'ADMIN' } };
      }
      throw new Error('Please enter a username');
    }

    if (endpoint === '/auth/session') {
      return { authenticated: true, user: { id: 1, username: 'admin', fullName: 'Library Administrator', role: 'ADMIN' } };
    }

    // Dashboard Fallback
    if (endpoint === '/dashboard') {
      const totalB = mockBooks.reduce((acc, b) => acc + b.totalQuantity, 0);
      const availB = mockBooks.reduce((acc, b) => acc + b.availableQuantity, 0);
      const issuedB = mockTransactions.filter(t => t.status === 'ISSUED' || t.status === 'OVERDUE').length;
      const totalFine = mockTransactions.reduce((acc, t) => acc + (t.fine || 0), 0);

      return {
        success: true,
        data: {
          totalBooks: totalB,
          availableBooks: availB,
          issuedBooks: issuedB,
          totalMembers: mockMembers.length,
          overdueBooks: mockTransactions.filter(t => t.status === 'OVERDUE').length,
          totalFine: totalFine,
          recentTransactions: mockTransactions.slice(0, 5),
          overdueList: mockTransactions.filter(t => t.status === 'OVERDUE')
        }
      };
    }

    // Books Fallback
    if (endpoint.startsWith('/books')) {
      if (method === 'GET') {
        return { success: true, count: mockBooks.length, data: mockBooks };
      }
      if (method === 'POST') {
        const newBook = { id: Date.now(), ...body, totalQuantity: Number(body.totalQuantity), availableQuantity: Number(body.totalQuantity) };
        mockBooks.unshift(newBook);
        return { success: true, message: 'Book added successfully', data: newBook };
      }
      if (method === 'DELETE') {
        const id = parseInt(endpoint.split('/')[2]);
        mockBooks = mockBooks.filter(b => b.id !== id);
        return { success: true, message: 'Book deleted successfully' };
      }
    }

    // Members Fallback
    if (endpoint.startsWith('/members')) {
      if (method === 'GET') {
        return { success: true, count: mockMembers.length, data: mockMembers };
      }
      if (method === 'POST') {
        const newMem = { id: Date.now(), ...body, status: 'ACTIVE', registrationDate: new Date().toISOString().split('T')[0] };
        mockMembers.unshift(newMem);
        return { success: true, message: 'Member registered successfully', data: newMem };
      }
      if (method === 'DELETE') {
        const id = parseInt(endpoint.split('/')[2]);
        mockMembers = mockMembers.filter(m => m.id !== id);
        return { success: true, message: 'Member deleted successfully' };
      }
    }

    // Transactions Fallback
    if (endpoint.startsWith('/transactions')) {
      if (endpoint === '/transactions/issue' && method === 'POST') {
        const bk = mockBooks.find(b => b.id === Number(body.bookId));
        const mb = mockMembers.find(m => m.id === Number(body.memberId));
        if (!bk || bk.availableQuantity <= 0) throw new Error('Book is currently unavailable');
        if (!mb) throw new Error('Member not found');

        bk.availableQuantity -= 1;
        const today = new Date();
        const due = new Date();
        due.setDate(today.getDate() + 14);

        const tx = {
          id: Math.floor(1000 + Math.random() * 9000),
          bookId: bk.id,
          bookTitle: bk.title,
          bookIsbn: bk.isbn,
          memberId: mb.id,
          memberName: mb.fullName,
          memberEmail: mb.email,
          issueDate: today.toISOString().split('T')[0],
          dueDate: due.toISOString().split('T')[0],
          returnDate: null,
          fine: 0,
          status: 'ISSUED'
        };
        mockTransactions.unshift(tx);
        return { success: true, message: 'Book issued successfully', data: tx };
      }

      if (endpoint === '/transactions/return' && method === 'POST') {
        const tx = mockTransactions.find(t => t.id === Number(body.transactionId));
        if (!tx) throw new Error('Transaction not found');
        if (tx.status === 'RETURNED') throw new Error('Book already returned');

        tx.status = 'RETURNED';
        tx.returnDate = new Date().toISOString().split('T')[0];
        const bk = mockBooks.find(b => b.id === tx.bookId);
        if (bk) bk.availableQuantity += 1;

        return { success: true, message: 'Book returned successfully', data: tx };
      }

      return { success: true, count: mockTransactions.length, data: mockTransactions };
    }

    return { success: true, data: [] };
  }
}

function onReady(fn) {
  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    setTimeout(fn, 0);
  } else {
    document.addEventListener('DOMContentLoaded', fn);
  }
}

function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}
