import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  X, 
  Calendar, 
  Check, 
  Download, 
  Filter, 
  FileCheck,
  Building,
  CreditCard
} from 'lucide-react';
import { Booking, Court, UITheme } from '../types';
import { exportBookingsToExcel, ExcelExportOptions } from '../utils/excelExport';
import { formatIndoDate, formatIDR } from '../utils/formatters';

interface ExcelExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  courts: Court[];
  currentTheme: UITheme;
}

export const ExcelExportModal: React.FC<ExcelExportModalProps> = ({
  isOpen,
  onClose,
  bookings,
  courts,
  currentTheme,
}) => {
  // Preset calculations
  const todayStr = new Date().toISOString().slice(0, 10);
  
  // First day of current month
  const firstDayMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  // Last day of current month
  const lastDayMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(firstDayMonth);
  const [endDate, setEndDate] = useState(lastDayMonth);
  const [selectedCourtId, setSelectedCourtId] = useState('ALL');
  const [paymentStatus, setPaymentStatus] = useState('ALL');
  const [bookingStatus, setBookingStatus] = useState('ALL');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  // Filter preview count
  const matchingBookings = bookings.filter((b) => {
    if (startDate && b.date < startDate) return false;
    if (endDate && b.date > endDate) return false;
    if (selectedCourtId !== 'ALL' && b.courtId !== selectedCourtId) return false;
    if (paymentStatus !== 'ALL' && b.paymentStatus !== paymentStatus) return false;
    if (bookingStatus !== 'ALL' && b.bookingStatus !== bookingStatus) return false;
    return true;
  });

  const matchingRevenue = matchingBookings.reduce((sum, b) => {
    if (b.paymentStatus === 'PAID') return sum + b.totalPrice;
    if (b.paymentStatus === 'DP') return sum + b.dpAmount;
    return sum;
  }, 0);

  const handleExport = () => {
    const opts: ExcelExportOptions = {
      startDate,
      endDate,
      courtId: selectedCourtId,
      paymentStatus,
      bookingStatus,
      reportTitle: 'LAPORAN TRANSAKSI BOOKING FIELDBOOK',
    };

    const res = exportBookingsToExcel(bookings, courts, opts);
    if (res.success) {
      setDownloadSuccess(`File berhasil di-generate: ${res.filename} (${res.count} data)`);
      setTimeout(() => {
        setDownloadSuccess(null);
      }, 4000);
    }
  };

  const setPreset = (type: 'thisMonth' | 'all' | 'today') => {
    if (type === 'thisMonth') {
      setStartDate(firstDayMonth);
      setEndDate(lastDayMonth);
    } else if (type === 'today') {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (type === 'all') {
      setStartDate('');
      setEndDate('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className={`relative w-full max-w-lg rounded-2xl border shadow-2xl transition-all overflow-hidden ${
        currentTheme.isDark
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Export Laporan ke Excel (.xlsx)
              </h3>
              <p className="text-[11px] text-slate-400">
                Unduh file spreadsheet lengkap dengan 2 worksheet & rekap keuangan
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          {downloadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <FileCheck className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{downloadSuccess}</span>
            </div>
          )}

          {/* Quick Date Range Preset Buttons */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Pilihan Cepat Periode
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreset('thisMonth')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Bulan Ini
              </button>
              <button
                type="button"
                onClick={() => setPreset('today')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => setPreset('all')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Semua Periode
              </button>
            </div>
          </div>

          {/* Custom Date Range Inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dari Tanggal
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                  currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Sampai Tanggal
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                  currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Court Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Filter Lapangan
            </label>
            <select
              value={selectedCourtId}
              onChange={(e) => setSelectedCourtId(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <option value="ALL">Semua Lapangan Olahraga ({courts.length})</option>
              {courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.sportType.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Payment & Booking Status Filters */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Status Pembayaran
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                  currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <option value="ALL">Semua Status Bayar</option>
                <option value="PAID">Lunas (PAID)</option>
                <option value="DP">Uang Muka (DP)</option>
                <option value="UNPAID">Belum Bayar (UNPAID)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Status Booking
              </label>
              <select
                value={bookingStatus}
                onChange={(e) => setBookingStatus(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                  currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <option value="ALL">Semua Status Reservasi</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="PENDING">PENDING</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          {/* Live Records Preview Card */}
          <div className={`p-4 rounded-xl border flex items-center justify-between text-xs ${
            currentTheme.isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div>
              <div className="text-slate-400">Hasil Filter Ditemukan:</div>
              <div className="font-bold text-base text-slate-800 dark:text-slate-100 font-mono tabular-nums">
                {matchingBookings.length} Reservasi
              </div>
            </div>
            <div className="text-right">
              <div className="text-slate-400">Total Omzet Realisasi:</div>
              <div className="font-bold text-base text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {formatIDR(matchingRevenue)}
              </div>
            </div>
          </div>

          {/* Worksheet preview notes */}
          <div className="text-[11px] text-slate-400 space-y-1">
            <p>File Excel yang diunduh mencakup 2 lembar kerja:</p>
            <p>1. <strong>Data Transaksi Booking</strong>: Rincian baris per pemesan, tarif, status bayar & kontak.</p>
            <p>2. <strong>Rekapitulasi Lapangan</strong>: Akumulasi jam sewa dan total omzet masing-masing lapangan.</p>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
          >
            Tutup
          </button>
          
          <button
            onClick={handleExport}
            disabled={matchingBookings.length === 0}
            className={`px-5 py-2 text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-2 ${
              matchingBookings.length === 0
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed dark:bg-slate-800'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Unduh Laporan Excel (.xlsx)</span>
          </button>
        </div>

      </div>
    </div>
  );
};
