import React from 'react';
import { AlertTriangle, Trash2, X, Ban } from 'lucide-react';
import { Booking, Court, UITheme } from '../types';
import { formatIDR, formatIndoDate } from '../utils/formatters';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  courts: Court[];
  onConfirmDelete: (bookingId: string) => void;
  onCancelBookingOnly: (bookingId: string) => void;
  currentTheme: UITheme;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  booking,
  courts,
  onConfirmDelete,
  onCancelBookingOnly,
  currentTheme,
}) => {
  if (!isOpen || !booking) return null;

  const court = courts.find((c) => c.id === booking.courtId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className={`relative w-full max-w-md rounded-2xl border shadow-2xl p-6 transition-all ${
        currentTheme.isDark
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header Icon */}
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="text-center">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Hapus Reservasi Booking?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Data booking dengan ID <strong className="font-mono text-slate-800 dark:text-slate-200">{booking.id}</strong> akan diproses.
          </p>
        </div>

        {/* Booking Snapshot */}
        <div className={`mt-4 p-3.5 rounded-xl border text-xs space-y-1.5 ${
          currentTheme.isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex justify-between">
            <span className="text-slate-400">Pemesan:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{booking.customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Lapangan:</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">{court ? court.name : booking.courtId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Jadwal:</span>
            <span className="font-mono text-slate-800 dark:text-slate-200">{formatIndoDate(booking.date)} ({booking.startTime} - {booking.endTime})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Total Biaya:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatIDR(booking.totalPrice)}</span>
          </div>
        </div>

        {/* Action Choice Buttons */}
        <div className="mt-5 space-y-2">
          <button
            onClick={() => onConfirmDelete(booking.id)}
            className="w-full py-2.5 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Permanen dari Database</span>
          </button>

          <button
            onClick={() => onCancelBookingOnly(booking.id)}
            className={`w-full py-2 px-4 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${
              currentTheme.isDark
                ? 'border-slate-700 bg-slate-800/60 hover:bg-slate-800 text-slate-300'
                : 'border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Ban className="w-3.5 h-3.5 text-amber-500" />
            <span>Batalkan Saja (Simpan Riwayat Cancel)</span>
          </button>

          <button
            onClick={onClose}
            className="w-full py-2 px-4 rounded-lg text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            Batal & Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
