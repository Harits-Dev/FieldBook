import React from 'react';
import { 
  X, 
  Printer, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  QrCode,
  ShieldCheck,
  Building2,
  CalendarPlus,
  Download,
  Calendar
} from 'lucide-react';
import { Booking, Court, UITheme } from '../types';
import { formatIDR, formatIndoDate, generateWhatsAppMessage } from '../utils/formatters';
import { downloadICSFile, getGoogleCalendarUrl } from '../utils/calendar';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  court: Court | undefined;
  currentTheme: UITheme;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  booking,
  court,
  currentTheme,
}) => {
  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const isPaid = booking.paymentStatus === 'PAID';
  const isDp = booking.paymentStatus === 'DP';
  const isUnpaid = booking.paymentStatus === 'UNPAID';
  const waUrl = generateWhatsAppMessage(booking, court);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className={`relative w-full max-w-xl rounded-2xl border shadow-2xl transition-all my-8 overflow-hidden print:m-0 print:border-none print:shadow-none ${
        currentTheme.isDark
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Modal Top Actions (Hidden in Print) */}
        <div className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between print:hidden">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Kuitansi & Bukti Reservasi Digital
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            <button
              onClick={() => downloadICSFile(booking, court)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 transition-colors cursor-pointer"
              title="Unduh file .ics untuk Apple Calendar, Outlook, atau Android"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh .ics</span>
            </button>
            <a
              href={getGoogleCalendarUrl(booking, court)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-blue-700 dark:text-blue-300 transition-colors"
              title="Simpan langsung ke Google Calendar"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Google Cal</span>
            </a>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / PDF</span>
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Kirim ke WA</span>
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Ticket Receipt Content */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Brand Header & Receipt Title */}
          <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center font-black text-sm">
                  FB
                </div>
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  FieldBook Arena
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Pusat Gelanggang & Reservasi Olahraga Terpadu
              </p>
              <p className="text-[11px] text-slate-400">
                Jl. Stadion Utama No. 88 · Telp: (021) 7890-1234
              </p>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Kuitansi Pembayaran
              </div>
              <div className="font-mono font-bold text-base text-slate-900 dark:text-slate-100 mt-0.5">
                {booking.id}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Tgl Transaksi: {new Date(booking.createdAt).toLocaleDateString('id-ID')}
              </div>
            </div>
          </div>

          {/* Payment Status Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            isPaid 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300' 
              : isDp
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300'
          }`}>
            <div className="flex items-center gap-2.5">
              {isPaid ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> :
               isDp ? <Clock className="w-5 h-5 text-amber-600" /> :
               <AlertTriangle className="w-5 h-5 text-rose-600" />}
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider">
                  Status Pembayaran:
                </div>
                <div className="text-base font-bold">
                  {isPaid ? 'LUNAS (PAID FULL)' : isDp ? 'UANG MUKA (DP DITERIMA)' : 'BELUM BAYAR (UNPAID)'}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs opacity-75">Metode Bayar:</div>
              <div className="font-bold text-xs font-mono">{booking.paymentMethod.replace('_', ' ')}</div>
            </div>
          </div>

          {/* Customer & Court Breakdown */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-slate-400 font-medium">Informasi Pemesan:</div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm mt-0.5">
                {booking.customerName}
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400 mt-0.5">
                {booking.customerPhone}
              </div>
              {booking.customerEmail && (
                <div className="text-slate-500 mt-0.5">{booking.customerEmail}</div>
              )}
            </div>

            <div className="text-right">
              <div className="text-slate-400 font-medium">Detail Fasilitas Lapangan:</div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm mt-0.5">
                {court ? court.name : booking.courtId}
              </div>
              <div className="text-slate-500 mt-0.5">
                {court ? court.surfaceType : 'Lapangan Standar'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 uppercase tracking-wide">
                Cabang: {court ? court.sportType : 'Sport'}
              </div>
            </div>
          </div>

          {/* Schedule Highlight Box */}
          <div className={`p-4 rounded-xl border text-xs space-y-1 ${
            currentTheme.isDark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Tanggal Sewa:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{formatIndoDate(booking.date)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Jam Main (Durasi):</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {booking.startTime} - {booking.endTime} WIB ({booking.durationHours} Jam)
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Tarif per Jam:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">{formatIDR(booking.pricePerHour)} / jam</span>
            </div>
            {booking.notes && (
              <div className="flex justify-between items-start pt-1 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Catatan Pemesan:</span>
                <span className="text-slate-700 dark:text-slate-300 italic text-right max-w-xs">{booking.notes}</span>
              </div>
            )}
          </div>

          {/* Pricing Ledger Table */}
          <div className="border-t border-b border-slate-200 dark:border-slate-800 py-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Subtotal Sewa Lapangan</span>
              <span className="font-mono tabular-nums">{formatIDR(booking.totalPrice)}</span>
            </div>
            {isDp && (
              <>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                  <span>Uang Muka (DP) Masuk</span>
                  <span className="font-mono tabular-nums">-{formatIDR(booking.dpAmount)}</span>
                </div>
                <div className="flex justify-between text-amber-600 dark:text-amber-400 font-bold">
                  <span>Sisa Pelunasan di Lokasi</span>
                  <span className="font-mono tabular-nums">{formatIDR(booking.remainingAmount)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-slate-100 pt-1 border-t border-slate-100 dark:border-slate-800">
              <span>Total Tagihan Kontrak</span>
              <span className="font-mono tabular-nums">{formatIDR(booking.totalPrice)}</span>
            </div>
          </div>

          {/* Verification Barcode & Terms */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="space-y-1 text-[10px] text-slate-400 max-w-sm">
              <p className="font-semibold text-slate-500 dark:text-slate-400">Ketentuan Lapangan:</p>
              <p>• Wajib mengenakan sepatu olahraga sesuai jenis lapangan (non-marking sol karet).</p>
              <p>• Harap hadir 10 menit sebelum waktu bermain dimulai.</p>
              <p>• Tunjukkan kuitansi digital ini kepada petugas resepsionis di lokasi.</p>
            </div>

            <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-center shrink-0">
              <div className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">Verifikasi Check-in</div>
              <div className="w-16 h-16 flex items-center justify-center text-slate-800 dark:text-slate-200 my-1">
                <QrCode className="w-14 h-14" />
              </div>
              <div className="font-mono text-[10px] font-bold text-slate-700 dark:text-slate-300">{booking.id}</div>
            </div>
          </div>

        </div>

        {/* Footer in Modal (Hidden in Print) */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between print:hidden text-xs">
          <div className="text-slate-400">
            FieldBook Smart Ticket Engine v2.4
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
