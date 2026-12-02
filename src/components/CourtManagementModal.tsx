import React, { useState } from 'react';
import { 
  Layers, 
  Clock, 
  MapPin, 
  CheckCircle, 
  AlertCircle, 
  Edit2, 
  Plus, 
  Sparkles,
  Shield,
  Activity
} from 'lucide-react';
import { Court, UITheme, User } from '../types';
import { formatIDR } from '../utils/formatters';

interface CourtManagementModalProps {
  courts: Court[];
  currentTheme: UITheme;
  currentUser: User;
  onUpdateCourt: (updatedCourt: Court) => void;
  onSelectCourtForBooking: (courtId: string) => void;
}

export const CourtManagementModal: React.FC<CourtManagementModalProps> = ({
  courts,
  currentTheme,
  currentUser,
  onUpdateCourt,
  onSelectCourtForBooking,
}) => {
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);
  const [regRate, setRegRate] = useState<number>(0);
  const [peakRate, setPeakRate] = useState<number>(0);
  const [status, setStatus] = useState<'available' | 'maintenance'>('available');

  const canEditCourts = currentUser.role === 'super_admin';

  const startEdit = (court: Court) => {
    setEditingCourt(court);
    setRegRate(court.hourlyRate);
    setPeakRate(court.peakHourlyRate);
    setStatus(court.status);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourt) return;
    const updated: Court = {
      ...editingCourt,
      hourlyRate: regRate,
      peakHourlyRate: peakRate,
      status,
    };
    onUpdateCourt(updated);
    setEditingCourt(null);
  };

  // Helper to render stylized SVG court schematic diagrams for zero broken image compliance
  const renderCourtSvg = (sportType: string) => {
    switch (sportType) {
      case 'futsal':
        return (
          <div className="w-full h-36 bg-gradient-to-br from-emerald-800 to-teal-950 rounded-xl relative overflow-hidden flex items-center justify-center p-3 border border-emerald-700/50">
            {/* Futsal court lines */}
            <div className="w-full h-full border-2 border-white/60 rounded relative flex items-center justify-center">
              <div className="w-0.5 h-full bg-white/60 absolute left-1/2 -translate-x-1/2" />
              <div className="w-16 h-16 rounded-full border-2 border-white/60" />
              <div className="w-8 h-16 border-2 border-white/60 border-l-0 absolute left-0" />
              <div className="w-8 h-16 border-2 border-white/60 border-r-0 absolute right-0" />
            </div>
            <div className="absolute top-2 left-3 bg-emerald-950/80 backdrop-blur-xs text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
              FUTSAL INDOOR
            </div>
          </div>
        );
      case 'badminton':
        return (
          <div className="w-full h-36 bg-gradient-to-br from-blue-900 to-indigo-950 rounded-xl relative overflow-hidden flex items-center justify-center p-3 border border-blue-700/50">
            {/* Badminton court lines */}
            <div className="w-full h-full border-2 border-white/70 rounded relative flex items-center justify-center">
              <div className="w-0.5 h-full bg-white/80 absolute left-1/2 -translate-x-1/2 shadow-xs" />
              <div className="w-full h-0.5 bg-white/40 absolute top-1/4" />
              <div className="w-full h-0.5 bg-white/40 absolute bottom-1/4" />
              <div className="w-1/2 h-full border-r border-white/50 absolute left-0" />
            </div>
            <div className="absolute top-2 left-3 bg-blue-950/80 backdrop-blur-xs text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-500/30">
              BADMINTON HALL BWF
            </div>
          </div>
        );
      case 'minisoccer':
        return (
          <div className="w-full h-36 bg-gradient-to-br from-green-900 to-emerald-950 rounded-xl relative overflow-hidden flex items-center justify-center p-3 border border-green-700/50">
            {/* Mini soccer turf stripes */}
            <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(90deg,#000_0,#000_20px,transparent_20px,transparent_40px)]" />
            <div className="w-full h-full border-2 border-white/70 rounded relative flex items-center justify-center z-10">
              <div className="w-0.5 h-full bg-white/70 absolute left-1/2 -translate-x-1/2" />
              <div className="w-18 h-18 rounded-full border-2 border-white/70" />
              <div className="w-12 h-20 border-2 border-white/70 border-l-0 absolute left-0" />
              <div className="w-12 h-20 border-2 border-white/70 border-r-0 absolute right-0" />
            </div>
            <div className="absolute top-2 left-3 bg-green-950/80 backdrop-blur-xs text-green-300 text-[10px] font-bold px-2 py-0.5 rounded border border-green-500/30 z-20">
              MINI SOCCER TURF FIFA
            </div>
          </div>
        );
      case 'tennis':
        return (
          <div className="w-full h-36 bg-gradient-to-br from-amber-900 via-orange-950 to-blue-950 rounded-xl relative overflow-hidden flex items-center justify-center p-3 border border-orange-700/50">
            {/* Tennis hardcourt lines */}
            <div className="w-full h-full border-2 border-white/70 rounded relative flex items-center justify-center">
              <div className="w-0.5 h-full bg-white absolute left-1/2 -translate-x-1/2 shadow-md" />
              <div className="w-3/4 h-3/4 border border-white/60 absolute" />
              <div className="w-3/4 h-0.5 bg-white/60 absolute" />
            </div>
            <div className="absolute top-2 left-3 bg-orange-950/80 backdrop-blur-xs text-orange-300 text-[10px] font-bold px-2 py-0.5 rounded border border-orange-500/30">
              TENNIS HARDCOURT
            </div>
          </div>
        );
      default:
        return (
          <div className="w-full h-36 bg-gradient-to-br from-purple-900 to-slate-950 rounded-xl relative overflow-hidden flex items-center justify-center p-3 border border-purple-700/50">
            <div className="w-full h-full border-2 border-white/60 rounded relative flex items-center justify-center">
              <div className="w-0.5 h-full bg-white/60 absolute left-1/2 -translate-x-1/2" />
              <div className="w-20 h-20 rounded-full border-2 border-white/60" />
              <div className="w-12 h-16 border-2 border-white/60 border-l-0 absolute left-0" />
              <div className="w-12 h-16 border-2 border-white/60 border-r-0 absolute right-0" />
            </div>
            <div className="absolute top-2 left-3 bg-purple-950/80 backdrop-blur-xs text-purple-300 text-[10px] font-bold px-2 py-0.5 rounded border border-purple-500/30">
              BASKETBALL INDOOR
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className={`p-4 rounded-xl border transition-all ${
        currentTheme.isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Katalog Fasilitas & Tarif Lapangan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Daftar seluruh gelanggang olahraga, tipe lantai, spesifikasi fasilitas, dan tarif sewa per jam.
            </p>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-emerald-500" />
            <span>Role: {currentUser.role} {canEditCourts ? '(Akses Edit Tarif)' : '(Mode Lihat)'}</span>
          </div>
        </div>
      </div>

      {/* Courts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courts.map((court) => {
          const isAvailable = court.status === 'available';

          return (
            <div
              key={court.id}
              className={`rounded-2xl border transition-all overflow-hidden flex flex-col justify-between ${
                currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              {/* Graphic Court Banner */}
              <div className="p-3 bg-slate-100 dark:bg-slate-950/60">
                {renderCourtSvg(court.sportType)}
              </div>

              {/* Court Details */}
              <div className="p-4 space-y-3 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {court.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {court.surfaceType}
                    </p>
                  </div>

                  <span className={`text-[11px] font-semibold flex items-center gap-1 ${
                    isAvailable ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    {isAvailable ? 'Aktif' : 'Maintenance'}
                  </span>
                </div>

                {/* Rates */}
                <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                  currentTheme.isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-200/80'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Tarif Siang (Reguler):</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                      {formatIDR(court.hourlyRate)} / jam
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Tarif Malam (Peak 18:00+):</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {formatIDR(court.peakHourlyRate)} / jam
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-200 dark:border-slate-700 text-[11px]">
                    <span className="text-slate-400">Jam Operasional:</span>
                    <span className="font-mono text-slate-600 dark:text-slate-400">
                      {court.openHour}:00 - {court.closeHour}:00 WIB
                    </span>
                  </div>
                </div>

                {/* Facility Tags (Zero-Pill clean typography per design constitution) */}
                <div>
                  <div className="text-[11px] font-medium text-slate-400 mb-1">Fasilitas Termasuk:</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {court.facilities.join(' · ')}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                {canEditCourts ? (
                  <button
                    onClick={() => startEdit(court)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Ubah Tarif</span>
                  </button>
                ) : (
                  <div className="text-[11px] text-slate-400">Terdaftar di PostgreSQL</div>
                )}

                <button
                  onClick={() => onSelectCourtForBooking(court.id)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-2xs transition-all ${currentTheme.primary}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Pesan Lapangan</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Court Tariff Modal */}
      {editingCourt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className={`relative w-full max-w-md rounded-2xl border shadow-2xl p-6 transition-all ${
            currentTheme.isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <h3 className="text-base font-bold mb-1">
              Ubah Tarif: {editingCourt.name}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Perubahan tarif akan disimpan ke skema PostgreSQL Neon DB.
            </p>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Tarif Reguler Siang (Rp / Jam)
                </label>
                <input
                  type="number"
                  step="5000"
                  min="10000"
                  value={regRate}
                  onChange={(e) => setRegRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Tarif Malam / Peak Hour (Rp / Jam)
                </label>
                <input
                  type="number"
                  step="5000"
                  min="10000"
                  value={peakRate}
                  onChange={(e) => setPeakRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Status Kesiapan Lapangan
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'available' | 'maintenance')}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                >
                  <option value="available">Aktif & Siap Disewa</option>
                  <option value="maintenance">Dalam Perawatan / Maintenance</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCourt(null)}
                  className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs font-semibold rounded-lg text-white ${currentTheme.primary}`}
                >
                  Simpan Tarif
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
