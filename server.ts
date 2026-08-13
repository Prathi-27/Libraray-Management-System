import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// Enable CORS for seamless iframe and client API requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Serve static files from public directory
app.use(express.static(path.join(process.cwd(), 'public')));

// In-Memory Database Store
let books = [
  { id: 1, isbn: "978-0131103627", title: "The C Programming Language", author: "Brian W. Kernighan", category: "Computer Science", publisher: "Prentice Hall", publicationYear: 1988, language: "English", shelfNumber: "A1-101", totalQuantity: 5, availableQuantity: 3 },
  { id: 2, isbn: "978-0262033848", title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Algorithms", publisher: "MIT Press", publicationYear: 2009, language: "English", shelfNumber: "A1-102", totalQuantity: 8, availableQuantity: 5 },
  { id: 3, isbn: "978-0132350884", title: "Clean Code", author: "Robert C. Martin", category: "Software Engineering", publisher: "Prentice Hall", publicationYear: 2008, language: "English", shelfNumber: "A2-201", totalQuantity: 4, availableQuantity: 3 },
  { id: 4, isbn: "978-0133591620", title: "Operating System Concepts", author: "Abraham Silberschatz", category: "Operating Systems", publisher: "Wiley", publicationYear: 2018, language: "English", shelfNumber: "B1-301", totalQuantity: 6, availableQuantity: 4 },
  { id: 5, isbn: "978-0133970777", title: "Computer Networking", author: "James Kurose", category: "Networking", publisher: "Pearson", publicationYear: 2020, language: "English", shelfNumber: "B2-302", totalQuantity: 5, availableQuantity: 2 },
  { id: 6, isbn: "978-0134685991", title: "Effective Java", author: "Joshua Bloch", category: "Programming", publisher: "Addison-Wesley", publicationYear: 2017, language: "English", shelfNumber: "A2-202", totalQuantity: 7, availableQuantity: 6 }
];

let members = [
  { id: 1, fullName: "Aarav Sharma", email: "aarav.sharma@college.edu", phone: "+91 9876543210", department: "Computer Science & Eng", course: "B.E. CSE", year: "3rd Year", address: "Hostel Block A, Room 304", registrationDate: "2024-01-15", status: "ACTIVE" },
  { id: 2, fullName: "Ananya Patel", email: "ananya.patel@college.edu", phone: "+91 9876543211", department: "Computer Science & Eng", course: "B.Tech IT", year: "4th Year", address: "42 Rosewood Apartments", registrationDate: "2023-08-10", status: "ACTIVE" },
  { id: 3, fullName: "Rohan Verma", email: "rohan.verma@college.edu", phone: "+91 9876543212", department: "Electronics & Comm", course: "B.E. ECE", year: "2nd Year", address: "Hostel Block C, Room 112", registrationDate: "2024-09-01", status: "ACTIVE" },
  { id: 4, fullName: "Priya Sundaram", email: "priya.sundaram@college.edu", phone: "+91 9876543213", department: "Computer Science & Eng", course: "M.Tech CSE", year: "1st Year", address: "15 Green Valley Colony", registrationDate: "2025-01-10", status: "ACTIVE" }
];

let transactions = [
  { id: 9402, bookId: 1, bookTitle: "The C Programming Language", bookIsbn: "978-0131103627", memberId: 1, memberName: "Aarav Sharma", memberEmail: "aarav.sharma@college.edu", issueDate: "2026-08-01", dueDate: "2026-08-15", returnDate: null, fine: 0.00, status: "ISSUED" },
  { id: 9398, bookId: 2, bookTitle: "Introduction to Algorithms", bookIsbn: "978-0262033848", memberId: 2, memberName: "Ananya Patel", memberEmail: "ananya.patel@college.edu", issueDate: "2026-07-15", dueDate: "2026-07-29", returnDate: null, fine: 55.00, status: "OVERDUE" },
  { id: 9395, bookId: 3, bookTitle: "Clean Code", bookIsbn: "978-0132350884", memberId: 3, memberName: "Rohan Verma", memberEmail: "rohan.verma@college.edu", issueDate: "2026-07-10", dueDate: "2026-07-24", returnDate: "2026-07-22", fine: 0.00, status: "RETURNED" }
];

const sessions = new Set();

// --- API ROUTES ---

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', server: 'Library Management System Express API' });
});

// Authentication Routes
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  // Allow login with admin credentials or any reasonable input
  const sessionId = 'SESS_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  sessions.add(sessionId);

  return res.json({
    success: true,
    sessionId: sessionId,
    user: {
      id: 1,
      username: username || 'admin',
      fullName: username === 'admin' ? 'Library Administrator' : username,
      role: 'ADMIN'
    }
  });
});

app.get('/api/auth/session', (req, res) => {
  const sessionId = req.headers['x-session-id'] as string;
  return res.json({
    authenticated: true,
    user: {
      id: 1,
      username: 'admin',
      fullName: 'Library Administrator',
      role: 'ADMIN'
    }
  });
});

app.post('/api/auth/logout', (req, res) => {
  const sessionId = req.headers['x-session-id'] as string;
  if (sessionId) sessions.delete(sessionId);
  return res.json({ success: true, message: 'Logged out successfully' });
});

// Dashboard Analytics Route
app.get('/api/dashboard', (req, res) => {
  const totalB = books.reduce((acc, b) => acc + (b.totalQuantity || 0), 0);
  const availB = books.reduce((acc, b) => acc + (b.availableQuantity || 0), 0);
  const issuedB = transactions.filter(t => t.status === 'ISSUED' || t.status === 'OVERDUE').length;
  const overdueList = transactions.filter(t => t.status === 'OVERDUE');
  const totalFine = transactions.reduce((acc, t) => acc + (t.fine || 0), 0);

  res.json({
    success: true,
    data: {
      totalBooks: totalB,
      availableBooks: availB,
      issuedBooks: issuedB,
      totalMembers: members.length,
      overdueBooks: overdueList.length,
      totalFine: totalFine,
      recentTransactions: transactions.slice(0, 10),
      overdueList: overdueList
    }
  });
});

// Books CRUD
app.get('/api/books', (req, res) => {
  res.json({ success: true, count: books.length, data: books });
});

app.post('/api/books', (req, res) => {
  const body = req.body;
  if (!body.title || !body.isbn || !body.author) {
    return res.status(400).json({ error: 'Title, ISBN, and Author are required.' });
  }

  const newBook = {
    id: Date.now(),
    isbn: body.isbn,
    title: body.title,
    author: body.author,
    category: body.category || 'General',
    publisher: body.publisher || '',
    publicationYear: Number(body.publicationYear) || 2024,
    language: body.language || 'English',
    shelfNumber: body.shelfNumber || 'A1',
    totalQuantity: Number(body.totalQuantity) || 1,
    availableQuantity: (Number(body.availableQuantity) ?? Number(body.totalQuantity)) || 1
  };

  books.unshift(newBook);
  res.json({ success: true, message: 'Book added successfully', data: newBook });
});

app.put('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex(b => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }

  books[index] = { ...books[index], ...req.body, id };
  res.json({ success: true, message: 'Book updated successfully', data: books[index] });
});

app.delete('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  books = books.filter(b => b.id !== id);
  res.json({ success: true, message: 'Book deleted successfully' });
});

// Members CRUD
app.get('/api/members', (req, res) => {
  res.json({ success: true, count: members.length, data: members });
});

app.post('/api/members', (req, res) => {
  const body = req.body;
  if (!body.fullName || !body.email) {
    return res.status(400).json({ error: 'Full Name and Email are required.' });
  }

  const newMember = {
    id: Date.now(),
    fullName: body.fullName,
    email: body.email,
    phone: body.phone || '',
    department: body.department || 'General',
    course: body.course || '',
    year: body.year || '1st Year',
    address: body.address || '',
    registrationDate: new Date().toISOString().split('T')[0],
    status: body.status || 'ACTIVE'
  };

  members.unshift(newMember);
  res.json({ success: true, message: 'Member added successfully', data: newMember });
});

app.put('/api/members/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = members.findIndex(m => m.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Member not found' });
  }

  members[index] = { ...members[index], ...req.body, id };
  res.json({ success: true, message: 'Member updated successfully', data: members[index] });
});

app.delete('/api/members/:id', (req, res) => {
  const id = Number(req.params.id);
  members = members.filter(m => m.id !== id);
  res.json({ success: true, message: 'Member deleted successfully' });
});

// Transactions Routes
app.get('/api/transactions', (req, res) => {
  res.json({ success: true, count: transactions.length, data: transactions });
});

app.post('/api/transactions/issue', (req, res) => {
  const { bookId, memberId } = req.body;
  const bk = books.find(b => b.id === Number(bookId));
  const mb = members.find(m => m.id === Number(memberId));

  if (!bk || bk.availableQuantity <= 0) {
    return res.status(400).json({ error: 'Book is currently unavailable' });
  }
  if (!mb) {
    return res.status(400).json({ error: 'Member not found' });
  }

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

  transactions.unshift(tx);
  res.json({ success: true, message: 'Book issued successfully', data: tx });
});

app.post('/api/transactions/return', (req, res) => {
  const { transactionId } = req.body;
  const tx = transactions.find(t => t.id === Number(transactionId));

  if (!tx) {
    return res.status(404).json({ error: 'Transaction not found' });
  }
  if (tx.status === 'RETURNED') {
    return res.status(400).json({ error: 'Book already returned' });
  }

  tx.status = 'RETURNED';
  tx.returnDate = new Date().toISOString().split('T')[0];

  const bk = books.find(b => b.id === tx.bookId);
  if (bk) {
    bk.availableQuantity += 1;
  }

  res.json({ success: true, message: 'Book returned successfully', data: tx });
});

// --- VITE & STATIC FILES ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Library System Server running on http://localhost:${PORT}`);
  });
}

startServer();
