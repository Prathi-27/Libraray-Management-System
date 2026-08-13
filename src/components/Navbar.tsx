import React from 'react';
import { UserSession } from '../types';
import { BookOpen, LogOut, User, ShieldCheck, Sparkles, RefreshCw } from 'lucide-react';

interface NavbarProps {
  user: UserSession;
  activeTab: string;
  onLogout: () => void;
  onResetDemoData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, activeTab, onLogout, onResetDemoData }) => {
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'Librarian':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      default:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    }
  };

  const titlesMap: Record<string, string> = {
    dashboard: 'Dashboard Overview',
    books: 'Book Inventory Management',
    members: 'Member Directory',
    issue: 'Issue / Checkout Book',
    return: 'Return Book & Fines',
    transactions: 'Transaction Logs & Reports',
    profile: 'User Profile & Accounts'
  };

  return (
    <header className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-30 backdrop-blur-md px-6 py-3.5 flex items-center justify-between">
      {/* Left Title */}
      <div className="flex items-center gap-3">
        <div className="md:hidden flex items-center gap-2 text-blue-400 font-bold">
          <BookOpen className="w-5 h-5" />
          <span className="tracking-wide">BIBLIOTECH</span>
        </div>
        <h1 className="text-lg font-bold text-white hidden md:block">
          {titlesMap[activeTab] || 'Library Management'}
        </h1>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Reset Demo Data Button */}
        <button
          onClick={onResetDemoData}
          title="Reset to sample data"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Sample Data</span>
        </button>

        {/* User Info Badge */}
        <div className="flex items-center gap-2.5 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-1.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold text-xs">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-white leading-tight">{user.name}</p>
            <span className={`inline-block px-1.5 py-0.2 text-[10px] font-semibold rounded border ${getRoleBadge(user.role)}`}>
              {user.role}
            </span>
          </div>
        </div>

        {/* Sign Out Button */}
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 hover:border-rose-500 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-sm"
          title="Sign out of current account"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
