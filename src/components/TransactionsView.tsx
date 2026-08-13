import React, { useState } from 'react';
import { Transaction } from '../types';
import { Search, Download, History, Filter } from 'lucide-react';

interface TransactionsViewProps {
  transactions: Transaction[];
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({ transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = transactions.filter(t => {
    const matchesSearch =
      t.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.bookIsbn.includes(searchTerm);

    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportCSV = () => {
    const headers = ['Transaction ID', 'Book Title', 'ISBN', 'Member Name', 'Issue Date', 'Due Date', 'Return Date', 'Status', 'Fine Amount'];
    const rows = filtered.map(t => [
      t.transactionId,
      `"${t.bookTitle.replace(/"/g, '""')}"`,
      t.bookIsbn,
      `"${t.memberName.replace(/"/g, '""')}"`,
      t.issueDate,
      t.dueDate,
      t.returnDate || 'N/A',
      t.status,
      t.fineAmount || 0
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `library_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Search & Export Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Book Title, Member Name, ISBN or Txn ID..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 pl-10 outline-none"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Issued">Issued</option>
            <option value="Returned">Returned</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 text-blue-400" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Transactions History Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
                <th className="py-3 px-4">Txn ID</th>
                <th className="py-3 px-4">Book Title</th>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Issue / Due Date</th>
                <th className="py-3 px-4">Return Date</th>
                <th className="py-3 px-4">Status & Fine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-400">{t.transactionId}</td>
                    <td className="py-3.5 px-4 max-w-xs font-medium text-white truncate">
                      {t.bookTitle}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-200">{t.memberName}</p>
                      <p className="text-[10px] text-slate-400">{t.memberEmail}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[11px]">
                      <p className="text-slate-300">Issued: {t.issueDate}</p>
                      <p className="text-slate-400">Due: <strong className={t.status === 'Overdue' ? 'text-rose-400' : ''}>{t.dueDate}</strong></p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {t.returnDate || 'Not Returned'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        {t.status === 'Issued' && (
                          <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full font-semibold text-[10px]">
                            Issued
                          </span>
                        )}
                        {t.status === 'Returned' && (
                          <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-semibold text-[10px]">
                            Returned
                          </span>
                        )}
                        {t.status === 'Overdue' && (
                          <span className="px-2.5 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full font-semibold text-[10px]">
                            Overdue
                          </span>
                        )}
                        {t.fineAmount > 0 && (
                          <span className="text-rose-400 font-bold text-[11px]">
                            ${t.fineAmount.toFixed(2)} Fine
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
