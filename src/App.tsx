import React, { useState, useEffect } from 'react';
import { Book, Member, Transaction, UserSession, ToastMessage } from './types';
import {
  getBooks,
  saveBooks,
  getMembers,
  saveMembers,
  getTransactions,
  saveTransactions,
  getUserSession,
  logoutUser,
  resetAllData
} from './utils/storage';
import { LoginScreen } from './components/LoginScreen';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { BooksView } from './components/BooksView';
import { MembersView } from './components/MembersView';
import { IssueView } from './components/IssueView';
import { ReturnView } from './components/ReturnView';
import { TransactionsView } from './components/TransactionsView';
import { ProfileView } from './components/ProfileView';
import { Toast } from './components/Toast';

export default function App() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Application Data State
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Toast Notification State
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (title: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ id: `toast_${Date.now()}`, title, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Load Initial Data on Mount
  useEffect(() => {
    const currentSession = getUserSession();
    if (currentSession) {
      setUser(currentSession);
    }
    setBooks(getBooks());
    setMembers(getMembers());
    setTransactions(getTransactions());
  }, []);

  // Handlers for Logout
  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setActiveTab('dashboard');
    showToast('Signed out of account successfully', 'info');
  };

  // Handlers for Reset Demo Data
  const handleResetDemoData = () => {
    if (confirm('Reset all books, members, and transactions to initial sample data?')) {
      resetAllData();
      setBooks(getBooks());
      setMembers(getMembers());
      setTransactions(getTransactions());
      showToast('Sample dataset restored successfully!', 'success');
    }
  };

  // Book Handlers
  const handleAddBook = (bookData: Omit<Book, 'id'>) => {
    const newBook: Book = {
      ...bookData,
      id: `b_${Date.now()}`
    };
    const updated = [newBook, ...books];
    setBooks(updated);
    saveBooks(updated);
    showToast(`Book "${newBook.title}" added to inventory.`);
  };

  const handleUpdateBook = (updatedBook: Book) => {
    const updated = books.map(b => (b.id === updatedBook.id ? updatedBook : b));
    setBooks(updated);
    saveBooks(updated);
    showToast(`Updated record for "${updatedBook.title}".`);
  };

  const handleDeleteBook = (bookId: string) => {
    const updated = books.filter(b => b.id !== bookId);
    setBooks(updated);
    saveBooks(updated);
    showToast('Book record deleted.', 'info');
  };

  // Member Handlers
  const handleAddMember = (memberData: Omit<Member, 'id'>) => {
    const newMember: Member = {
      ...memberData,
      id: `m_${Date.now()}`
    };
    const updated = [newMember, ...members];
    setMembers(updated);
    saveMembers(updated);
    showToast(`Registered member "${newMember.name}".`);
  };

  const handleUpdateMember = (updatedMember: Member) => {
    const updated = members.map(m => (m.id === updatedMember.id ? updatedMember : m));
    setMembers(updated);
    saveMembers(updated);
    showToast(`Updated member profile for "${updatedMember.name}".`);
  };

  const handleDeleteMember = (memberId: string) => {
    const updated = members.filter(m => m.id !== memberId);
    setMembers(updated);
    saveMembers(updated);
    showToast('Member record removed.', 'info');
  };

  // Issue Book Handler
  const handleIssueBook = (bookId: string, memberId: string, dueDate: string, notes?: string): boolean => {
    const targetBook = books.find(b => b.id === bookId);
    const targetMember = members.find(m => m.id === memberId);

    if (!targetBook || !targetMember || targetBook.availableQuantity <= 0) {
      return false;
    }

    // Decrease book stock
    const updatedBooks = books.map(b =>
      b.id === bookId ? { ...b, availableQuantity: b.availableQuantity - 1 } : b
    );
    setBooks(updatedBooks);
    saveBooks(updatedBooks);

    // Create Transaction
    const newTxn: Transaction = {
      id: `t_${Date.now()}`,
      transactionId: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      bookIsbn: targetBook.isbn,
      memberId: targetMember.id,
      memberName: targetMember.name,
      memberEmail: targetMember.email,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: dueDate,
      status: 'Issued',
      fineAmount: 0,
      finePaid: true,
      notes: notes || 'Standard checkout'
    };

    const updatedTxns = [newTxn, ...transactions];
    setTransactions(updatedTxns);
    saveTransactions(updatedTxns);

    showToast(`Issued "${targetBook.title}" to ${targetMember.name}.`);
    return true;
  };

  // Return Book Handler
  const handleReturnBook = (transactionId: string): boolean => {
    const txn = transactions.find(t => t.id === transactionId);
    if (!txn) return false;

    // Increase book stock back
    const updatedBooks = books.map(b =>
      b.id === txn.bookId ? { ...b, availableQuantity: b.availableQuantity + 1 } : b
    );
    setBooks(updatedBooks);
    saveBooks(updatedBooks);

    // Calculate fine if overdue
    const due = new Date(txn.dueDate).getTime();
    const now = new Date().getTime();
    const overdueDays = Math.ceil((now - due) / (1000 * 3600 * 24));
    const fine = overdueDays > 0 ? overdueDays * 1.0 : 0;

    const updatedTxns = transactions.map(t =>
      t.id === transactionId
        ? {
            ...t,
            returnDate: new Date().toISOString().split('T')[0],
            status: 'Returned' as const,
            fineAmount: fine,
            finePaid: true
          }
        : t
    );
    setTransactions(updatedTxns);
    saveTransactions(updatedTxns);

    showToast(`Returned "${txn.bookTitle}".`);
    return true;
  };

  // If User Not Logged In, Render Sleek Login Screen
  if (!user) {
    return <LoginScreen onLoginSuccess={(u) => setUser(u)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          user={user}
          activeTab={activeTab}
          onLogout={handleLogout}
          onResetDemoData={handleResetDemoData}
        />

        <main className="p-6 overflow-y-auto flex-1">
          {activeTab === 'dashboard' && (
            <DashboardView
              books={books}
              members={members}
              transactions={transactions}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'books' && (
            <BooksView
              books={books}
              onAddBook={handleAddBook}
              onUpdateBook={handleUpdateBook}
              onDeleteBook={handleDeleteBook}
            />
          )}

          {activeTab === 'members' && (
            <MembersView
              members={members}
              onAddMember={handleAddMember}
              onUpdateMember={handleUpdateMember}
              onDeleteMember={handleDeleteMember}
            />
          )}

          {activeTab === 'issue' && (
            <IssueView
              books={books}
              members={members}
              onIssueBook={handleIssueBook}
            />
          )}

          {activeTab === 'return' && (
            <ReturnView
              transactions={transactions}
              onReturnBook={handleReturnBook}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView transactions={transactions} />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={user}
              onLogout={handleLogout}
              onSwitchUser={(newUser) => setUser(newUser)}
            />
          )}
        </main>
      </div>

      {/* Floating Toast Banners */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
