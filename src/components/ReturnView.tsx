import React, { useState } from 'react';
import { Transaction } from '../types';
import { ArrowDownLeft, Search, CheckCircle, DollarSign, Calendar, AlertTriangle } from 'lucide-react';

interface ReturnViewProps {
  transactions: Transaction[];
  onReturnBook: (transactionId: string) => boolean;
}

export const ReturnView: React.FC<ReturnViewProps> = ({ transactions, onReturnBook }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTxnId, setSelectedTxnId] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeIssues = transactions.filter(t => t.status === 'Issued' || t.status === 'Overdue');

  const filtered = activeIssues.filter(t =>
    t.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.transactionId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedTxn = transactions.find(t => t.id === selectedTxnId);

  const calculateDaysOverdue = (dueDateStr: string) => {
    const due = new Date(dueDateStr).getTime();
    const now = new Date().getTime();
    const diffDays = Math.ceil((now - due) / (1000 * 3600 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const handleReturn = (txnId: string) => {
    const ok = onReturnBook(txnId);
    if (ok) {
      setSuccessMsg('Book returned successfully! Stock inventory updated.');
      setSelectedTxnId('');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-6">
          <div className="p-2.5 bg-emerald-600/20 border border-emerald-500/30 rounded-xl text-emerald-400">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Process Book Return</h2>
            <p className="text-xs text-slate-400">Search active checkouts to record book returns and resolve overdue fines</p>
          </div>
        </div>

        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Search active issues */}
        <div className="relative mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search active issues by Member Name, Book Title or Transaction ID..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 pl-10 outline-none"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
        </div>

        {/* List of active issues */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              No active issued books found matching search.
            </div>
          ) : (
            filtered.map((t) => {
              const overdueDays = calculateDaysOverdue(t.dueDate);
              const fineAmount = overdueDays * 1.0; // $1 per day overdue

              return (
                <div
                  key={t.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-700 transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">{t.transactionId}</span>
                      <h4 className="font-bold text-white text-xs">{t.bookTitle}</h4>
                    </div>
                    <p className="text-xs text-slate-300">
                      Member: <span className="font-semibold text-white">{t.memberName}</span> ({t.memberEmail})
                    </p>
                    <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                      <span>Issued: {t.issueDate}</span>
                      <span>Due: <strong className={overdueDays > 0 ? 'text-rose-400' : 'text-emerald-400'}>{t.dueDate}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    {overdueDays > 0 ? (
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg text-[11px] font-bold">
                          <AlertTriangle className="w-3 h-3" />
                          {overdueDays} Days Overdue (${fineAmount.toFixed(2)})
                        </span>
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-[11px] font-bold">
                        On Time
                      </span>
                    )}

                    <button
                      onClick={() => handleReturn(t.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <ArrowDownLeft className="w-3.5 h-3.5" />
                      <span>Return Book</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
