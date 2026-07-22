import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PublicQrReport } from './components/PublicQrReport';
import { StaffDashboard } from './components/StaffDashboard';
import { AdminAnalytics } from './components/AdminAnalytics';
import { QrGenerator } from './components/QrGenerator';
import { LoginOptions } from './components/LoginOptions';
import { User, Bin, Role } from './types';
import { INITIAL_USERS } from './data/initialData';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [activeTab, setActiveTab] = useState<'qr' | 'staff' | 'admin' | 'qr-gen'>('qr');
  const [bins, setBins] = useState<Bin[]>([]);
  const [selectedBinId, setSelectedBinId] = useState<string>('BIN-CANTEEN-01');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load bins from backend Express server
  const fetchBins = async () => {
    try {
      const res = await fetch('/api/bins');
      if (res.ok) {
        const data = await res.json();
        setBins(data);
      }
    } catch (err) {
      console.error('Failed to fetch bins from backend:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBins();
  }, []);

  const handleSelectRole = (role: Role) => {
    const foundUser = INITIAL_USERS.find(u => u.role === role) || {
      id: `usr-${role.toLowerCase()}`,
      name: `${role.charAt(0) + role.slice(1).toLowerCase()} User`,
      email: `${role.toLowerCase()}@campus.edu`,
      role,
      shiftStatus: 'ON_SHIFT' as const
    };
    setCurrentUser(foundUser);
    setIsAuthenticated(true);
    if (role === 'STUDENT') setActiveTab('qr');
    else if (role === 'STAFF') setActiveTab('staff');
    else if (role === 'ADMIN') setActiveTab('admin');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const handleResetData = async () => {
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      if (res.ok) {
        fetchBins();
      }
    } catch (err) {
      console.error('Failed to reset data:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-emerald-500 selection:text-white">
      
      {!isAuthenticated ? (
        <LoginOptions onLogin={handleSelectRole} />
      ) : (
        <>
          {/* Top Navbar */}
          <Navbar
            currentUser={currentUser}
            onLogout={handleLogout}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onResetData={handleResetData}
          />

          {/* Main Content Area */}
          <main className="pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            {isLoading ? (
              <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3 text-slate-500 text-sm">
                <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <p className="font-medium">Initializing Campus Waste Control Engine...</p>
              </div>
            ) : (
              <>
                {activeTab === 'qr' && (
                  <PublicQrReport
                    bins={bins}
                    currentUser={currentUser}
                    onReportSubmitted={fetchBins}
                    selectedBinId={selectedBinId}
                    onSelectBinId={setSelectedBinId}
                  />
                )}

                {activeTab === 'staff' && (
                  <StaffDashboard
                    bins={bins}
                    currentUser={currentUser}
                    onBinEmptied={fetchBins}
                  />
                )}

                {activeTab === 'admin' && (
                  <AdminAnalytics
                    bins={bins}
                    onRefreshData={fetchBins}
                  />
                )}

                {activeTab === 'qr-gen' && (
                  <QrGenerator
                    bins={bins}
                    onBinAdded={fetchBins}
                  />
                )}
              </>
            )}
          </main>

          {/* Persistent Footer */}
          <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="font-medium text-slate-700">Data-Driven & Crowdsourced Campus Waste Control System</span>
              <span className="font-mono text-[11px] text-slate-500">
                Engine: Time-Series Risk Forecasting • Anti-Spam IP Rate-Limiting Active
              </span>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
