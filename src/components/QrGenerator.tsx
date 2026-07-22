import React, { useState, useEffect } from 'react';
import { Bin } from '../types';
import QRCode from 'qrcode';
import { Layers, Plus, Download, Printer, QrCode, MapPin, Sparkles, Check } from 'lucide-react';

interface QrGeneratorProps {
  bins: Bin[];
  onBinAdded: () => void;
}

export const QrGenerator: React.FC<QrGeneratorProps> = ({ bins, onBinAdded }) => {
  const [newBinId, setNewBinId] = useState<string>('');
  const [newZone, setNewZone] = useState<string>('Canteen');
  const [newCapacity, setNewCapacity] = useState<number>(100);
  const [qrDataUrls, setQrDataUrls] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);

  // Generate QR code data URLs for each bin
  useEffect(() => {
    const generateQrs = async () => {
      const urls: Record<string, string> = {};
      for (const bin of bins) {
        try {
          const scanUrl = `${window.location.origin}/bin/${bin.id}`;
          const url = await QRCode.toDataURL(scanUrl, {
            width: 200,
            margin: 2,
            color: {
              dark: '#0f172a',
              light: '#ffffff'
            }
          });
          urls[bin.id] = url;
        } catch (err) {
          console.error(`Error generating QR for ${bin.id}:`, err);
        }
      }
      setQrDataUrls(urls);
    };

    generateQrs();
  }, [bins]);

  const handleCreateBin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBinId || !newZone) return;

    setIsSubmitting(true);
    setAddError(null);
    setAddSuccess(null);

    try {
      const res = await fetch('/api/bins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newBinId.toUpperCase().trim(),
          locationZone: newZone,
          capacityLiters: newCapacity
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setAddError(data.error || 'Failed to create bin.');
      } else {
        setAddSuccess(`Bin '${data.bin.id}' created! QR Sticker is ready to print.`);
        setNewBinId('');
        onBinAdded();
      }
    } catch (err) {
      setAddError('Server error creating bin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintAll = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-2 py-4 sm:py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">QR Code Deployment Manager</h1>
            <span className="bg-slate-100 text-slate-800 text-xs px-2.5 py-0.5 rounded-md font-bold border border-slate-200">
              Sticker Generator
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Print high-resolution QR stickers to deploy crowdsourced sensors across campus
          </p>
        </div>

        <button
          onClick={handlePrintAll}
          className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-sm"
        >
          <Printer className="w-4 h-4" />
          <span>Print QR Sticker Sheet</span>
        </button>
      </div>

      {/* CREATE NEW BIN FORM */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
          <Plus className="w-4 h-4 text-emerald-600" />
          <span>Register New Campus Bin</span>
        </h2>

        {addSuccess && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{addSuccess}</span>
          </div>
        )}

        {addError && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-900 p-3 rounded-xl text-xs font-semibold">
            {addError}
          </div>
        )}

        <form onSubmit={handleCreateBin} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Bin QR ID (e.g. BIN-SCIENCE-02)</label>
            <input
              type="text"
              required
              value={newBinId}
              onChange={(e) => setNewBinId(e.target.value)}
              placeholder="BIN-SCIENCE-02"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 uppercase font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Campus Zone</label>
            <select
              value={newZone}
              onChange={(e) => setNewZone(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white font-medium"
            >
              <option value="Canteen">Canteen</option>
              <option value="Student Union">Student Union</option>
              <option value="Library North">Library North</option>
              <option value="Science Block">Science Block</option>
              <option value="Sports Complex">Sports Complex</option>
              <option value="Auditorium">Auditorium</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Capacity (Liters)</label>
            <input
              type="number"
              value={newCapacity}
              onChange={(e) => setNewCapacity(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white font-medium"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition shadow-sm"
            >
              {isSubmitting ? 'Registering...' : '+ Register & Generate QR'}
            </button>
          </div>
        </form>
      </div>

      {/* QR STICKERS GRID FOR PRINTING */}
      <div>
        <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
          <QrCode className="w-5 h-5 text-emerald-600" />
          <span>Campus QR Stickers ({bins.length})</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 print:grid-cols-2">
          {bins.map((bin) => {
            const qrUrl = qrDataUrls[bin.id];

            return (
              <div
                key={bin.id}
                className="bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col items-center text-center relative print:break-inside-avoid hover:border-slate-300 transition"
              >
                {/* Sticker Header */}
                <div className="flex items-center space-x-1 text-emerald-700 font-black text-xs uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>WasteFlow QR Signal</span>
                </div>

                {/* QR Code Image */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 my-1 shadow-inner">
                  {qrUrl ? (
                    <img src={qrUrl} alt={`QR Code for ${bin.id}`} className="w-36 h-36 mx-auto" />
                  ) : (
                    <div className="w-36 h-36 bg-slate-100 rounded animate-pulse" />
                  )}
                </div>

                {/* Sticker Instructions */}
                <p className="text-[11px] font-bold text-slate-800 mt-2">
                  Scan with smartphone camera to report overflowing bin
                </p>

                {/* Bin Info Badge */}
                <div className="mt-3 pt-2 border-t border-slate-100 w-full flex items-center justify-between text-xs">
                  <span className="font-mono font-black text-slate-950 text-xs bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {bin.id}
                  </span>
                  <span className="text-slate-600 font-semibold text-[11px]">
                    {bin.locationZone} ({bin.capacityLiters}L)
                  </span>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
