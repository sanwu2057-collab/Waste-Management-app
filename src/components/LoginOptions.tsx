import React, { useState } from 'react';
import { Role } from '../types';
import { Shield, Users, QrCode, ArrowLeft, Lock, User as UserIcon } from 'lucide-react';

interface LoginOptionsProps {
  onLogin: (role: Role) => void;
}

type LoginMode = 'select' | 'staff' | 'admin';

export const LoginOptions: React.FC<LoginOptionsProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<LoginMode>('select');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both Staff ID and password.');
      return;
    }
    // Simulate authentication
    onLogin('STAFF');
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both Admin ID and password.');
      return;
    }
    // Simulate authentication
    onLogin('ADMIN');
  };

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setError('');
  };

  if (mode === 'staff') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-xl relative overflow-hidden animate-fade-in">
          <button 
            onClick={() => { setMode('select'); resetForm(); }}
            className="absolute top-6 left-6 text-slate-400 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          <div className="text-center mt-4 mb-8">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-100">
              <Users className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Staff Portal</h2>
            <p className="text-sm text-slate-500 font-medium mt-2">Sign in to access your priority run-sheet.</p>
          </div>

          <form onSubmit={handleStaffSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-700 text-xs font-bold p-3 rounded-xl border border-red-200 text-center">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Staff ID</label>
              <div className="relative">
                <UserIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. usr-staff-1"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all font-medium"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm py-3.5 px-4 rounded-xl transition-all shadow-sm active:scale-95 mt-6"
            >
              Sign In to Run-Sheet
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (mode === 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-xl relative overflow-hidden animate-fade-in">
          <button 
            onClick={() => { setMode('select'); resetForm(); }}
            className="absolute top-6 left-6 text-slate-400 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          <div className="text-center mt-4 mb-8">
            <div className="w-16 h-16 bg-slate-100 text-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200">
              <Shield className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Admin Console</h2>
            <p className="text-sm text-slate-500 font-medium mt-2">Sign in to access analytics and MTTR records.</p>
          </div>

          <form onSubmit={handleAdminSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-700 text-xs font-bold p-3 rounded-xl border border-red-200 text-center">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Admin Username</label>
              <div className="relative">
                <UserIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@campus.edu"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all font-medium"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3.5 px-4 rounded-xl transition-all shadow-sm active:scale-95 mt-6"
            >
              Sign In to Console
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            WasteFlow AI
          </h1>
          <p className="text-slate-600 font-medium text-lg max-w-2xl mx-auto">
            Select your portal to access the intelligent crowdsourced campus hygiene system.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
          
          {/* Public / Student */}
          <button 
            onClick={() => onLogin('STUDENT')}
            className="flex flex-col items-center p-8 bg-white border border-slate-200 rounded-3xl hover:border-emerald-500 hover:shadow-xl transition-all text-center group active:scale-95"
          >
            <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors border border-slate-100 group-hover:border-emerald-100">
              <QrCode className="w-10 h-10 text-slate-400 group-hover:text-emerald-600 transition-colors" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Public Scanner</h2>
            <p className="text-sm text-slate-500 font-medium">
              Report full bins instantly via QR code. No account required to submit signals.
            </p>
          </button>

          {/* Janitorial Staff */}
          <button 
            onClick={() => setMode('staff')}
            className="flex flex-col items-center p-8 bg-white border border-slate-200 rounded-3xl hover:border-amber-500 hover:shadow-xl transition-all text-center group active:scale-95"
          >
            <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-50 group-hover:text-amber-600 transition-colors border border-slate-100 group-hover:border-amber-100">
              <Users className="w-10 h-10 text-slate-400 group-hover:text-amber-600 transition-colors" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Janitorial Staff</h2>
            <p className="text-sm text-slate-500 font-medium">
              Access the AI-optimized run-sheet and clear bins prioritized by predictive risk.
            </p>
          </button>

          {/* System Admin */}
          <button 
            onClick={() => setMode('admin')}
            className="flex flex-col items-center p-8 bg-white border border-slate-200 rounded-3xl hover:border-slate-900 hover:shadow-xl transition-all text-center group active:scale-95"
          >
            <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-slate-100 group-hover:text-slate-900 transition-colors border border-slate-100 group-hover:border-slate-200">
              <Shield className="w-10 h-10 text-slate-400 group-hover:text-slate-900 transition-colors" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">System Admin</h2>
            <p className="text-sm text-slate-500 font-medium">
              Monitor real-time analytics, MTTR performance, and manage QR code deployments.
            </p>
          </button>

        </div>
      </div>
    </div>
  );
};

