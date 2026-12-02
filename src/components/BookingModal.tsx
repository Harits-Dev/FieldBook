import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  DollarSign, 
  User as UserIcon, 
  Phone, 
  Mail, 
  FileText, 
  AlertTriangle, 
  CheckCircle,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import { Booking, Court, PaymentMethod, PaymentStatus, BookingStatus, UITheme } from '../types';
import { calculateEndTime, isSlotConflicting, parseHour } from '../utils/storage';
import { formatIDR, formatIndoDate } from '../utils/formatters';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (bookingData: Partial<Booking>) => void;
  courts: Court[];
  allBookings: Booking[];
  editingBooking?: Booking | null;
  initialCourtId?: string;
  initialDate?: string;
  initialStartTime?: string;
  currentTheme: UITheme;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  courts,
  allBookings,
  editingBooking,
  initialCourtId,
  initialDate,
  initialStartTime,
  currentTheme,
}) => {
  const isEditMode = Boolean(editingBooking);

  // Form State
  const [courtId, setCourtId] = useState<string>(courts[0]?.id || '');
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState<string>('19:00');
  const [durationHours, setDurationHours] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('PAID');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>('CONFIRMED');
  const [notes, setNotes] = useState<string>('');
  const [customDpAmount, setCustomDpAmount] = useState<number>(0);

  // Validation state
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Populate form on open or when initial values change
  useEffect(() => {
    if (editingBooking) {
      setCourtId(editingBooking.courtId);
      setDate(editingBooking.date);
      setStartTime(editingBooking.startTime);
      setDurationHours(editingBooking.durationHours);
      setCustomerName(editingBooking.customerName);
      setCustomerPhone(editingBooking.customerPhone);
      setCustomerEmail(editingBooking.customerEmail || '');
      setPaymentStatus(editingBooking.paymentStatus);
      setPaymentMethod(editingBooking.paymentMethod);
      setBookingStatus(editingBooking.bookingStatus);
      setNotes(editingBooking.notes || '');
      setCustomDpAmount(editingBooking.dpAmount);
    } else {
      setCourtId(initialCourtId || courts[0]?.id || '');
      setDate(initialDate || new Date().toISOString().slice(0, 10));
      setStartTime(initialStartTime || '19:00');
      setDurationHours(1);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setPaymentStatus('PAID');
      setPaymentMethod('QRIS');
      setBookingStatus('CONFIRMED');
      setNotes('');
      setCustomDpAmount(0);
    }
    setConflictWarning(null);
    setFormError(null);
  }, [editingBooking, initialCourtId, initialDate, initialStartTime, isOpen]);

  // Selected Court object
  const selectedCourt = courts.find((c) => c.id === courtId) || courts[0];

  // Auto calculate end time
  const calculatedEndTime = calculateEndTime(startTime, durationHours);

  // Auto calculate total price based on peak/off-peak rate
  const startHour = parseHour(startTime);
  const isPeakHour = startHour >= 18;
  const currentRate = selectedCourt ? (isPeakHour ? selectedCourt.peakHourlyRate : selectedCourt.hourlyRate) : 100000;
  const calculatedTotalPrice = currentRate * durationHours;

  // Calculate DP & Remaining Amount
  let dpAmount = 0;
  let remainingAmount = 0;

  if (paymentStatus === 'PAID') {
    dpAmount = calculatedTotalPrice;
    remainingAmount = 0;
  } else if (paymentStatus === 'DP') {
    dpAmount = customDpAmount > 0 ? customDpAmount : Math.round(calculatedTotalPrice * 0.5);
    remainingAmount = Math.max(0, calculatedTotalPrice - dpAmount);
  } else {
    dpAmount = 0;
    remainingAmount = calculatedTotalPrice;
  }

  // Conflict Checking on every schedule change
  useEffect(() => {
    if (!courtId || !date || !startTime || !durationHours) return;

    const check = isSlotConflicting(
      allBookings,
      courtId,
      date,
      startTime,
      durationHours,
      editingBooking?.id
    );

    if (check.conflict) {
      setConflictWarning(check.message || 'Slot jam ini sudah terisi!');
    } else {
      setConflictWarning(null);
    }
  }, [courtId, date, startTime, durationHours, allBookings, editingBooking]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validations
    if (!customerName.trim()) {
      setFormError('Nama pemesan wajib diisi.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.length < 8) {
      setFormError('Nomor WhatsApp yang valid wajib diisi.');
      return;
    }

    if (conflictWarning) {
      setFormError('Tidak dapat menyimpan: Jadwal bentrok dengan reservasi lain.');
      return;
    }

    const payload: Partial<Booking> = {
      ...(editingBooking ? { id: editingBooking.id } : {}),
      courtId,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      date,
      startTime,
      durationHours,
      endTime: calculatedEndTime,
      pricePerHour: currentRate,
      totalPrice: calculatedTotalPrice,
      dpAmount,
      remainingAmount,
      paymentStatus,
      paymentMethod,
      bookingStatus,
      notes: notes.trim(),
    };

    onSave(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className={`relative w-full max-w-2xl rounded-2xl border shadow-2xl transition-all my-8 overflow-hidden ${
        currentTheme.isDark
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>{isEditMode ? 'Formulir Pembaruan' : 'Formulir Reservasi Baru'}</span>
              <span aria-hidden="true">·</span>
              <span>PostgreSQL Validated</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {isEditMode ? `Edit Booking (${editingBooking?.id})` : 'Input Booking Lapangan'}
            </h2>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {/* Overlap / Conflict Warning Banner */}
          {conflictWarning && (
            <div className="p-3.5 rounded-xl border border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Peringatan Bentrok Jadwal!</p>
                <p className="mt-0.5">{conflictWarning}</p>
                <p className="text-[11px] mt-1 text-rose-500">Silakan ganti jam mulai, durasi, atau pilih lapangan lain.</p>
              </div>
            </div>
          )}

          {/* General Form Error */}
          {formError && (
            <div className="p-3 rounded-lg bg-rose-100 text-rose-700 text-xs font-medium">
              {formError}
            </div>
          )}

          {/* Section 1: Court & Schedule Details */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              1. Pilih Lapangan & Waktu Main
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Court Dropdown */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Pilih Lapangan Olahraga
                </label>
                <select
                  value={courtId}
                  onChange={(e) => setCourtId(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  {courts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — ({c.sportType.toUpperCase()} | {c.surfaceType})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Input */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Tanggal Reservasi
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              {/* Start Time Select */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Jam Mulai
                </label>
                <select
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  {Array.from({ length: 17 }, (_, i) => i + 7).map((hour) => {
                    const time = `${hour < 10 ? `0${hour}` : hour}:00`;
                    const isPeak = hour >= 18;
                    return (
                      <option key={time} value={time}>
                        {time} WIB {isPeak ? '(Tarif Malam/Peak)' : '(Tarif Siang)'}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Duration Buttons (1 to 4 hours) */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Durasi Sewa Lapangan
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setDurationHours(dur)}
                      className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                        durationHours === dur
                          ? currentTheme.isDark ? 'border-cyan-500 bg-cyan-950/60 text-cyan-300' : 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {dur} Jam
                    </button>
                  ))}
                </div>
              </div>

              {/* Calculated End Time Indicator */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Waktu Selesai (Otomatis)
                </label>
                <div className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                  <span>{calculatedEndTime} WIB</span>
                  <span className="text-[11px] font-sans font-normal text-slate-400">Total {durationHours} Jam</span>
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Customer Contact Info */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5" />
              2. Data Pemesan / Kontak
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Nama Pemesan / Tim *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso / FC Garuda"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Nomor WhatsApp Aktif *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 081234567890"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border font-mono transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  placeholder="pemesan@email.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Catatan Khusus
                </label>
                <input
                  type="text"
                  placeholder="Misal: Butuh 2 set rompi tim & bola tambahan"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
              </div>

            </div>
          </div>

          {/* Section 3: Pricing & Payment Method */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" />
              3. Tarif, Pembayaran & Status
            </h3>

            {/* Total Price Calculation Summary Card */}
            <div className={`p-4 rounded-xl border mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              currentTheme.isDark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <div>
                <div className="text-xs text-slate-400">Rincian Perhitungan Biaya:</div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                  {formatIDR(currentRate)}/jam × {durationHours} Jam
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">Total Tagihan:</div>
                <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatIDR(calculatedTotalPrice)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              
              {/* Payment Status */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Status Pembayaran
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="PAID">Lunas (100% Terbayar)</option>
                  <option value="DP">Uang Muka (DP)</option>
                  <option value="UNPAID">Belum Bayar (Bayar di Lapangan)</option>
                </select>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Metode Pembayaran
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="QRIS">QRIS Standar</option>
                  <option value="TRANSFER_BCA">Transfer Bank BCA</option>
                  <option value="TRANSFER_MANDIRI">Transfer Bank Mandiri</option>
                  <option value="TRANSFER_BRI">Transfer Bank BRI</option>
                  <option value="CASH">Tunai (Resepsionis)</option>
                </select>
              </div>

              {/* Booking Status */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Status Reservasi
                </label>
                <select
                  value={bookingStatus}
                  onChange={(e) => setBookingStatus(e.target.value as BookingStatus)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border transition-colors focus:outline-hidden ${
                    currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="CONFIRMED">CONFIRMED (Terkonfirmasi)</option>
                  <option value="PENDING">PENDING (Menunggu)</option>
                  <option value="COMPLETED">COMPLETED (Selesai Bermain)</option>
                  <option value="CANCELLED">CANCELLED (Dibatalkan)</option>
                </select>
              </div>

            </div>

            {/* Custom DP Amount Input if DP is selected */}
            {paymentStatus === 'DP' && (
              <div className="mt-3 p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-amber-900 dark:text-amber-200">
                    Nominal DP Masuk (Rp)
                  </label>
                  <input
                    type="number"
                    min="10000"
                    max={calculatedTotalPrice}
                    step="5000"
                    value={customDpAmount || Math.round(calculatedTotalPrice * 0.5)}
                    onChange={(e) => setCustomDpAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-col justify-end text-xs text-amber-800 dark:text-amber-300 pb-1 font-mono">
                  <div>Sisa Tagihan yang Harus Dilunasi:</div>
                  <strong className="text-sm">{formatIDR(remainingAmount)}</strong>
                </div>
              </div>
            )}
          </div>

          {/* Form Actions Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={Boolean(conflictWarning)}
              className={`px-5 py-2 text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5 ${
                conflictWarning 
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600' 
                  : currentTheme.primary
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>{isEditMode ? 'Simpan Perubahan' : 'Konfirmasi Booking'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
