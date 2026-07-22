import React, { useState } from 'react';
import { Bin, User, EmptyLog } from '../types';
import { CheckCircle2, AlertOctagon, Clock, MapPin, ShieldCheck, UserCheck, Filter, RefreshCw, Sparkles, Navigation, Layers } from 'lucide-react';

interface StaffDashboardProps {
  bins: Bin[];
  currentUser: User;
  onBinEmptied: () => void;
  recentEmptyLogs?: EmptyLog[];
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({
  bins,
  currentUser,
  onBinEmptied,
  recentEmptyLogs = []
}) => {
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [emptyingBinId, setEmptyingBinId] = useState<string | null>(null);
  const [shiftState, setShiftState] = useState<'ON_SHIFT' | 'ON_BREAK' | 'OFF_SHIFT'>('ON_SHIFT');
  const [lastEmptiedToast, setLastEmptiedToast] = useState<string | null>(null);

  // Filter & sort bins strictly by risk score descending
  const filteredBins = bins.filter(b => selectedZone === 'ALL' || b.locationZone === selectedZone);
  const sortedBins = [...filteredBins].sort((a, b) => b.riskScore - a.riskScore);

  const zones = Array.from(new Set(bins.map(b => b.locationZone)));

  const handleMarkAsEmptied = async (binId: string) => {
    setEmptyingBinId(binId);
    try {
      const res = await fetch(`/api/bins/${binId}/empty`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: currentUser.id,
          staffName: currentUser.name,
          fillLevelBeforeEmptying: 'FULL'
        })
      });

      if (res.ok) {
        setLastEmptiedToast(`Bin '${binId}' cleared and logged in EmptyLog!`);
        onBinEmptied();
        setTimeout(() => setLastEmptiedToast(null), 4000);
      }
    } catch (err) {
      console.error('Failed to mark bin as emptied:', err);
    } finally {
      setEmptyingBinId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-2 py-4 sm:py-8 space-y-6">
      
      {/* Staff Duty Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-amber-50 text-amber-700 rounded-xl border border-amber-200 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-extrabold text-slate-900">{currentUser.name}</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold border border-amber-200">
                Janitorial Staff
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">Campus Route Optimizer • Smart Run-Sheet</p>
          </div>
        </div>

        {/* Shift status toggles */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs w-full sm:w-auto justify-between sm:justify-start">
          <span className="text-slate-500 px-2 font-medium">Status:</span>
          <button
            onClick={() => setShiftState('ON_SHIFT')}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${
              shiftState === 'ON_SHIFT' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            On Duty
          </button>
          <button
            onClick={() => setShiftState('ON_BREAK')}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${
              shiftState === 'ON_BREAK' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            On Break
          </button>
        </div>
      </div>

      {/* Success Toast */}
      {lastEmptiedToast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{lastEmptiedToast}</span>
          </div>
          <span className="text-xs text-emerald-700 font-mono">EmptyLog Updated</span>
        </div>
      )}

      {/* Zone Filter & Run-Sheet Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-emerald-600" />
            <span>Priority Run-Sheet Queue</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Sorted strictly by AI Predictive Risk Score (highest urgency top)
          </p>
        </div>

        {/* Zone Selector */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-auto"
          >
            <option value="ALL">All Campus Zones ({bins.length})</option>
            {zones.map(z => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bins List */}
      <div className="space-y-4">
        {sortedBins.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 text-sm">
            No bins found in selected zone.
          </div>
        ) : (
          sortedBins.map((bin, index) => {
            const isHighRisk = bin.riskScore >= 75;
            const isNearFull = bin.riskScore >= 50 && bin.riskScore < 75;

            return (
              <div
                key={bin.id}
                className={`bg-white border rounded-2xl p-5 transition-all shadow-sm relative overflow-hidden ${
                  isHighRisk
                    ? 'border-red-300 bg-red-50/20'
                    : isNearFull
                    ? 'border-amber-300 bg-amber-50/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Priority Badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-800 font-mono text-xs font-bold flex items-center justify-center border border-slate-200">
                      #{index + 1}
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-900 tracking-wide">
                      {bin.id}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {bin.locationZone}
                    </span>
                  </div>

                  {/* Risk Score Pill */}
                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                      isHighRisk
                        ? 'bg-red-50 text-red-600 border border-red-200'
                        : isNearFull
                        ? 'bg-amber-50 text-amber-600 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    }`}>
                      Risk Score: {Math.round(bin.riskScore)}/100
                    </span>
                  </div>
                </div>

                {/* Risk Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2.5 mb-4 overflow-hidden border border-slate-200">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${
                      isHighRisk
                        ? 'bg-red-600'
                        : isNearFull
                        ? 'bg-amber-500'
                        : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.max(5, Math.min(100, bin.riskScore))}%` }}
                  />
                </div>

                {/* Card Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-700 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Active Reports</span>
                    <span className={`font-extrabold ${bin.activeReportCount > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
                      {bin.activeReportCount} Community Reports
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">AI Time-to-Overflow</span>
                    <span className="font-bold text-slate-900">
                      ~{bin.estimatedHoursToOverflow ? (bin.estimatedHoursToOverflow * 60).toFixed(0) : 30} mins
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Last Emptied</span>
                    <span className="text-slate-700 font-semibold">
                      {new Date(bin.lastEmptiedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Capacity: <strong className="text-slate-900 font-mono">{bin.capacityLiters}L</strong>
                  </span>

                  <button
                    onClick={() => handleMarkAsEmptied(bin.id)}
                    disabled={emptyingBinId === bin.id}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all active:scale-95 shadow-sm ${
                      emptyingBinId === bin.id
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-900 hover:bg-slate-800 text-white font-extrabold'
                    }`}
                  >
                    {emptyingBinId === bin.id ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Logging Cleared...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                        <span>MARK AS EMPTIED</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
