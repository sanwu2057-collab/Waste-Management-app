import React, { useState, useEffect } from 'react';
import { Bin, EmptyLog, Report } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, LineChart, Line, PieChart, Pie, Legend } from 'recharts';
import { ShieldCheck, AlertCircle, Clock, CheckCircle2, TrendingUp, Cpu, MapPin, Zap, RefreshCw, BarChart2 } from 'lucide-react';

interface AdminAnalyticsProps {
  bins: Bin[];
  onRefreshData?: () => void;
}

interface AnalyticsPayload {
  kpis: {
    totalBins: number;
    highRiskBins: number;
    nearFullBins: number;
    normalBins: number;
    avgTimeToEmptyMinutes: number;
    reportsToday: number;
    blockedSpamCount: number;
  };
  zoneAnalytics: {
    zone: string;
    totalBins: number;
    highRiskCount: number;
    activeReports: number;
    avgEmptyTimeMin: number;
  }[];
  recentEmptyLogs: EmptyLog[];
  recentReports: Report[];
}

export const AdminAnalytics: React.FC<AdminAnalyticsProps> = ({ bins, onRefreshData }) => {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const result = await res.json();
        setData(result);
      }
    } catch (err) {
      console.error('Failed to fetch admin analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [bins]);

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
        <p className="text-sm">Loading Predictive Analytics & Zone Intelligence...</p>
      </div>
    );
  }

  const { kpis, zoneAnalytics, recentEmptyLogs } = data;

  // Pie chart data
  const statusPieData = [
    { name: 'Normal (<50)', value: kpis.normalBins, color: '#10b981' },
    { name: 'Near Full (50-74)', value: kpis.nearFullBins, color: '#f59e0b' },
    { name: 'Overflowing (75+)', value: kpis.highRiskBins, color: '#f43f5e' }
  ];

  // Colors for zone bar chart
  const ZONE_BAR_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4'];

  return (
    <div className="max-w-7xl mx-auto px-2 py-4 sm:py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Campus Hygiene Control Center</h1>
            <span className="bg-slate-100 text-slate-800 text-xs px-2.5 py-0.5 rounded-md font-bold border border-slate-200">
              Admin Suite
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Real-time crowdsourced reports, AI predictive risk trends, and janitorial MTTR logs
          </p>
        </div>

        <button
          onClick={() => { fetchAnalytics(); if (onRefreshData) onRefreshData(); }}
          className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white text-xs px-4 py-2 rounded-xl transition font-bold shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Intelligence</span>
        </button>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Total Bins Monitored */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Bins</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900 font-mono">{kpis.totalBins}</span>
            <span className="text-xs text-emerald-600 font-bold">100% Online</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Virtual QR Sensor Matrix</p>
        </div>

        {/* KPI 2: High Risk Bins */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Critical / High Risk</span>
            <div className="p-2 bg-red-50 text-red-600 rounded-xl border border-red-100">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-black text-red-600 font-mono">{kpis.highRiskBins}</span>
            <span className="text-xs text-red-600 font-bold font-mono">Risk &gt; 75</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Requires immediate janitorial pickup</p>
        </div>

        {/* KPI 3: Average Time to Empty (MTTR) - REQUIREMENT 2D */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Avg Time to Empty</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-black text-amber-600 font-mono">
              {kpis.avgTimeToEmptyMinutes} <span className="text-sm text-slate-500 font-normal">min</span>
            </span>
            <span className="text-xs text-emerald-600 font-bold">Janitorial MTTR</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Logged from alert to clearing</p>
        </div>

        {/* KPI 4: Reports & Anti-Spam Blocked */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Reports & Anti-Spam</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-black text-emerald-600 font-mono">{kpis.reportsToday}</span>
            <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {kpis.blockedSpamCount} Spam Blocked
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">15-minute IP window protection active</p>
        </div>

      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CHART 1: Campus Zone Report Frequencies & Hotspots (Requirement 2D) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-emerald-600" />
                <span>Campus Zone Report Frequencies & Hotspots</span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">Identifies high-density trash accumulation zones vs dead zones</p>
            </div>
            <span className="text-xs font-mono text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 font-bold">
              Active Signals
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneAnalytics} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
                <XAxis dataKey="zone" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                />
                <Bar dataKey="activeReports" name="Active Reports" radius={[8, 8, 0, 0]}>
                  {zoneAnalytics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={ZONE_BAR_COLORS[index % ZONE_BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Bin Status Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-emerald-600" />
              <span>Risk Status Breakdown</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mb-4">Overall fleet hygiene levels</p>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: '#64748b' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* JANITORIAL PERFORMANCE & EMPTY LOGS AUDIT TRAIL */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Janitorial Staff Response & Empty Logs</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">Verifiable log trail for training predictive AI and auditing staff MTTR</p>
          </div>
          <span className="text-xs font-mono text-slate-700 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 font-bold">
            {recentEmptyLogs.length} Records Logged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
              <tr>
                <th className="p-3">Log ID</th>
                <th className="p-3">Bin Identifier</th>
                <th className="p-3">Zone</th>
                <th className="p-3">Staff Member</th>
                <th className="p-3">Response Time</th>
                <th className="p-3">Condition Before Emptying</th>
                <th className="p-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentEmptyLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-slate-400">No empty logs recorded yet.</td>
                </tr>
              ) : (
                recentEmptyLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-mono text-slate-400">{log.id}</td>
                    <td className="p-3 font-mono font-bold text-emerald-700">{log.binId}</td>
                    <td className="p-3 text-slate-700 font-medium">{log.binLocation || 'Campus'}</td>
                    <td className="p-3 font-bold text-slate-900">{log.staffName}</td>
                    <td className="p-3 font-mono font-bold text-amber-600">{log.timeToEmptyMinutes} min</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.fillLevelBeforeEmptying === 'OVERFLOWING'
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : 'bg-amber-50 text-amber-600 border border-amber-200'
                      }`}>
                        {log.fillLevelBeforeEmptying}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
