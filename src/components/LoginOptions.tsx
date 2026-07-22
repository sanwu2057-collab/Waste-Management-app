import React from 'react';
import { Role } from '../types';
import { Shield, Users, QrCode } from 'lucide-react';

interface LoginOptionsProps {
  onLogin: (role: Role) => void;
}

export const LoginOptions: React.FC<LoginOptionsProps> = ({ onLogin }) => {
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
            onClick={() => onLogin('STAFF')}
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
            onClick={() => onLogin('ADMIN')}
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
