import { Book, Member, Transaction } from '../types';

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'b1',
    isbn: '978-0131103627',
    title: 'The C Programming Language',
    author: 'Brian W. Kernighan, Dennis M. Ritchie',
    category: 'Computer Science',
    publisher: 'Prentice Hall',
    publicationYear: 1988,
    language: 'English',
    shelfNumber: 'CS-101',
    totalQuantity: 5,
    availableQuantity: 3,
    coverColor: 'bg-blue-600'
  },
  {
    id: 'b2',
    isbn: '978-0132350884',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    category: 'Computer Science',
    publisher: 'Prentice Hall',
    publicationYear: 2008,
    language: 'English',
    shelfNumber: 'CS-102',
    totalQuantity: 8,
    availableQuantity: 4,
    coverColor: 'bg-indigo-600'
  },
  {
    id: 'b3',
    isbn: '978-0201633610',
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    category: 'Software Engineering',
    publisher: 'Addison-Wesley',
    publicationYear: 1994,
    language: 'English',
    shelfNumber: 'SE-204',
    totalQuantity: 6,
    availableQuantity: 5,
    coverColor: 'bg-emerald-600'
  },
  {
    id: 'b4',
    isbn: '978-0134685991',
    title: 'Effective Java (3rd Edition)',
    author: 'Joshua Bloch',
    category: 'Programming',
    publisher: 'Addison-Wesley',
    publicationYear: 2017,
    language: 'English',
    shelfNumber: 'CS-105',
    totalQuantity: 4,
    availableQuantity: 2,
    coverColor: 'bg-amber-600'
  },
  {
    id: 'b5',
    isbn: '978-0262033848',
    title: 'Introduction to Algorithms (4th Edition)',
    author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest',
    category: 'Mathematics & Algorithms',
    publisher: 'MIT Press',
    publicationYear: 2022,
    language: 'English',
    shelfNumber: 'ALG-301',
    totalQuantity: 10,
    availableQuantity: 7,
    coverColor: 'bg-rose-600'
  },
  {
    id: 'b6',
    isbn: '978-0593078754',
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    category: 'History',
    publisher: 'Harper',
    publicationYear: 2014,
    language: 'English',
    shelfNumber: 'HIS-402',
    totalQuantity: 7,
    availableQuantity: 6,
    coverColor: 'bg-teal-600'
  },
  {
    id: 'b7',
    isbn: '978-0735211292',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self-Help',
    publisher: 'Avery',
    publicationYear: 2018,
    language: 'English',
    shelfNumber: 'SH-109',
    totalQuantity: 12,
    availableQuantity: 9,
    coverColor: 'bg-purple-600'
  }
];

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'm1',
    memberId: 'LIB-2024-001',
    name: 'Alice Johnson',
    email: 'alice.johnson@university.edu',
    phone: '+1 (555) 234-5678',
    role: 'Student',
    department: 'Computer Science',
    status: 'Active',
    maxBooksAllowed: 3,
    joinedDate: '2024-01-15'
  },
  {
    id: 'm2',
    memberId: 'LIB-2024-002',
    name: 'Dr. Robert Smith',
    email: 'robert.smith@university.edu',
    phone: '+1 (555) 345-6789',
    role: 'Faculty',
    department: 'Software Engineering',
    status: 'Active',
    maxBooksAllowed: 5,
    joinedDate: '2023-09-01'
  },
  {
    id: 'm3',
    memberId: 'LIB-2024-003',
    name: 'Clara Davis',
    email: 'clara.davis@university.edu',
    phone: '+1 (555) 456-7890',
    role: 'Student',
    department: 'Data Science',
    status: 'Active',
    maxBooksAllowed: 3,
    joinedDate: '2024-02-10'
  },
  {
    id: 'm4',
    memberId: 'LIB-2024-004',
    name: 'Michael Brown',
    email: 'michael.brown@university.edu',
    phone: '+1 (555) 567-8901',
    role: 'Staff',
    department: 'Library Services',
    status: 'Active',
    maxBooksAllowed: 5,
    joinedDate: '2022-05-18'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    transactionId: 'TXN-9021',
    bookId: 'b1',
    bookTitle: 'The C Programming Language',
    bookIsbn: '978-0131103627',
    memberId: 'm1',
    memberName: 'Alice Johnson',
    memberEmail: 'alice.johnson@university.edu',
    issueDate: '2026-07-28',
    dueDate: '2026-08-11',
    status: 'Overdue',
    fineAmount: 2.00,
    finePaid: false,
    notes: '2 days overdue'
  },
  {
    id: 't2',
    transactionId: 'TXN-9022',
    bookId: 'b2',
    bookTitle: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    bookIsbn: '978-0132350884',
    memberId: 'm2',
    memberName: 'Dr. Robert Smith',
    memberEmail: 'robert.smith@university.edu',
    issueDate: '2026-08-01',
    dueDate: '2026-08-15',
    status: 'Issued',
    fineAmount: 0,
    finePaid: true,
    notes: 'Standard 14-day checkout'
  },
  {
    id: 't3',
    transactionId: 'TXN-9020',
    bookId: 'b4',
    bookTitle: 'Effective Java (3rd Edition)',
    bookIsbn: '978-0134685991',
    memberId: 'm3',
    memberName: 'Clara Davis',
    memberEmail: 'clara.davis@university.edu',
    issueDate: '2026-07-10',
    dueDate: '2026-07-24',
    returnDate: '2026-07-23',
    status: 'Returned',
    fineAmount: 0,
    finePaid: true,
    notes: 'Returned on time'
  }
];
