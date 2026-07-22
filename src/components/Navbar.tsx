import React from 'react';
import { User, Role } from '../types';
import { QrCode, ClipboardList, BarChart3, ShieldAlert, Sparkles, RefreshCw, Layers } from 'lucide-react';

interface NavbarProps {
  currentUser: User;
  onSelectRole: (role: Role) => void;
  activeTab: 'qr' | 'staff' | 'admin' | 'qr-gen';
  setActiveTab: (tab: 'qr' | 'staff' | 'admin' | 'qr-gen') => void;
  onResetData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onSelectRole,
  activeTab,
  setActiveTab,
  onResetData
}) => {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 text-slate-900 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('qr')}>
            <div className="w-9 h-9 bg-emerald-600 text-white rounded-lg flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">WasteFlow AI</span>
                <span className="bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-md font-semibold border border-emerald-200">
                  Crowdsourced Waste Control
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block font-medium">Predictive Campus Hygiene System</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab('qr')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'qr'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>Public QR Scan</span>
            </button>

            <button
              onClick={() => setActiveTab('staff')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'staff'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Staff Run-Sheet</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Admin Overview</span>
            </button>

            <button
              onClick={() => setActiveTab('qr-gen')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'qr-gen'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>QR Code Print</span>
            </button>
          </nav>

          {/* Role Switcher & Controls */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200 text-xs">
              <span className="text-slate-500 px-2 font-medium hidden sm:inline">Role:</span>
              <button
                onClick={() => { onSelectRole('STUDENT'); setActiveTab('qr'); }}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  currentUser.role === 'STUDENT'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => { onSelectRole('STAFF'); setActiveTab('staff'); }}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  currentUser.role === 'STAFF'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Staff
              </button>
              <button
                onClick={() => { onSelectRole('ADMIN'); setActiveTab('admin'); }}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  currentUser.role === 'ADMIN'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin
              </button>
            </div>

            <button
              onClick={onResetData}
              title="Reset Sample Data"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-transparent hover:border-slate-200 transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-200 text-xs">
          <button
            onClick={() => setActiveTab('qr')}
            className={`flex flex-col items-center py-1 ${activeTab === 'qr' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}
          >
            <QrCode className="w-5 h-5 mb-0.5" />
            <span>QR Scan</span>
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            className={`flex flex-col items-center py-1 ${activeTab === 'staff' ? 'text-amber-600 font-bold' : 'text-slate-500'}`}
          >
            <ClipboardList className="w-5 h-5 mb-0.5" />
            <span>Staff</span>
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center py-1 ${activeTab === 'admin' ? 'text-slate-900 font-bold' : 'text-slate-500'}`}
          >
            <BarChart3 className="w-5 h-5 mb-0.5" />
            <span>Admin</span>
          </button>
          <button
            onClick={() => setActiveTab('qr-gen')}
            className={`flex flex-col items-center py-1 ${activeTab === 'qr-gen' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}
          >
            <Layers className="w-5 h-5 mb-0.5" />
            <span>Print QRs</span>
          </button>
        </div>

      </div>
    </header>
  );
};
