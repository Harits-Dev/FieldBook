import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  MessageSquare, 
  Receipt, 
  Plus, 
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ExternalLink,
  CalendarPlus
} from 'lucide-react';
import { Booking, Court, PaymentStatus, BookingStatus, UITheme, User } from '../types';
import { formatIDR, formatIndoDate, formatShortDate, generateWhatsAppMessage } from '../utils/formatters';
import { downloadICSFile } from '../utils/calendar';

interface BookingTableProps {
  bookings: Booking[];
  courts: Court[];
  currentTheme: UITheme;
  currentUser: User;
  onEditBooking: (booking: Booking) => void;
  onDeleteBooking: (booking: Booking) => void;
  onViewInvoice: (booking: Booking) => void;
  onNewBooking: () => void;
  onOpenExportModal: () => void;
}

export const BookingTable: React.FC<BookingTableProps> = ({
  bookings,
  courts,
  currentTheme,
  currentUser,
  onEditBooking,
  onDeleteBooking,
  onViewInvoice,
  onNewBooking,
  onOpenExportModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourtFilter, setSelectedCourtFilter] = useState('ALL');
  const [selectedPaymentFilter, setSelectedPaymentFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  const courtMap = new Map<string, Court>();
  courts.forEach((c) => courtMap.set(c.id, c));

  // Filter Bookings
  const filteredBookings = bookings.filter((b) => {
    // Search query matches customer name, ID, phone, or email
    const query = searchQuery.toLowerCase().trim();
    if (query) {
      const matchName = b.customerName.toLowerCase().includes(query);
      const matchId = b.id.toLowerCase().includes(query);
      const matchPhone = b.customerPhone.includes(query);
      const matchEmail = b.customerEmail.toLowerCase().includes(query);
      if (!matchName && !matchId && !matchPhone && !matchEmail) return false;
    }

    if (selectedCourtFilter !== 'ALL' && b.courtId !== selectedCourtFilter) {
      return false;
    }

    if (selectedPaymentFilter !== 'ALL' && b.paymentStatus !== selectedPaymentFilter) {
      return false;
    }

    if (selectedStatusFilter !== 'ALL' && b.bookingStatus !== selectedStatusFilter) {
      return false;
    }

    return true;
  });

  // Sort descending by date and time
  filteredBookings.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.startTime.localeCompare(b.startTime);
  });

  const canDelete = currentUser.role === 'super_admin' || currentUser.role === 'staff_operator';

  return (
    <div className="space-y-4">
      {/* Top Filter and Search Bar */}
      <div className={`p-4 rounded-xl border transition-all ${
        currentTheme.isDark
          ? 'bg-slate-900/70 border-slate-800'
          : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama pemesan, no WA, atau ID Booking..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                currentTheme.isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-200 placeholder-slate-500 focus:border-cyan-500'
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-800'
              }`}
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenExportModal}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                currentTheme.isDark
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export Excel</span>
            </button>

            <button
              onClick={onNewBooking}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shadow-xs transition-all ${currentTheme.primary}`}
            >
              <Plus className="w-4 h-4" />
              <span>Input Booking</span>
            </button>
          </div>
        </div>

        {/* Secondary Filter Dropdowns */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 font-medium">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>

          {/* Court Filter */}
          <select
            value={selectedCourtFilter}
            onChange={(e) => setSelectedCourtFilter(e.target.value)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs bg-transparent focus:outline-hidden ${
              currentTheme.isDark ? 'border-slate-700 text-slate-200 bg-slate-800' : 'border-slate-200 text-slate-700 bg-white'
            }`}
          >
            <option value="ALL">Semua Lapangan ({courts.length})</option>
            {courts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Payment Status Filter */}
          <select
            value={selectedPaymentFilter}
            onChange={(e) => setSelectedPaymentFilter(e.target.value)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs bg-transparent focus:outline-hidden ${
              currentTheme.isDark ? 'border-slate-700 text-slate-200 bg-slate-800' : 'border-slate-200 text-slate-700 bg-white'
            }`}
          >
            <option value="ALL">Semua Status Bayar</option>
            <option value="PAID">Lunas (PAID)</option>
            <option value="DP">Uang Muka (DP)</option>
            <option value="UNPAID">Belum Bayar (UNPAID)</option>
          </select>

          {/* Booking Status Filter */}
          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs bg-transparent focus:outline-hidden ${
              currentTheme.isDark ? 'border-slate-700 text-slate-200 bg-slate-800' : 'border-slate-200 text-slate-700 bg-white'
            }`}
          >
            <option value="ALL">Semua Status Booking</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          {/* Reset filter shortcut if active */}
          {(searchQuery || selectedCourtFilter !== 'ALL' || selectedPaymentFilter !== 'ALL' || selectedStatusFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCourtFilter('ALL');
                setSelectedPaymentFilter('ALL');
                setSelectedStatusFilter('ALL');
              }}
              className="text-xs text-rose-500 hover:text-rose-600 underline font-medium ml-auto"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Main Table Container */}
      <div className={`rounded-xl border overflow-hidden transition-all ${
        currentTheme.isDark
          ? 'bg-slate-900/60 border-slate-800'
          : 'bg-white border-slate-200 shadow-xs'
      }`}>
        {/* DESKTOP TABLE VIEW (hidden on mobile, visible on md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={`border-b text-[11px] font-semibold uppercase tracking-wider ${
                currentTheme.isDark 
                  ? 'bg-slate-800/40 border-slate-800 text-slate-400' 
                  : 'bg-slate-50/80 border-slate-200 text-slate-500'
              }`}>
                <th className="py-3 px-4">ID Booking</th>
                <th className="py-3 px-4">Pelanggan / Kontak</th>
                <th className="py-3 px-4">Jadwal Main</th>
                <th className="py-3 px-4">Lapangan</th>
                <th className="py-3 px-4 text-right">Total Biaya</th>
                <th className="py-3 px-4">Status Bayar</th>
                <th className="py-3 px-4">Status Booking</th>
                <th className="py-3 px-4 text-center">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      Tidak ada data booking yang sesuai
                    </p>
                    <p className="text-xs mt-1">Coba sesuaikan kata kunci pencarian atau reset filter</p>
                    <button
                      onClick={onNewBooking}
                      className={`mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${currentTheme.primary}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Input Booking Baru
                    </button>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const court = courtMap.get(b.courtId);
                  const isPaid = b.paymentStatus === 'PAID';
                  const isDp = b.paymentStatus === 'DP';
                  const isUnpaid = b.paymentStatus === 'UNPAID';
                  const waUrl = generateWhatsAppMessage(b, court);

                  return (
                    <tr 
                      key={b.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                        b.bookingStatus === 'CANCELLED' ? 'opacity-60 bg-slate-50/40 dark:bg-slate-900/40' : ''
                      }`}
                    >
                      {/* ID Booking */}
                      <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                        {b.id}
                        {b.notes && (
                          <span className="block text-[10px] text-slate-400 font-sans font-normal truncate max-w-[140px] mt-0.5">
                            {b.notes}
                          </span>
                        )}
                      </td>

                      {/* Customer & Phone */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {b.customerName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <span>{b.customerPhone}</span>
                          {b.customerEmail && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate max-w-[120px] font-sans">{b.customerEmail}</span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Schedule (Date & Hours) */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {formatShortDate(b.date)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{b.startTime} - {b.endTime} ({b.durationHours}j)</span>
                        </div>
                      </td>

                      {/* Court */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {court ? court.name : b.courtId}
                        </div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                          {court ? court.sportType : 'Sport'}
                        </div>
                      </td>

                      {/* Total Price & DP */}
                      <td className="py-3 px-4 text-right">
                        <div className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                          {formatIDR(b.totalPrice)}
                        </div>
                        {isDp && (
                          <div className="text-[10px] text-amber-600 font-mono tabular-nums mt-0.5">
                            DP: {formatIDR(b.dpAmount)} (Sisa: {formatIDR(b.remainingAmount)})
                          </div>
                        )}
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {b.paymentMethod.replace('_', ' ')}
                        </div>
                      </td>

                      {/* Payment Status */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          {isPaid && (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Lunas
                            </span>
                          )}
                          {isDp && (
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                              <Clock className="w-3.5 h-3.5" />
                              DP Masuk
                            </span>
                          )}
                          {isUnpaid && (
                            <span className="inline-flex items-center gap-1 font-semibold text-rose-500">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Belum Bayar
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Booking Status */}
                      <td className="py-3 px-4">
                        <span className={`font-medium ${
                          b.bookingStatus === 'CONFIRMED' ? 'text-indigo-600 dark:text-indigo-400' :
                          b.bookingStatus === 'COMPLETED' ? 'text-emerald-600 dark:text-emerald-400' :
                          b.bookingStatus === 'CANCELLED' ? 'text-slate-400 line-through' :
                          'text-amber-500'
                        }`}>
                          {b.bookingStatus}
                        </span>
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-emerald-600 transition-colors"
                            title="Kirim Konfirmasi via WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>

                          <button
                            onClick={() => onViewInvoice(b)}
                            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                            title="Lihat Kuitansi / Struk Digital"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => downloadICSFile(b, court)}
                            className="p-1.5 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
                            title="Unduh file .ics"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => onEditBooking(b)}
                            className="p-1.5 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/50 text-blue-600 transition-colors"
                            title="Edit Data Reservasi"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {canDelete && (
                            <button
                              onClick={() => onDeleteBooking(b)}
                              className="p-1.5 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600 transition-colors"
                              title="Hapus Reservasi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARD VIEW (visible on mobile only, hidden on md+) */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
          {filteredBookings.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-400">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Tidak ada data booking yang sesuai
              </p>
              <p className="text-xs mt-1">Coba sesuaikan kata kunci pencarian</p>
              <button
                onClick={onNewBooking}
                className={`mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${currentTheme.primary}`}
              >
                <Plus className="w-3.5 h-3.5" />
                Input Booking Baru
              </button>
            </div>
          ) : (
            filteredBookings.map((b) => {
              const court = courtMap.get(b.courtId);
              const isPaid = b.paymentStatus === 'PAID';
              const isDp = b.paymentStatus === 'DP';
              const isUnpaid = b.paymentStatus === 'UNPAID';
              const waUrl = generateWhatsAppMessage(b, court);

              return (
                <div 
                  key={b.id} 
                  className={`p-4 space-y-3 transition-colors ${
                    b.bookingStatus === 'CANCELLED' ? 'opacity-60 bg-slate-50/50 dark:bg-slate-900/30' : ''
                  }`}
                >
                  {/* Card Header: ID + Badges */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-100">
                        {b.id}
                      </span>
                      <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                        b.bookingStatus === 'CONFIRMED' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' :
                        b.bookingStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' :
                        b.bookingStatus === 'CANCELLED' ? 'bg-slate-200 text-slate-600 line-through dark:bg-slate-800 dark:text-slate-400' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {b.bookingStatus}
                      </span>
                    </div>

                    {/* Payment Status */}
                    <div className="text-xs">
                      {isPaid && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Lunas
                        </span>
                      )}
                      {isDp && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                          <Clock className="w-3.5 h-3.5" /> DP Masuk
                        </span>
                      )}
                      {isUnpaid && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-500">
                          <AlertTriangle className="w-3.5 h-3.5" /> Belum Bayar
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Customer & Court info */}
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {b.customerName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                      <span>{b.customerPhone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans font-medium text-slate-700 dark:text-slate-300">
                        {court ? court.name : b.courtId}
                      </span>
                    </div>
                  </div>

                  {/* Schedule & Price Row */}
                  <div className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl">
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{formatShortDate(b.date)} ({b.startTime} - {b.endTime})</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {formatIDR(b.totalPrice)}
                      </span>
                      {isDp && (
                        <div className="text-[10px] text-amber-600 font-mono">
                          DP: {formatIDR(b.dpAmount)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mobile Actions Toolbar */}
                  <div className="flex items-center justify-between pt-1 gap-1.5">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-xs font-semibold flex items-center justify-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      onClick={() => onViewInvoice(b)}
                      className="py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      title="Lihat Kuitansi"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Kuitansi</span>
                    </button>

                    <button
                      onClick={() => downloadICSFile(b, court)}
                      className="p-2 rounded-lg border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer"
                      title="Unduh Kalender .ics"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onEditBooking(b)}
                      className="p-2 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                      title="Edit Reservasi"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {canDelete && (
                      <button
                        onClick={() => onDeleteBooking(b)}
                        className="p-2 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Hapus Reservasi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Table Footer with Summary Count */}
        <div className={`p-3 px-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 ${
          currentTheme.isDark ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50/50 border-slate-200'
        }`}>
          <div>
            Menampilkan <strong className="text-slate-800 dark:text-slate-200 font-mono tabular-nums">{filteredBookings.length}</strong> dari <strong className="text-slate-800 dark:text-slate-200 font-mono tabular-nums">{bookings.length}</strong> total data reservasi
          </div>
          <div className="flex items-center gap-3">
            <span>Server: PostgreSQL 16 (Port 5432)</span>
            <span aria-hidden="true">·</span>
            <span>JWT Session Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
};
