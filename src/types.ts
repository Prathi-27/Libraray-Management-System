export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  publisher: string;
  publicationYear: number;
  language: string;
  shelfNumber: string;
  totalQuantity: number;
  availableQuantity: number;
  coverColor?: string;
}

export interface Member {
  id: string;
  memberId: string;
  name: string;
  email: string;
  phone: string;
  role: 'Student' | 'Faculty' | 'Staff';
  department: string;
  status: 'Active' | 'Suspended' | 'Expired';
  maxBooksAllowed: number;
  joinedDate: string;
}

export interface Transaction {
  id: string;
  transactionId: string;
  bookId: string;
  bookTitle: string;
  bookIsbn: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'Issued' | 'Returned' | 'Overdue';
  fineAmount: number;
  finePaid: boolean;
  notes?: string;
}

export interface UserSession {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'Admin' | 'Librarian' | 'Assistant';
  loginTime: string;
  avatarUrl?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'error' | 'info';
}
