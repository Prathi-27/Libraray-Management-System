import React from 'react';
import { Book, Member, Transaction } from '../types';
import { BookOpen, Users, ArrowUpRight, AlertTriangle, DollarSign, PlusCircle, ArrowDownLeft, CheckCircle2 } from 'lucide-react';

interface DashboardViewProps {
  books: Book[];
  members: Member[];
  transactions: Transaction[];
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ books, members, transactions, onNavigate }) => {
  const totalStock = books.reduce((acc, b) => acc + b.totalQuantity, 0);
  const totalAvailable = books.reduce((acc, b) => acc + b.availableQuantity, 0);
  const activeIssued = transactions.filter(t => t.status === 'Issued' || t.status === 'Overdue').length;
  const overdueCount = transactions.filter(t => t.status === 'Overdue').length;
  const activeMembersCount = members.filter(m => m.status === 'Active').length;
  const totalFines = transactions.reduce((acc, t) => acc + (t.fineAmount || 0), 0);

  const recentTxns = [...transactions].reverse().slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Stock</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{totalStock}</p>
          <p className="text-[11px] text-slate-400 mt-1">{totalAvailable} available on shelf</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Issued Books</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{activeIssued}</p>
          <p className="text-[11px] text-slate-400 mt-1">Currently checked out</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Members</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{activeMembersCount}</p>
          <p className="text-[11px] text-slate-400 mt-1">Registered members</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Overdue</span>
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{overdueCount}</p>
          <p className="text-[11px] text-rose-400 font-medium mt-1">Past 14-day due date</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Fine Revenue</span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">${totalFines.toFixed(2)}</p>
          <p className="text-[11px] text-slate-400 mt-1">Collected fines</p>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Quick Operations</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onNavigate('issue')}
            className="flex items-center gap-2.5 p-3.5 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 rounded-xl text-blue-300 font-semibold text-xs transition-all cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4 text-blue-400" />
            <span>Issue a Book</span>
          </button>

          <button
            onClick={() => onNavigate('return')}
            className="flex items-center gap-2.5 p-3.5 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 rounded-xl text-emerald-300 font-semibold text-xs transition-all cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
            <span>Return Book</span>
          </button>

          <button
            onClick={() => onNavigate('books')}
            className="flex items-center gap-2.5 p-3.5 bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/20 rounded-xl text-purple-300 font-semibold text-xs transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-purple-400" />
            <span>Manage Inventory</span>
          </button>

          <button
            onClick={() => onNavigate('members')}
            className="flex items-center gap-2.5 p-3.5 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/20 rounded-xl text-amber-300 font-semibold text-xs transition-all cursor-pointer"
          >
            <Users className="w-4 h-4 text-amber-400" />
            <span>Directory & Members</span>
          </button>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Recent Transactions</h2>
          <button
            onClick={() => onNavigate('transactions')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold hover:underline cursor-pointer"
          >
            View All Logs →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                <th className="pb-3 pl-2">Transaction ID</th>
                <th className="pb-3">Book Title</th>
                <th className="pb-3">Member Name</th>
                <th className="pb-3">Issue Date</th>
                <th className="pb-3">Due Date</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {recentTxns.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/30">
                  <td className="py-3 pl-2 font-mono text-slate-400">{t.transactionId}</td>
                  <td className="py-3 font-medium text-white max-w-xs truncate">{t.bookTitle}</td>
                  <td className="py-3 text-slate-300">{t.memberName}</td>
                  <td className="py-3 text-slate-400">{t.issueDate}</td>
                  <td className="py-3 text-slate-400">{t.dueDate}</td>
                  <td className="py-3">
                    {t.status === 'Issued' && (
                      <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full font-semibold text-[10px]">
                        Issued
                      </span>
                    )}
                    {t.status === 'Returned' && (
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-semibold text-[10px]">
                        Returned
                      </span>
                    )}
                    {t.status === 'Overdue' && (
                      <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full font-semibold text-[10px]">
                        Overdue (${t.fineAmount})
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
