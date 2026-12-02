import React from 'react';
import { 
  TrendingUp, 
  CalendarCheck, 
  Clock, 
  Activity, 
  ArrowUpRight, 
  FileSpreadsheet,
  Plus
} from 'lucide-react';
import { Booking, Court, UITheme } from '../types';
import { formatIDR } from '../utils/formatters';

interface DashboardStatsProps {
  bookings: Booking[];
  courts: Court[];
  currentTheme: UITheme;
  onOpenExportModal: () => void;
  onNewBooking: () => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  bookings,
  courts,
  currentTheme,
  onOpenExportModal,
  onNewBooking,
}) => {
  const today = new Date().toISOString().slice(0, 10);

  // 1. Calculate metrics
  const activeBookings = bookings.filter((b) => b.bookingStatus !== 'CANCELLED');
  const todayBookings = activeBookings.filter((b) => b.date === today);

  // Realized revenue (paid in full + paid DP)
  const totalRealizedRevenue = activeBookings.reduce((sum, b) => {
    if (b.paymentStatus === 'PAID') return sum + b.totalPrice;
    if (b.paymentStatus === 'DP') return sum + b.dpAmount;
    return sum;
  }, 0);

  const totalHoursUsed = activeBookings.reduce((sum, b) => sum + b.durationHours, 0);

  // Estimate occupancy rate (total booked hours today / total operational capacity today)
  const totalCapacityHoursToday = courts.reduce((sum, c) => sum + (c.closeHour - c.openHour), 0);
  const todayBookedHours = todayBookings.reduce((sum, b) => sum + b.durationHours, 0);
  const occupancyRate = totalCapacityHoursToday > 0 
    ? Math.min(100, Math.round((todayBookedHours / totalCapacityHoursToday) * 100))
    : 0;

  return (
    <div className="space-y-4">
      {/* Top Banner & Quick Actions */}
      <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
        currentTheme.isDark
          ? 'bg-slate-900/80 border-slate-800'
          : 'bg-white border-slate-200/80 shadow-xs'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-400 font-medium">
              <span>Sistem Manajemen Gelanggang</span>
              <span aria-hidden="true">·</span>
              <span className="hidden sm:inline">PostgreSQL Engine (Port 5432)</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-emerald-500 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Live Sync
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
              FieldBook Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kelola jadwal sewa, status pembayaran DP, cetak kuitansi, dan export laporan pembukuan.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              onClick={onOpenExportModal}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                currentTheme.isDark
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Export Excel</span>
            </button>

            <button
              onClick={onNewBooking}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold shadow-xs transition-all ${currentTheme.primary}`}
            >
              <Plus className="w-4 h-4" />
              <span>Input Booking</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI 4-Column Grid: 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        
        {/* Card 1: Total Omzet */}
        <div className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
          currentTheme.isDark
            ? 'bg-slate-900/60 border-slate-800'
            : 'bg-white border-slate-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-[11px] sm:text-xs">Pendapatan</span>
            <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-base sm:text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 truncate">
              {formatIDR(totalRealizedRevenue)}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
            <span className="text-emerald-600 font-semibold flex items-center shrink-0">
              <ArrowUpRight className="w-3 h-3" />
            </span>
            <span className="truncate">{activeBookings.length} reservasi</span>
          </div>
        </div>

        {/* Card 2: Jadwal Hari Ini */}
        <div className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
          currentTheme.isDark
            ? 'bg-slate-900/60 border-slate-800'
            : 'bg-white border-slate-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-[11px] sm:text-xs">Hari Ini</span>
            <CalendarCheck className="w-4 h-4 text-blue-500 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {todayBookings.length}
            </span>
            <span className="text-[11px] sm:text-xs text-slate-400">sesi</span>
          </div>
          <div className="mt-1 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
            <span>{todayBookedHours} jam sewa</span>
          </div>
        </div>

        {/* Card 3: Total Jam Lapangan */}
        <div className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
          currentTheme.isDark
            ? 'bg-slate-900/60 border-slate-800'
            : 'bg-white border-slate-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-[11px] sm:text-xs">Jam Sewa</span>
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {totalHoursUsed}
            </span>
            <span className="text-[11px] sm:text-xs text-slate-400">Jam Total</span>
          </div>
          <div className="mt-1 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
            <span>Rata-rata {activeBookings.length > 0 ? (totalHoursUsed / activeBookings.length).toFixed(1) : 0}j/booking</span>
          </div>
        </div>

        {/* Card 4: Okupansi Lapangan */}
        <div className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
          currentTheme.isDark
            ? 'bg-slate-900/60 border-slate-800'
            : 'bg-white border-slate-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-[11px] sm:text-xs">Okupansi</span>
            <Activity className="w-4 h-4 text-purple-500 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {occupancyRate}%
            </span>
            <span className="text-[11px] sm:text-xs text-slate-400">kapasitas</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${occupancyRate}%` }}
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
