import React, { useState } from 'react';
import { UserSession } from '../types';
import { getRegisteredUsers, registerNewUser, setUserSession } from '../utils/storage';
import { BookOpen, UserCheck, ShieldCheck, UserPlus, KeyRound, Sparkles, LogIn, CheckCircle } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: UserSession) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  
  // Registration State
  const [regUsername, setRegUsername] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<'Admin' | 'Librarian' | 'Assistant'>('Librarian');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const users = getRegisteredUsers();
    const cleanUsername = username.trim().toLowerCase();

    // Check if user exists or fallback to default
    const foundUser = users.find(u => u.username.toLowerCase() === cleanUsername);

    if (cleanUsername === 'admin' || foundUser) {
      const userToLogin: UserSession = {
        id: `usr_${Date.now()}`,
        username: foundUser ? foundUser.username : 'admin',
        name: foundUser ? foundUser.name : 'System Administrator',
        email: foundUser ? foundUser.email : 'admin@library.portal',
        role: foundUser ? foundUser.role : 'Admin',
        loginTime: new Date().toISOString(),
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
      };

      setUserSession(userToLogin);
      onLoginSuccess(userToLogin);
    } else {
      // Allow dynamic creation if password provided
      if (cleanUsername && password) {
        const newUser: UserSession = {
          id: `usr_${Date.now()}`,
          username: cleanUsername,
          name: cleanUsername.charAt(0).toUpperCase() + cleanUsername.slice(1),
          email: `${cleanUsername}@library.portal`,
          role: 'Librarian',
          loginTime: new Date().toISOString()
        };
        setUserSession(newUser);
        onLoginSuccess(newUser);
      } else {
        setErrorMsg('Invalid credentials. Please enter a valid username and password.');
      }
    }
  };

  const handleQuickLogin = (role: 'Admin' | 'Librarian' | 'Assistant') => {
    const rolesMap = {
      Admin: { username: 'admin', name: 'System Administrator', email: 'admin@library.portal' },
      Librarian: { username: 'librarian', name: 'Head Librarian', email: 'librarian@university.edu' },
      Assistant: { username: 'assistant', name: 'Library Assistant', email: 'assistant@university.edu' }
    };

    const target = rolesMap[role];
    const session: UserSession = {
      id: `usr_${Date.now()}`,
      username: target.username,
      name: target.name,
      email: target.email,
      role: role,
      loginTime: new Date().toISOString()
    };

    setUserSession(session);
    onLoginSuccess(session);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regUsername || !regName || !regEmail) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    const existing = getRegisteredUsers().find(u => u.username.toLowerCase() === regUsername.trim().toLowerCase());
    if (existing) {
      setErrorMsg('Username is already taken. Please choose another.');
      return;
    }

    registerNewUser({
      username: regUsername.trim(),
      name: regName.trim(),
      email: regEmail.trim(),
      role: regRole
    });

    setSuccessMsg('Account registered successfully! Logging you in...');
    setTimeout(() => {
      const newSession: UserSession = {
        id: `usr_${Date.now()}`,
        username: regUsername.trim(),
        name: regName.trim(),
        email: regEmail.trim(),
        role: regRole,
        loginTime: new Date().toISOString()
      };
      setUserSession(newSession);
      onLoginSuccess(newSession);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Branding Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600/20 border border-blue-500/30 rounded-2xl mb-4 text-blue-400 shadow-lg shadow-blue-500/10">
            <BookOpen className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-wider text-white">BIBLIOTECH</h1>
          <p className="text-sm text-slate-400 mt-1">Enterprise Library Management Portal</p>
        </div>

        {/* Card Container */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-xl p-8">
          {errorMsg && (
            <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              {successMsg}
            </div>
          )}

          {!isRegistering ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Username
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Enter username (e.g. admin)"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 transition-all outline-none pl-10"
                  />
                  <UserCheck className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 transition-all outline-none pl-10"
                  />
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Sign In to Portal
              </button>

              {/* Quick Login Accounts */}
              <div className="pt-4 border-t border-slate-800">
                <p className="text-xs text-slate-400 mb-3 text-center font-medium">Quick One-Click Demo Accounts</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('Admin')}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 transition-all flex flex-col items-center gap-1"
                  >
                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                    Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('Librarian')}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 transition-all flex flex-col items-center gap-1"
                  >
                    <BookOpen className="w-4 h-4 text-emerald-400" />
                    Librarian
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('Assistant')}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 transition-all flex flex-col items-center gap-1"
                  >
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    Assistant
                  </button>
                </div>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(true);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Need a new user account? Create one here
                </button>
              </div>
            </form>
          ) : (
            /* Registration Form */
            <form onSubmit={handleRegister} className="space-y-4">
              <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-400" />
                Register New User Account
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Username</label>
                <input
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="e.g. john_doe"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. John Doe"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="e.g. john.doe@university.edu"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Role</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-2 text-sm text-white"
                >
                  <option value="Librarian">Librarian</option>
                  <option value="Assistant">Assistant</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2.5 px-4 rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 px-4 rounded-xl text-sm"
                >
                  Create Account
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          Client-Side SPA Architecture • Runs offline without backend services
        </p>
      </div>
    </div>
  );
};
