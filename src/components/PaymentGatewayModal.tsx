import React, { useState, useEffect } from 'react';
import { 
  X, 
  QrCode, 
  CreditCard, 
  Building2, 
  Smartphone, 
  Clock, 
  CheckCircle2, 
  Copy, 
  Check, 
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { Booking, Court, UITheme } from '../types';
import { formatIDR } from '../utils/formatters';

interface PaymentGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking;
  court?: Court;
  currentTheme: UITheme;
  onPaymentSuccess: (bookingId: string, paymentMethod: string, transactionId: string) => void;
}

export type GatewayChannel = 'QRIS' | 'VA_BCA' | 'VA_MANDIRI' | 'VA_BRI' | 'GOPAY' | 'OVO' | 'DANA';

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  isOpen,
  onClose,
  booking,
  court,
  currentTheme,
  onPaymentSuccess,
}) => {
  const [selectedChannel, setSelectedChannel] = useState<GatewayChannel>('QRIS');
  const [copiedVA, setCopiedVA] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionRef, setTransactionRef] = useState('');
  
  // 15-minute countdown timer
  const [timeLeft, setTimeLeft] = useState(15 * 60);

  // Bill amount: if DP, pay DP amount; if PAID, pay total price
  const billAmount = booking.paymentStatus === 'DP' && booking.dpAmount > 0 
    ? booking.dpAmount 
    : booking.totalPrice;

  // Generate deterministic VA numbers based on booking ID
  const vaNumber = `8277${booking.customerPhone.replace(/[^0-9]/g, '').slice(-8) || '12345678'}`;

  useEffect(() => {
    if (!isOpen) return;
    setTimeLeft(15 * 60);
    setPaymentSuccess(false);
    setIsProcessing(false);
    setTransactionRef(`TRX-FBOOK-${Date.now().toString().slice(-8)}`);
  }, [isOpen, booking.id]);

  useEffect(() => {
    if (!isOpen || paymentSuccess || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, paymentSuccess, timeLeft]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${minutes < 10 ? `0${minutes}` : minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;

  const handleCopyVA = () => {
    navigator.clipboard.writeText(vaNumber);
    setCopiedVA(true);
    setTimeout(() => setCopiedVA(false), 2000);
  };

  const handleCopyAmount = () => {
    navigator.clipboard.writeText(billAmount.toString());
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentSuccess(true);
      onPaymentSuccess(booking.id, selectedChannel, transactionRef);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className={`relative w-full max-w-xl rounded-3xl border shadow-2xl transition-all my-6 overflow-hidden ${
        currentTheme.isDark
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Payment Gateway Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              PG
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  FieldBook PayGateway
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold">
                  Secure 256-bit
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Gerbang Pembayaran Instan Terverifikasi Otomatis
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

        {paymentSuccess ? (
          /* Payment Success State */
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-emerald-600">
                Transaksi Berhasil Terverifikasi!
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1">
                Pembayaran Sukses
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Sistem telah memverifikasi pembayaran Anda melalui channel {selectedChannel}.
              </p>
            </div>

            <div className={`p-4 rounded-2xl border text-left text-xs space-y-2 ${
              currentTheme.isDark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex justify-between">
                <span className="text-slate-400">Nomor Referensi:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{transactionRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Kode Booking:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{booking.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Nominal Terbayar:</span>
                <span className="font-mono font-bold text-emerald-600">{formatIDR(billAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Waktu Transaksi:</span>
                <span className="text-slate-700 dark:text-slate-300">{new Date().toLocaleString('id-ID')}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
            >
              Lihat E-Tiket & Tutup
            </button>
          </div>
        ) : (
          /* Payment Processing & Method Selection */
          <div className="p-6 space-y-5">
            
            {/* Countdown & Total Bill Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <div>
                <span className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                  {booking.paymentStatus === 'DP' ? 'Nominal Uang Muka (DP 50%):' : 'Total Tagihan Lunas:'}
                </span>
                <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                  {formatIDR(billAmount)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  ID Booking: <strong className="font-mono">{booking.id}</strong> ({booking.customerName})
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto bg-white dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                <Clock className="w-4 h-4 animate-spin text-rose-500" style={{ animationDuration: '6s' }} />
                <span>Batas Waktu: {timeFormatted}</span>
              </div>
            </div>

            {/* Channel Tabs */}
            <div>
              <label className="block text-xs font-semibold mb-2 text-slate-700 dark:text-slate-300">
                Pilih Metode Pembayaran:
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {[
                  { id: 'QRIS', label: 'QRIS', sub: 'GoPay, OVO, Dana' },
                  { id: 'VA_BCA', label: 'BCA VA', sub: 'Virtual Account' },
                  { id: 'VA_MANDIRI', label: 'Mandiri VA', sub: 'Livin by Mandiri' },
                  { id: 'VA_BRI', label: 'BRI VA', sub: 'BRIMO' },
                ].map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChannel(ch.id as GatewayChannel)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      selectedChannel === ch.id
                        ? 'border-emerald-600 bg-emerald-600 text-white font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{ch.label}</div>
                    <div className={`text-[9px] mt-0.5 ${selectedChannel === ch.id ? 'text-emerald-100' : 'text-slate-400'}`}>
                      {ch.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* CHANNEL CONTENT */}
            {selectedChannel === 'QRIS' && (
              <div className={`p-5 rounded-2xl border text-center space-y-3 ${
                currentTheme.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-[10px] font-bold">
                  <span>QRIS STANDAR PEMBAYARAN NASIONAL</span>
                </div>

                {/* Dynamic Stylized QRIS SVG */}
                <div className="w-48 h-48 bg-white p-3 rounded-2xl shadow-md border mx-auto flex flex-col items-center justify-between">
                  <div className="flex items-center justify-between w-full text-[9px] font-bold text-slate-700 tracking-wider">
                    <span>QRIS</span>
                    <span>GPN</span>
                  </div>
                  <div className="w-36 h-36 flex items-center justify-center text-slate-900">
                    <QrCode className="w-32 h-32" />
                  </div>
                  <div className="text-[8px] font-mono text-slate-500 font-bold">
                    NMID: ID1020038827102
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Scan kode QRIS di atas menggunakan aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau e-Wallet (GoPay, OVO, ShopeePay, DANA).
                </p>
              </div>
            )}

            {(selectedChannel === 'VA_BCA' || selectedChannel === 'VA_MANDIRI' || selectedChannel === 'VA_BRI') && (
              <div className={`p-5 rounded-2xl border space-y-4 ${
                currentTheme.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}>
                <div>
                  <span className="text-[11px] text-slate-400">Nomor Virtual Account:</span>
                  <div className="flex items-center justify-between mt-1 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tracking-wider">
                      {vaNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyVA}
                      className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {copiedVA ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedVA ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400">Total Nominal Transfer:</span>
                  <div className="flex items-center justify-between mt-1 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="font-mono text-sm font-bold text-emerald-600">
                      {formatIDR(billAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {copiedAmount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedAmount ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 space-y-1 pt-1">
                  <p className="font-semibold text-slate-600 dark:text-slate-300">Panduan Pembayaran Virtual Account:</p>
                  <p>1. Buka m-Banking atau ATM bank pilihan Anda.</p>
                  <p>2. Pilih menu <strong>Transfer &gt; Virtual Account</strong>.</p>
                  <p>3. Masukkan nomor VA di atas, tagihan atas nama <strong>FieldBook - {booking.customerName}</strong> akan muncul otomatis.</p>
                </div>
              </div>
            )}

            {/* Gateway Trigger Action */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleSimulatePayment}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Menghubungi Bank & Memverifikasi Pembayaran...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Simulasikan Bayar Sukses Sekarang (Sandbox Mode)</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>Enkripsi ISO-27001 PCI DSS Level 1</span>
                <span>Otomatis Verifikasi Real-time</span>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
