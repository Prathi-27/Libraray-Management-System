import { Book, Member, Transaction, UserSession } from '../types';
import { INITIAL_BOOKS, INITIAL_MEMBERS, INITIAL_TRANSACTIONS } from '../data/initialData';

const KEYS = {
  BOOKS: 'bibliotech_books_v2',
  MEMBERS: 'bibliotech_members_v2',
  TRANSACTIONS: 'bibliotech_transactions_v2',
  SESSION: 'bibliotech_session_v2',
  CUSTOM_USERS: 'bibliotech_custom_users_v2'
};

export const DEFAULT_ADMIN_USER: UserSession = {
  id: 'usr_admin',
  username: 'admin',
  name: 'Administrator',
  email: 'admin@library.portal',
  role: 'Admin',
  loginTime: new Date().toISOString(),
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
};

// Books Storage
export function getBooks(): Book[] {
  try {
    const data = localStorage.getItem(KEYS.BOOKS);
    if (!data) {
      saveBooks(INITIAL_BOOKS);
      return INITIAL_BOOKS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading books from localStorage:', err);
    return INITIAL_BOOKS;
  }
}

export function saveBooks(books: Book[]): void {
  try {
    localStorage.setItem(KEYS.BOOKS, JSON.stringify(books));
  } catch (err) {
    console.error('Error saving books:', err);
  }
}

// Members Storage
export function getMembers(): Member[] {
  try {
    const data = localStorage.getItem(KEYS.MEMBERS);
    if (!data) {
      saveMembers(INITIAL_MEMBERS);
      return INITIAL_MEMBERS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading members from localStorage:', err);
    return INITIAL_MEMBERS;
  }
}

export function saveMembers(members: Member[]): void {
  try {
    localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
  } catch (err) {
    console.error('Error saving members:', err);
  }
}

// Transactions Storage
export function getTransactions(): Transaction[] {
  try {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    if (!data) {
      saveTransactions(INITIAL_TRANSACTIONS);
      return INITIAL_TRANSACTIONS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading transactions from localStorage:', err);
    return INITIAL_TRANSACTIONS;
  }
}

export function saveTransactions(txns: Transaction[]): void {
  try {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txns));
  } catch (err) {
    console.error('Error saving transactions:', err);
  }
}

// User Session Storage
export function getUserSession(): UserSession | null {
  try {
    const data = localStorage.getItem(KEYS.SESSION);
    if (!data) return null;
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading user session:', err);
    return null;
  }
}

export function setUserSession(user: UserSession): void {
  try {
    localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
  } catch (err) {
    console.error('Error setting user session:', err);
  }
}

export function logoutUser(): void {
  try {
    localStorage.removeItem(KEYS.SESSION);
  } catch (err) {
    console.error('Error logging out:', err);
  }
}

// Custom Users Storage for registration
export interface RegisteredUser {
  username: string;
  name: string;
  email: string;
  role: 'Admin' | 'Librarian' | 'Assistant';
  passwordHash?: string;
}

export function getRegisteredUsers(): RegisteredUser[] {
  try {
    const data = localStorage.getItem(KEYS.CUSTOM_USERS);
    if (!data) {
      const defaults: RegisteredUser[] = [
        { username: 'admin', name: 'System Administrator', email: 'admin@library.portal', role: 'Admin' },
        { username: 'librarian', name: 'Head Librarian', email: 'librarian@university.edu', role: 'Librarian' },
        { username: 'assistant', name: 'Library Assistant', email: 'assistant@university.edu', role: 'Assistant' }
      ];
      localStorage.setItem(KEYS.CUSTOM_USERS, JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

export function registerNewUser(user: RegisteredUser): void {
  const users = getRegisteredUsers();
  users.push(user);
  localStorage.setItem(KEYS.CUSTOM_USERS, JSON.stringify(users));
}

// Reset Storage Helper
export function resetAllData(): void {
  localStorage.setItem(KEYS.BOOKS, JSON.stringify(INITIAL_BOOKS));
  localStorage.setItem(KEYS.MEMBERS, JSON.stringify(INITIAL_MEMBERS));
  localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
}
