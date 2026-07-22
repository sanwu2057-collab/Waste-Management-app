import React, { useState, useEffect } from 'react';
import { Bin, Report, User } from '../types';
import { AlertTriangle, CheckCircle, ShieldAlert, Sparkles, MapPin, Clock, ArrowRight, RefreshCw, Send, Check } from 'lucide-react';

interface PublicQrReportProps {
  bins: Bin[];
  currentUser: User;
  onReportSubmitted: () => void;
  selectedBinId?: string;
  onSelectBinId?: (id: string) => void;
}

export const PublicQrReport: React.FC<PublicQrReportProps> = ({
  bins,
  currentUser,
  onReportSubmitted,
  selectedBinId = 'BIN-CANTEEN-01',
  onSelectBinId
}) => {
  const [activeBinId, setActiveBinId] = useState<string>(selectedBinId);
  const [fillLevel, setFillLevel] = useState<'FULL' | 'OVERFLOWING' | 'DAMAGED'>('FULL');
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);
  const [spamError, setSpamError] = useState<{ message: string; minutesRemaining?: number } | null>(null);
  const [currentBinData, setCurrentBinData] = useState<Bin | null>(null);

  useEffect(() => {
    if (selectedBinId) {
      setActiveBinId(selectedBinId);
    }
  }, [selectedBinId]);

  // Fetch or sync current bin
  useEffect(() => {
    const found = bins.find(b => b.id.toUpperCase() === activeBinId.toUpperCase());
    if (found) {
      setCurrentBinData(found);
    } else if (bins.length > 0) {
      setCurrentBinData(bins[0]);
      setActiveBinId(bins[0].id);
    }
  }, [activeBinId, bins]);

  const handleSubmitReport = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeBinId) return;

    setIsSubmitting(true);
    setSpamError(null);
    setSubmittedSuccess(false);

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          binId: activeBinId,
          fillLevel,
          comment,
          userId: currentUser.id,
          userEmail: currentUser.email
        })
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429 || data.blocked) {
          setSpamError({
            message: data.message || 'Anti-spam limit: Report already submitted recently.',
            minutesRemaining: data.minutesRemaining || 15
          });
        } else {
          setSpamError({ message: data.error || 'Failed to submit report.' });
        }
      } else {
        setSubmittedSuccess(true);
        setComment('');
        onReportSubmitted();
      }
    } catch (err: any) {
      setSpamError({ message: 'Network error submitting report. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentBin = currentBinData || bins[0];

  return (
    <div className="max-w-md mx-auto px-2 py-4 sm:py-8">
      
      {/* Simulation Bar: Allows user to test different QR code stickers */}
      <div className="mb-6 bg-white p-3.5 rounded-2xl border border-slate-200 text-xs text-slate-700 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" /> Simulated QR Target:
          </span>
          <span className="text-slate-500 font-mono text-[11px]">/bin/{activeBinId}</span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {bins.map(b => (
            <button
              key={b.id}
              onClick={() => {
                setActiveBinId(b.id);
                if (onSelectBinId) onSelectBinId(b.id);
                setSubmittedSuccess(false);
                setSpamError(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium whitespace-nowrap transition-all ${
                activeBinId === b.id
                  ? 'bg-slate-900 text-white font-bold shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
              }`}
            >
              {b.id}
            </button>
          ))}
        </div>
      </div>

      {/* Main Public Reporting Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
        
        {/* Header Bin Info */}
        <div className="flex items-start justify-between mb-6 border-b border-slate-100 pb-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-slate-100 text-slate-800 border border-slate-200 mb-2">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>{currentBin?.id || activeBinId}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {currentBin?.locationZone || 'Campus Bin'}
            </h1>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Last cleared: {currentBin ? new Date(currentBin.lastEmptiedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}
            </p>
          </div>

          <div className="text-right">
            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
              currentBin?.riskScore && currentBin.riskScore >= 75
                ? 'bg-red-50 text-red-600 border border-red-200'
                : currentBin?.riskScore && currentBin.riskScore >= 50
                ? 'bg-amber-50 text-amber-600 border border-amber-200'
                : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
            }`}>
              {currentBin?.status || 'NORMAL'}
            </span>
            <div className="text-[10px] text-slate-500 mt-1 font-mono">
              Risk Score: {Math.round(currentBin?.riskScore || 0)}/100
            </div>
          </div>
        </div>

        {/* SUCCESS NOTIFICATION BANNER */}
        {submittedSuccess && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-emerald-900 text-sm animate-fade-in shadow-sm">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 bg-emerald-600 text-white rounded-full">
                <Check className="w-5 h-5 stroke-[3]" />
              </div>
              <h3 className="font-bold text-emerald-950 text-base">Report Submitted!</h3>
            </div>
            <p className="text-emerald-800 text-xs leading-relaxed">
              Thank you for keeping CleanCampus pristine! Your crowdsourced signal has alerted janitorial staff. Estimated collection in ~12 minutes.
            </p>
            <div className="mt-4 pt-3 border-t border-emerald-200/60 flex items-center justify-between text-xs text-emerald-800">
              <span className="font-semibold">Community Impact +15 Points</span>
              <button
                onClick={() => setSubmittedSuccess(false)}
                className="text-emerald-700 hover:underline font-semibold"
              >
                Submit another update
              </button>
            </div>
          </div>
        )}

        {/* ANTI-SPAM ERROR / REJECTION BANNER */}
        {spamError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-5 text-red-900 text-sm animate-fade-in shadow-sm">
            <div className="flex items-center space-x-3 mb-2">
              <ShieldAlert className="w-6 h-6 text-red-600 flex-shrink-0" />
              <h3 className="font-bold text-red-950 text-base">Anti-Spam Rate Limit Active</h3>
            </div>
            <p className="text-red-800 text-xs leading-relaxed">
              {spamError.message}
            </p>
            {spamError.minutesRemaining && (
              <div className="mt-3 inline-flex items-center space-x-2 bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-mono font-semibold text-red-900">
                <Clock className="w-3.5 h-3.5 text-red-600 animate-spin" />
                <span>Next submission allowed in {spamError.minutesRemaining} min</span>
              </div>
            )}
          </div>
        )}

        {/* FORM CONTENT */}
        <form onSubmit={handleSubmitReport} className="space-y-6">
          
          {/* Fill Level Selection Pills */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Bin Condition
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFillLevel('FULL')}
                className={`py-3 px-2 rounded-xl text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all border ${
                  fillLevel === 'FULL'
                    ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-lg">🗑️</span>
                <span>Bin Full</span>
              </button>

              <button
                type="button"
                onClick={() => setFillLevel('OVERFLOWING')}
                className={`py-3 px-2 rounded-xl text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all border ${
                  fillLevel === 'OVERFLOWING'
                    ? 'bg-red-600 text-white border-red-700 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-lg">⚠️</span>
                <span>Overflowing</span>
              </button>

              <button
                type="button"
                onClick={() => setFillLevel('DAMAGED')}
                className={`py-3 px-2 rounded-xl text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all border ${
                  fillLevel === 'DAMAGED'
                    ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-lg">🔧</span>
                <span>Damaged / Lid</span>
              </button>
            </div>
          </div>

          {/* Optional Comment Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Optional Note
            </label>
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g. Spilling coffee cups, needs extra liner"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          {/* PROMINENT ACTION BUTTON */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-4 px-6 rounded-2xl font-black text-sm tracking-wide flex items-center justify-center space-x-2 transition-all transform active:scale-95 shadow-sm ${
              isSubmitting
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
            }`}
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Logging Signal...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>REPORT BIN FULL NOW</span>
              </>
            )}
          </button>
        </form>

        {/* Footer Guarantee */}
        <div className="mt-6 pt-4 border-t border-slate-100 text-center text-[11px] text-slate-500 flex items-center justify-center space-x-1">
          <ShieldAlert className="w-3.5 h-3.5 text-emerald-600" />
          <span>No login required • Anti-Spam IP Verified • Instant Janitorial Alert</span>
        </div>

      </div>
    </div>
  );
};
