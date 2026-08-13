import React, { useState } from 'react';
import { UserSession } from '../types';
import { getRegisteredUsers, registerNewUser, setUserSession } from '../utils/storage';
import { User, Shield, Key, LogOut, UserPlus, CheckCircle, Clock, Mail } from 'lucide-react';

interface ProfileViewProps {
  user: UserSession;
  onLogout: () => void;
  onSwitchUser: (newUser: UserSession) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onLogout, onSwitchUser }) => {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<'Admin' | 'Librarian' | 'Assistant'>('Librarian');
  
  const [msg, setMsg] = useState('');

  const registeredUsers = getRegisteredUsers();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername || !regName || !regEmail) return;

    registerNewUser({
      username: regUsername.trim(),
      name: regName.trim(),
      email: regEmail.trim(),
      role: regRole
    });

    setMsg(`Account created for ${regName}!`);
    setShowRegisterModal(false);
    setRegUsername('');
    setRegName('');
    setRegEmail('');
    setTimeout(() => setMsg(''), 4000);
  };

  const handleSwitchTo = (u: any) => {
    const newSession: UserSession = {
      id: `usr_${Date.now()}`,
      username: u.username,
      name: u.name,
      email: u.email,
      role: u.role,
      loginTime: new Date().toISOString()
    };
    setUserSession(newSession);
    onSwitchUser(newSession);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Current Active Account Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center font-extrabold text-2xl text-blue-400 shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white">{user.name}</h2>
                <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-xs font-bold">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" />
                <span>{user.email}</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                <Clock className="w-3 h-3" />
                <span>Logged in since: {new Date(user.loginTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="px-5 py-2.5 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 hover:border-rose-500 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Account</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Switch or Register Account */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Registered System Accounts</h3>
            <p className="text-xs text-slate-400">Switch user account or register additional staff members</p>
          </div>
          <button
            onClick={() => setShowRegisterModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New User</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {registeredUsers.map((u) => {
            const isCurrent = u.username.toLowerCase() === user.username.toLowerCase();
            return (
              <div
                key={u.username}
                className={`p-4 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-blue-600/10 border-blue-500/40'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-xs">{u.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    {u.role}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate mb-3">@{u.username} • {u.email}</p>

                {isCurrent ? (
                  <span className="text-[11px] text-blue-400 font-bold inline-flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Currently Active
                  </span>
                ) : (
                  <button
                    onClick={() => handleSwitchTo(u)}
                    className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium cursor-pointer transition-all"
                  >
                    Switch to Account
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Register User Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Create New Staff Account</h3>
            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Username *</label>
                <input
                  type="text"
                  required
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="e.g. sarah_connor"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Full Name *</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Sarah Connor"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Email *</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="sarah@university.edu"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Role *</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Librarian">Librarian</option>
                  <option value="Assistant">Assistant</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
