import React, { useState } from 'react';
import { Book, Member } from '../types';
import { ArrowUpRight, BookOpen, User, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

interface IssueViewProps {
  books: Book[];
  members: Member[];
  onIssueBook: (bookId: string, memberId: string, dueDate: string, notes?: string) => boolean;
}

export const IssueView: React.FC<IssueViewProps> = ({ books, members, onIssueBook }) => {
  const [selectedBookId, setSelectedBookId] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  
  // Default 14 days due date
  const defaultDueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [notes, setNotes] = useState('Standard 14-day checkout');

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const availableBooks = books.filter(b => b.availableQuantity > 0);
  const activeMembers = members.filter(m => m.status === 'Active');

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!selectedBookId || !selectedMemberId) {
      setMessage({ type: 'error', text: 'Please select both a member and an available book.' });
      return;
    }

    const success = onIssueBook(selectedBookId, selectedMemberId, dueDate, notes);
    if (success) {
      setMessage({ type: 'success', text: 'Book checkout issued successfully!' });
      setSelectedBookId('');
      setSelectedMemberId('');
      setNotes('Standard 14-day checkout');
    } else {
      setMessage({ type: 'error', text: 'Failed to issue book. Check stock quantity or member eligibility.' });
    }
  };

  const selectedBook = books.find(b => b.id === selectedBookId);
  const selectedMember = members.find(m => m.id === selectedMemberId);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-6">
          <div className="p-2.5 bg-blue-600/20 border border-blue-500/30 rounded-xl text-blue-400">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Issue Book to Member</h2>
            <p className="text-xs text-slate-400">Select an active member and an available book from the inventory</p>
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl border text-xs flex items-center gap-2.5 ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}>
            {message.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleIssue} className="space-y-5 text-xs">
          {/* Member Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Select Member *
            </label>
            <div className="relative">
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-xs outline-none"
              >
                <option value="">-- Choose Active Member --</option>
                {activeMembers.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role} • {m.memberId})
                  </option>
                ))}
              </select>
            </div>
            {selectedMember && (
              <p className="text-[11px] text-slate-400 mt-1.5 pl-1">
                Role: <span className="text-slate-200 font-semibold">{selectedMember.role}</span> | Dept: <span className="text-slate-200 font-semibold">{selectedMember.department}</span> | Email: <span className="text-slate-200">{selectedMember.email}</span>
              </p>
            )}
          </div>

          {/* Book Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Select Book Copy *
            </label>
            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              required
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-xs outline-none"
            >
              <option value="">-- Choose Available Book --</option>
              {availableBooks.map(b => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author} ({b.availableQuantity} in stock • Shelf {b.shelfNumber})
                </option>
              ))}
            </select>
            {selectedBook && (
              <div className="mt-2 p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-medium">Shelf Location: <span className="text-blue-400 font-bold">{selectedBook.shelfNumber}</span></span>
                <span className="text-emerald-400 font-bold">{selectedBook.availableQuantity} Copies Available</span>
              </div>
            )}
          </div>

          {/* Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Issue Date
              </label>
              <input
                type="text"
                disabled
                value={new Date().toISOString().split('T')[0]}
                className="w-full bg-slate-950/50 border border-slate-800/80 text-slate-500 rounded-xl px-4 py-2.5 text-xs cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Due Date (14 Days Default) *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white text-xs outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Checkout Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Course reading assignment"
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white text-xs outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-600/25 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer mt-4"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Confirm & Issue Checkout</span>
          </button>
        </form>
      </div>
    </div>
  );
};
