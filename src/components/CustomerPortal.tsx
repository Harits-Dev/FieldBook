import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  CreditCard, 
  Check, 
  Banknote, 
  CalendarPlus, 
  Download,
  Share2,
  Sparkles,
  Layers,
  Phone,
  User as UserIcon,
  Mail,
  FileText,
  ArrowLeft,
  Info,
  Moon,
  Sun,
  Tag,
  Lock,
  Building2,
  MessageSquare
} from 'lucide-react';
import { Booking, Court, PaymentMethod, PaymentStatus, SportType, UITheme } from '../types';
import { 
  formatIDR, 
  formatIndoDate, 
  formatShortDate, 
  generateWhatsAppMessage,
  generateCustomerToVenueWhatsAppUrl
} from '../utils/formatters';
import { calculateEndTime, isSlotConflicting, parseHour } from '../utils/storage';
import { downloadICSFile, getGoogleCalendarUrl } from '../utils/calendar';
import { PaymentGatewayModal } from './PaymentGatewayModal';

interface CustomerPortalProps {
  courts: Court[];
  bookings: Booking[];
  currentTheme: UITheme;
  onCustomerBook: (bookingData: Partial<Booking>) => void;
  onSwitchToAdmin: () => void;
  activeTab?: 'book' | 'my_bookings' | 'availability';
  onTabChange?: (tab: 'book' | 'my_bookings' | 'availability') => void;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  courts,
  bookings,
  currentTheme,
  onCustomerBook,
  onSwitchToAdmin,
  activeTab: controlledTab,
  onTabChange,
}) => {
  // Navigation tabs
  const [internalTab, setInternalTab] = useState<'book' | 'my_bookings' | 'availability'>('book');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: 'book' | 'my_bookings' | 'availability') => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  // Court list state & selected detail court
  const [selectedSport, setSelectedSport] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [detailCourtId, setDetailCourtId] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  // Booking parameters for detail view
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [selectedStartTime, setSelectedStartTime] = useState<string>('19:00');
  const [durationHours, setDurationHours] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [paymentChoice, setPaymentChoice] = useState<'PAID' | 'DP'>('PAID');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Modals & Generated Ticket
  const [isPaymentGatewayOpen, setIsPaymentGatewayOpen] = useState(false);
  const [pendingBookingForPayment, setPendingBookingForPayment] = useState<Booking | null>(null);
  const [generatedBooking, setGeneratedBooking] = useState<Booking | null>(null);

  // Lookup state
  const [lookupQuery, setLookupQuery] = useState<string>('');
  const [lookupResult, setLookupResult] = useState<Booking[] | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Active Court object in detail view
  const activeCourt = useMemo(() => {
    if (!detailCourtId) return null;
    return courts.find((c) => c.id === detailCourtId) || null;
  }, [courts, detailCourtId]);

  // When switching courts, reset image index
  useEffect(() => {
    setActiveImageIndex(0);
    setFormError(null);
  }, [detailCourtId]);

  // Filter courts by sport & search
  const filteredCourts = useMemo(() => {
    return courts.filter((c) => {
      const matchSport = selectedSport === 'ALL' || c.sportType === selectedSport;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || c.name.toLowerCase().includes(q) || c.surfaceType.toLowerCase().includes(q) || c.facilities.some(f => f.toLowerCase().includes(q));
      return matchSport && matchSearch;
    });
  }, [courts, selectedSport, searchQuery]);

  // Pricing calculations
  const startHour = parseHour(selectedStartTime);
  const isPeak = startHour >= 18;
  const currentRate = activeCourt ? (isPeak ? activeCourt.peakHourlyRate : activeCourt.hourlyRate) : 100000;
  const totalPrice = currentRate * durationHours;
  const dpAmount = paymentChoice === 'DP' ? Math.round(totalPrice * 0.5) : totalPrice;
  const remainingAmount = Math.max(0, totalPrice - dpAmount);
  const calculatedEndTime = calculateEndTime(selectedStartTime, durationHours);

  // Available hours for the active court (e.g. 07:00 to 23:00)
  const courtHours = useMemo(() => {
    const start = activeCourt?.openHour ?? 7;
    const end = (activeCourt?.closeHour ?? 24) - 1;
    const list: number[] = [];
    for (let h = start; h <= end; h++) list.push(h);
    return list;
  }, [activeCourt]);

  // Check if a slot hour is booked
  const isSlotBooked = (hour: number) => {
    if (!activeCourt) return false;
    return bookings.some((b) => {
      if (b.courtId !== activeCourt.id || b.date !== selectedDate || b.bookingStatus === 'CANCELLED') {
        return false;
      }
      const bStartH = parseHour(b.startTime);
      const bEndH = parseHour(b.endTime);
      return hour >= bStartH && hour < bEndH;
    });
  };

  // Check conflict for chosen time range
  const slotConflict = useMemo(() => {
    if (!activeCourt || !selectedDate || !selectedStartTime || !durationHours) return false;
    return isSlotConflicting(bookings, activeCourt.id, selectedDate, selectedStartTime, durationHours).conflict;
  }, [bookings, activeCourt, selectedDate, selectedStartTime, durationHours]);

  // Handle proceed to payment
  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourt) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Mohon lengkapi Nama Pemesan dan Nomor WhatsApp aktif terlebih dahulu.');
      return;
    }

    if (slotConflict) {
      setFormError('Maaf, slot jam yang Anda pilih bentrok dengan pemesan lain. Silakan pilih jam lain.');
      return;
    }

    setFormError(null);
    const newIdNumber = Math.floor(100 + Math.random() * 900);
    const newId = `BK-${new Date().toISOString().slice(0, 7).replace('-', '')}-${newIdNumber}`;

    const provisionalBooking: Booking = {
      id: newId,
      courtId: activeCourt.id,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      date: selectedDate,
      startTime: selectedStartTime,
      durationHours,
      endTime: calculatedEndTime,
      pricePerHour: currentRate,
      totalPrice,
      dpAmount,
      remainingAmount,
      paymentStatus: paymentChoice,
      paymentMethod,
      bookingStatus: 'PENDING_APPROVAL',
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByName: 'Customer Online Self-Service',
      venueWhatsapp: activeCourt.venueWhatsapp || '081234567890',
    };

    setPendingBookingForPayment(provisionalBooking);
    setIsPaymentGatewayOpen(true);
  };

  // Handle direct cash payment (onsite)
  const handleDirectCashBooking = () => {
    if (!activeCourt) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Mohon lengkapi Nama Pemesan dan Nomor WhatsApp aktif terlebih dahulu.');
      return;
    }

    if (slotConflict) {
      setFormError('Maaf, slot jam yang Anda pilih bentrok dengan pemesan lain. Silakan pilih jam lain.');
      return;
    }

    setFormError(null);
    const newIdNumber = Math.floor(100 + Math.random() * 900);
    const newId = `BK-${new Date().toISOString().slice(0, 7).replace('-', '')}-${newIdNumber}`;

    const cashBooking: Booking = {
      id: newId,
      courtId: activeCourt.id,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      date: selectedDate,
      startTime: selectedStartTime,
      durationHours,
      endTime: calculatedEndTime,
      pricePerHour: currentRate,
      totalPrice,
      dpAmount: 0,
      remainingAmount: totalPrice,
      paymentStatus: 'UNPAID',
      paymentMethod: 'CASH',
      bookingStatus: 'PENDING_APPROVAL',
      notes: notes.trim() ? `${notes.trim()} (Bayar Tunai di Resepsionis)` : 'Bayar Tunai di Resepsionis',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByName: 'Customer Online Self-Service',
      venueWhatsapp: activeCourt.venueWhatsapp || '081234567890',
    };

    onCustomerBook(cashBooking);
    setGeneratedBooking(cashBooking);
  };

  // Lookup function
  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const query = lookupQuery.toLowerCase().trim();
    if (!query) return;

    const res = bookings.filter((b) => {
      const matchPhone = b.customerPhone.includes(query);
      const matchId = b.id.toLowerCase().includes(query);
      const matchName = b.customerName.toLowerCase().includes(query);
      return matchPhone || matchId || matchName;
    });

    setLookupResult(res);
    setHasSearched(true);
  };

  // Quick helper to get badge style for sports
  const getSportBadgeClass = (sport: SportType) => {
    switch (sport) {
      case 'futsal':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'badminton':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'minisoccer':
        return 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800';
      case 'tennis':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'basketball':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Bar (Rapi, ringkas, tanpa banner raksasa yang berantakan) */}
      <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
        currentTheme.isDark 
          ? 'bg-slate-900/80 border-slate-800' 
          : 'bg-white border-slate-200/90 shadow-xs'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Booking Mandiri Online
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
              {detailCourtId && activeCourt ? activeCourt.name : 'Daftar Lapangan Olahraga'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {detailCourtId && activeCourt
                ? 'Pilih tanggal, cek jam kosong real-time, dan lakukan pembayaran instan.'
                : 'Pilih lapangan untuk melihat foto detail, fasilitas lengkap, dan jam yang tersedia.'}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* Navigasi Tab Ringkas */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('book');
                  setDetailCourtId(null);
                  setGeneratedBooking(null);
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'book' && !detailCourtId
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Daftar Lapangan
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('my_bookings');
                  setDetailCourtId(null);
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'my_bookings'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Cek Tiket</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('availability');
                  setDetailCourtId(null);
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'availability'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Jadwal & Ketersediaan
              </button>
            </div>

            {/* Tombol Akses Admin */}
            <button
              type="button"
              onClick={onSwitchToAdmin}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              title="Masuk ke Panel Pengelola / Admin Internal"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Panel Pengelola</span>
            </button>
          </div>
        </div>
      </div>

      {/* SUCCESS TICKET VIEW (Bila baru selesai booking) */}
      {generatedBooking && (
        <div className={`p-6 sm:p-8 rounded-3xl border max-w-xl mx-auto text-center space-y-6 animate-in fade-in zoom-in-95 duration-200 ${
          currentTheme.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xl'
        }`}>
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto ring-8 ring-emerald-500/5">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 mb-2">
              <Clock className="w-3.5 h-3.5" />
              <span>Status: Menunggu Konfirmasi Pemilik Venue</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
              E-Tiket Reservasi Lapangan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Pembayaran Anda telah tercatat. Silakan kirim konfirmasi rincian booking & bukti bayar ke WhatsApp pemilik venue di bawah agar jadwal resmi disetujui.
            </p>
          </div>

          {/* Ticket Card View */}
          <div className={`p-5 rounded-2xl border text-left space-y-3 font-sans relative overflow-hidden ${
            currentTheme.isDark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-300 dark:border-slate-700">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">KODE BOOKING</span>
                <div className="text-lg font-mono font-black text-emerald-600 dark:text-emerald-400">
                  {generatedBooking.id}
                </div>
              </div>
              <div className="text-right">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  generatedBooking.paymentStatus === 'PAID'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {generatedBooking.paymentStatus === 'PAID' ? 'LUNAS (100%)' : 'DP 50%'}
                </span>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">via {generatedBooking.paymentMethod}</div>
              </div>
            </div>

            {/* Venue info in ticket */}
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-500" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Gelanggang / Venue:</span>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {courts.find(c => c.id === generatedBooking.courtId)?.venueName || 'Champion Arena Sports'}
                  </strong>
                </div>
              </div>
              <div className="text-right font-mono text-[11px] text-slate-500">
                WA: {generatedBooking.venueWhatsapp || '081234567890'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <span className="text-slate-400 block text-[11px]">Nama Pemesan:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{generatedBooking.customerName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">WhatsApp Pemesan:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{generatedBooking.customerPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Tanggal Main:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{formatIndoDate(generatedBooking.date)}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Waktu:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {generatedBooking.startTime} - {generatedBooking.endTime} ({generatedBooking.durationHours} Jam)
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Tarif:</span>
              <span className="font-mono font-black text-slate-900 dark:text-slate-100 text-base">
                {formatIDR(generatedBooking.totalPrice)}
              </span>
            </div>
          </div>

          {/* Action Buttons: Prominent WA to Venue Owner */}
          <div className="space-y-2 pt-2">
            <a
              href={generateCustomerToVenueWhatsAppUrl(generatedBooking, courts.find(c => c.id === generatedBooking.courtId))}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Kirim Konfirmasi & Bukti ke WhatsApp Pemilik Venue</span>
            </a>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
              <a
                href={generateWhatsAppMessage(generatedBooking, courts.find(c => c.id === generatedBooking.courtId))}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-4 h-4" />
                <span>Bagikan Tiket</span>
              </a>

              <button
                type="button"
                onClick={() => downloadICSFile(generatedBooking, courts.find(c => c.id === generatedBooking.courtId))}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Kalender (.ics)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setGeneratedBooking(null);
                  setDetailCourtId(null);
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs hover:opacity-90 transition-opacity"
              >
                Kembali ke Daftar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: DAFTAR LAPANGAN & DETAIL LAPANGAN */}
      {activeTab === 'book' && !generatedBooking && (
        <>
          {/* JIKA BELUM PILIH LAPANGAN: TAMPILKAN LIST LAPANGAN YANG BERSIH & RAPI */}
          {!detailCourtId && (
            <div className="space-y-5 animate-in fade-in duration-200">
              
              {/* Filter Olahraga & Pencarian */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Sports Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                  {[
                    { id: 'ALL', label: 'Semua Olahraga' },
                    { id: 'futsal', label: 'Futsal' },
                    { id: 'badminton', label: 'Badminton' },
                    { id: 'minisoccer', label: 'Mini Soccer' },
                    { id: 'tennis', label: 'Tenis' },
                    { id: 'basketball', label: 'Basket' },
                  ].map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSelectedSport(sp.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        selectedSport === sp.id
                          ? currentTheme.isDark
                            ? 'bg-cyan-500 text-slate-950 shadow-sm'
                            : 'bg-slate-900 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-slate-400'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama lapangan..."
                    className={`w-full pl-8.5 pr-3 py-1.5 rounded-xl text-xs border transition-colors ${
                      currentTheme.isDark 
                        ? 'bg-slate-900 border-slate-800 text-slate-200 placeholder-slate-500' 
                        : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 shadow-2xs'
                    }`}
                  />
                </div>
              </div>

              {/* TAMPILAN LIST LAPANGAN (Clean Cards Grid) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCourts.map((court) => {
                  const displayImage = court.imageUrl || (court.images && court.images[0]) || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80';

                  return (
                    <div
                      key={court.id}
                      onClick={() => setDetailCourtId(court.id)}
                      className={`group rounded-2xl border overflow-hidden cursor-pointer transition-all duration-200 flex flex-col justify-between hover:shadow-lg hover:-translate-y-0.5 ${
                        currentTheme.isDark
                          ? 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                          : 'bg-white border-slate-200/90 hover:border-emerald-500/50 shadow-xs'
                      }`}
                    >
                      <div>
                        {/* Court Image Preview */}
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-800">
                          <img
                            src={displayImage}
                            alt={court.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          
                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg border backdrop-blur-md shadow-xs ${getSportBadgeClass(court.sportType)}`}>
                              {court.sportType}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-black/60 text-white/90 backdrop-blur-md">
                              {court.openHour < 10 ? `0${court.openHour}:00` : `${court.openHour}:00`} - {court.closeHour}:00
                            </span>
                          </div>

                          {/* Status Badge */}
                          <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/90 text-white text-[10px] font-bold shadow-xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                              Tersedia
                            </span>
                          </div>
                        </div>

                        {/* Court Info Content */}
                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div>
                            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                              <Building2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{court.venueName || 'Champion Arena Sports'}</span>
                              {court.location && (
                                <>
                                  <span className="text-slate-400 font-normal">·</span>
                                  <span className="text-slate-400 font-normal truncate">{court.location}</span>
                                </>
                              )}
                            </div>
                            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                              {court.name}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                              {court.surfaceType}
                            </p>
                          </div>

                          {/* Facilities chips */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {court.facilities.slice(0, 3).map((f, i) => (
                              <span 
                                key={i}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium"
                              >
                                {f}
                              </span>
                            ))}
                            {court.facilities.length > 3 && (
                              <span className="text-[10px] px-1.5 py-0.5 text-slate-400">
                                +{court.facilities.length - 3} lainnya
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Price & Action */}
                      <div className="px-4 py-3.5 sm:px-5 sm:py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-slate-400 font-medium">Mulai Dari:</div>
                          <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm sm:text-base">
                            {formatIDR(court.hourlyRate)} <span className="text-[11px] text-slate-400 font-normal font-sans">/jam</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailCourtId(court.id);
                          }}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs group-hover:bg-emerald-600 group-hover:text-white ${
                            currentTheme.isDark
                              ? 'bg-slate-800 text-slate-200'
                              : 'bg-white text-slate-800 border border-slate-200'
                          }`}
                        >
                          <span>Lihat Detail & Jam</span>
                          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredCourts.length === 0 && (
                <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  <p className="text-sm text-slate-400">Tidak ada lapangan yang sesuai dengan filter atau kata kunci pencarian.</p>
                  <button
                    onClick={() => {
                      setSelectedSport('ALL');
                      setSearchQuery('');
                    }}
                    className="mt-3 text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </div>
          )}

          {/* JIKA LAPANGAN DI-KLIK: TAMPILKAN DETAIL LAPANGAN LENGKAP DENGAN GAMBAR & JADWAL JAM */}
          {detailCourtId && activeCourt && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Back Button & Breadcrumbs */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDetailCourtId(null)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer shadow-2xs"
                >
                  <ArrowLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>← Kembali ke Daftar Lapangan</span>
                </button>

                <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
                  <span>Daftar Lapangan</span>
                  <span>/</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{activeCourt.name}</span>
                </div>
              </div>

              {/* MAIN DETAIL GRID: 2 Columns (Kiri: Foto & Detail Lapangan; Kanan: Jadwal Jam & Form Booking) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* KOLOM KIRI (lg:col-span-5): GAMBAR BESAR, GALERI & SPESIFIKASI LAPANGAN */}
                <div className="lg:col-span-5 space-y-4">
                  
                  {/* Foto Utama Lapangan */}
                  <div className={`rounded-2xl border overflow-hidden ${
                    currentTheme.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                      <img
                        src={
                          activeCourt.images && activeCourt.images[activeImageIndex]
                            ? activeCourt.images[activeImageIndex]
                            : activeCourt.imageUrl || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80'
                        }
                        alt={activeCourt.name}
                        className="w-full h-full object-cover transition-all duration-300"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-lg border backdrop-blur-md shadow-xs ${getSportBadgeClass(activeCourt.sportType)}`}>
                          {activeCourt.sportType}
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-black/60 text-white backdrop-blur-md">
                          Lantai: {activeCourt.surfaceType}
                        </span>
                      </div>
                    </div>

                    {/* Galeri Thumbnail Foto */}
                    {activeCourt.images && activeCourt.images.length > 1 && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2.5 overflow-x-auto">
                        {activeCourt.images.map((img, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveImageIndex(idx)}
                            className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                              activeImageIndex === idx
                                ? 'border-emerald-500 scale-105 shadow-xs'
                                : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img src={img} alt={`Sudut ${idx + 1}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Deskripsi & Fasilitas Lengkap */}
                    <div className="p-4 sm:p-5 space-y-4">
                      {/* Venue Brand & Contact Badge */}
                      <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">Gelanggang / Venue:</span>
                            <strong className="text-slate-900 dark:text-slate-100 font-bold block">{activeCourt.venueName || 'Champion Arena Sports'}</strong>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">{activeCourt.location || 'Jakarta Selatan'}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block font-medium">WhatsApp Konfirmasi:</span>
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{activeCourt.venueWhatsapp || '081234567890'}</span>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                          {activeCourt.name}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1">
                          {activeCourt.description || 'Lapangan berkualitas tinggi dengan pencahayaan profesional dan permukaan standar turnamen.'}
                        </p>
                      </div>

                      {/* Tarif Reguler vs Malam */}
                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                            <Sun className="w-3.5 h-3.5 text-amber-500" />
                            <span>Tarif Reguler (Siang)</span>
                          </div>
                          <div className="text-sm font-mono font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                            {formatIDR(activeCourt.hourlyRate)}<span className="text-[10px] text-slate-400 font-normal">/jam</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{activeCourt.openHour}:00 - 18:00 WIB</div>
                        </div>

                        <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40">
                          <div className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                            <Moon className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                            <span>Tarif Peak Hour (Malam)</span>
                          </div>
                          <div className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {formatIDR(activeCourt.peakHourlyRate)}<span className="text-[10px] text-slate-400 font-normal">/jam</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">18:00 - {activeCourt.closeHour}:00 WIB</div>
                        </div>
                      </div>

                      {/* Fasilitas Lengkap */}
                      <div className="pt-2">
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                          Fasilitas Gelanggang:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {activeCourt.facilities.map((fac, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="text-[11px]">{fac}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* KOLOM KANAN (lg:col-span-7): JADWAL & JAM' NYA + FORM RESERVASI */}
                <div className="lg:col-span-7 space-y-5">
                  
                  {/* Bagian 1: Pilih Tanggal & Durasi */}
                  <div className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                    currentTheme.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                  }`}>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          1. Tentukan Tanggal & Durasi Main
                        </h3>
                      </div>
                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatShortDate(selectedDate)}
                      </div>
                    </div>

                    {/* Quick Date Buttons & Date Input */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Pilih Tanggal:
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            selectedDate === new Date().toISOString().slice(0, 10)
                              ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Hari Ini
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const d = new Date();
                            d.setDate(d.getDate() + 1);
                            setSelectedDate(d.toISOString().slice(0, 10));
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            selectedDate === new Date(Date.now() + 86400000).toISOString().slice(0, 10)
                              ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Besok
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const d = new Date();
                            d.setDate(d.getDate() + 2);
                            setSelectedDate(d.toISOString().slice(0, 10));
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            selectedDate === new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
                              ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Lusa
                        </button>

                        <div className="relative">
                          <input
                            type="date"
                            min={new Date().toISOString().slice(0, 10)}
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className={`px-3 py-1.5 text-xs rounded-xl border cursor-pointer ${
                              currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                            }`}
                          />
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Jadwal untuk: <strong className="text-slate-700 dark:text-slate-300">{formatIndoDate(selectedDate)}</strong>
                      </div>
                    </div>

                    {/* Duration Picker */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Pilih Durasi Sewa:
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {[1, 2, 3, 4].map((dur) => (
                          <button
                            key={dur}
                            type="button"
                            onClick={() => setDurationHours(dur)}
                            className={`py-2 text-center rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              durationHours === dur
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : currentTheme.isDark
                                  ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {dur} Jam
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bagian 2: JAM-JAM NYA (INTERACTIVE SLOT PICKER) */}
                  <div className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                    currentTheme.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                            2. Pilih Jam Mulai Main ({courtHours[0]}:00 - {courtHours[courtHours.length - 1] + 1}:00)
                          </h3>
                          <p className="text-[11px] text-slate-400">
                            Klik slot jam yang kosong (berwarna hijau) untuk memilih waktu mulai
                          </p>
                        </div>
                      </div>

                      {/* Legend */}
                      <div className="flex items-center gap-3 text-[10px]">
                        <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                          <span>Tersedia</span>
                        </div>
                        <div className="flex items-center gap-1 text-slate-400">
                          <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-slate-700" />
                          <span>Terisi</span>
                        </div>
                        <div className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400 font-bold">
                          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 ring-2 ring-emerald-400" />
                          <span>Dipilih</span>
                        </div>
                      </div>
                    </div>

                    {/* GRID SLOT JAM-JAM NYA */}
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {courtHours.map((hour) => {
                        const hourStr = `${hour < 10 ? `0${hour}` : hour}:00`;
                        const isBooked = isSlotBooked(hour);
                        const isSelected = selectedStartTime === hourStr;
                        const isNight = hour >= 18;

                        return (
                          <button
                            key={hour}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setSelectedStartTime(hourStr)}
                            className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer min-h-[58px] ${
                              isSelected
                                ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-400/50 shadow-md font-bold scale-[1.02]'
                                : isBooked
                                  ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800/80 text-slate-400 dark:text-slate-600 cursor-not-allowed line-through'
                                  : isNight
                                    ? currentTheme.isDark
                                      ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-emerald-500/80 hover:bg-slate-700'
                                      : 'bg-emerald-50/40 border-emerald-200/80 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50'
                                    : currentTheme.isDark
                                      ? 'bg-slate-800/60 border-slate-700 text-slate-200 hover:border-emerald-500/80 hover:bg-slate-700'
                                      : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50/50'
                            }`}
                          >
                            <div className="flex items-center gap-1 font-mono text-xs font-bold">
                              <span>{hourStr}</span>
                              {isNight && !isSelected && !isBooked && (
                                <Moon className="w-2.5 h-2.5 text-indigo-500 opacity-70" />
                              )}
                            </div>

                            <div className="text-[9px] font-sans mt-0.5">
                              {isSelected ? (
                                <span className="text-white font-bold flex items-center gap-0.5">
                                  <Check className="w-2.5 h-2.5" /> Dipilih
                                </span>
                              ) : isBooked ? (
                                <span className="opacity-70">Penuh</span>
                              ) : (
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Kosong</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* LIVE SUMMARY JAM & HARGA */}
                    <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      slotConflict 
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/80'
                    }`}>
                      <div>
                        <div className="text-[11px] text-slate-400 font-medium">Jadwal Main Terpilih:</div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                          {selectedStartTime} - {calculatedEndTime} WIB ({durationHours} Jam)
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Tarif: {formatIDR(currentRate)}/jam {isPeak ? '(Malam/Peak Hour)' : '(Reguler)'}
                        </div>
                      </div>

                      <div className="text-right sm:border-l sm:border-slate-200 dark:sm:border-slate-700 sm:pl-4">
                        <div className="text-[10px] text-slate-400 uppercase font-medium">Total Biaya Sewa</div>
                        <div className="text-lg font-mono font-black text-emerald-600 dark:text-emerald-400">
                          {formatIDR(totalPrice)}
                        </div>
                      </div>
                    </div>

                    {slotConflict && (
                      <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>Slot jam ini bertabrakan dengan jadwal pemesan lain. Silakan pilih jam mulai atau durasi yang berbeda.</span>
                      </div>
                    )}
                  </div>

                  {/* Bagian 3: FORM DATA PEMESAN & PEMBAYARAN */}
                  <form 
                    onSubmit={handleProceedToPayment}
                    className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                      currentTheme.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        3. Data Pemesan & Pembayaran
                      </h3>
                    </div>

                    {/* Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Nama Pemesan / Tim Olahraga *
                        </label>
                        <div className="relative">
                          <UserIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            required
                            autoComplete="name"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Contoh: Budi Santoso / FC Garuda"
                            className={`w-full pl-8.5 pr-3 py-2 text-xs rounded-xl border ${
                              currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Nomor WhatsApp Aktif *
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="tel"
                            inputMode="tel"
                            required
                            autoComplete="tel"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            className={`w-full pl-8.5 pr-3 py-2 text-xs rounded-xl border ${
                              currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Email (Opsional untuk E-Tiket)
                        </label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            placeholder="budi@example.com"
                            className={`w-full pl-8.5 pr-3 py-2 text-xs rounded-xl border ${
                              currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Catatan Tambahan (Opsional)
                        </label>
                        <div className="relative">
                          <FileText className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Misal: Siapkan rompi tim & bola ekstra"
                            className={`w-full pl-8.5 pr-3 py-2 text-xs rounded-xl border ${
                              currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Pilihan Bayar Lunas vs DP 50% */}
                    <div className="pt-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Ketentuan Pembayaran:
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setPaymentChoice('PAID')}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            paymentChoice === 'PAID'
                              ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                          }`}
                        >
                          <div className="font-bold text-xs text-slate-800 dark:text-slate-200">
                            Bayar Lunas (100%)
                          </div>
                          <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                            {formatIDR(totalPrice)}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">Langsung beres tanpa antre kasir</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentChoice('DP')}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            paymentChoice === 'DP'
                              ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                          }`}
                        >
                          <div className="font-bold text-xs text-slate-800 dark:text-slate-200">
                            Uang Muka / DP 50%
                          </div>
                          <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                            {formatIDR(dpAmount)}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">Sisa {formatIDR(remainingAmount)} bayar di tempat</div>
                        </button>
                      </div>
                    </div>

                    {formError && (
                      <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}

                    {/* Tombol Aksi Pembayaran */}
                    <div className="space-y-2.5 pt-2">
                      <button
                        type="submit"
                        disabled={slotConflict}
                        className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] ${
                          slotConflict
                            ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Bayar Sekarang via QRIS / Virtual Account ({formatIDR(dpAmount)})</span>
                      </button>

                      <button
                        type="button"
                        disabled={slotConflict}
                        onClick={handleDirectCashBooking}
                        className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-800 dark:hover:border-slate-400 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Banknote className="w-4 h-4 text-emerald-600" />
                        <span>Booking Sekarang, Bayar Tunai di Kasir Resepsionis</span>
                      </button>
                    </div>
                  </form>

                </div>

              </div>

            </div>
          )}
        </>
      )}

      {/* VIEW 2: MY BOOKINGS (LACAK TIKET) */}
      {activeTab === 'my_bookings' && (
        <div className="space-y-5 max-w-2xl mx-auto animate-in fade-in duration-200">
          <div className={`p-5 sm:p-6 rounded-2xl border text-center space-y-3 ${
            currentTheme.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          }`}>
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Lacak Status & E-Tiket Reservasi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                Masukkan Nomor WhatsApp atau Kode Booking untuk melihat jadwal dan status pembayaran Anda.
              </p>
            </div>

            <form onSubmit={handleLookup} className="flex gap-2 max-w-md mx-auto pt-2">
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="Contoh: 08123456789 atau BK-2026..."
                className={`flex-1 px-3.5 py-2.5 text-xs rounded-xl border ${
                  currentTheme.isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                Cari
              </button>
            </form>
          </div>

          {/* Hasil Pencarian Tiket */}
          {hasSearched && (
            <div className="space-y-3">
              {lookupResult && lookupResult.length > 0 ? (
                lookupResult.map((b) => {
                  const c = courts.find((ct) => ct.id === b.courtId);
                  return (
                    <div
                      key={b.id}
                      className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                        currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              {b.id}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              b.bookingStatus === 'PENDING_APPROVAL' || b.bookingStatus === 'PENDING'
                                ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300'
                                : b.bookingStatus === 'CONFIRMED'
                                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-slate-200 text-slate-700'
                            }`}>
                              {b.bookingStatus === 'PENDING_APPROVAL' || b.bookingStatus === 'PENDING'
                                ? '⏳ Menunggu Konfirmasi Pemilik'
                                : b.bookingStatus === 'CONFIRMED'
                                  ? '✓ Terkonfirmasi Resmi'
                                  : b.bookingStatus}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-0.5">
                            {c?.name || 'Lapangan Olahraga'}
                          </h4>
                          <span className="text-[10px] text-slate-400">Venue: {c?.venueName || 'Champion Arena Sports'}</span>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          b.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {b.paymentStatus === 'PAID' ? 'LUNAS' : 'DP 50%'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-400 text-[11px] block">Tanggal Main:</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{formatIndoDate(b.date)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[11px] block">Jam Sewa:</span>
                          <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{b.startTime} - {b.endTime}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <div className="text-xs">
                          <span className="text-slate-400 text-[11px]">Total: </span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{formatIDR(b.totalPrice)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={generateCustomerToVenueWhatsAppUrl(b, c)}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-[11px] font-bold flex items-center gap-1"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Konfirmasi WA</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => downloadICSFile(b, c)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>E-Tiket</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
                  Tidak ditemukan booking dengan nomor atau kode tersebut.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: AVAILABILITY OVERVIEW (JADWAL HARIAN SEMUA LAPANGAN) */}
      {activeTab === 'availability' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          }`}>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Papan Jadwal Harian Semua Lapangan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ketersediaan jam bermain untuk tanggal {formatIndoDate(selectedDate)}
              </p>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border text-xs bg-transparent"
            />
          </div>

          <div className="space-y-3">
            {courts.map((court) => (
              <div
                key={court.id}
                className={`p-4 rounded-2xl border ${
                  currentTheme.isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{court.name}</h3>
                    <p className="text-xs text-slate-400">{court.sportType.toUpperCase()} · {court.surfaceType}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailCourtId(court.id);
                      setActiveTab('book');
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                  >
                    Buka Detail & Jam
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
                  {courtHours.map((hour) => {
                    const hourStr = `${hour < 10 ? `0${hour}` : hour}:00`;
                    const booked = bookings.some((b) => {
                      if (b.courtId !== court.id || b.date !== selectedDate || b.bookingStatus === 'CANCELLED') return false;
                      const sH = parseHour(b.startTime);
                      const eH = parseHour(b.endTime);
                      return hour >= sH && hour < eH;
                    });

                    return (
                      <button
                        key={hour}
                        type="button"
                        onClick={() => {
                          if (!booked) {
                            setDetailCourtId(court.id);
                            setSelectedStartTime(hourStr);
                            setActiveTab('book');
                          }
                        }}
                        disabled={booked}
                        className={`p-2 rounded-xl text-center text-xs font-mono border transition-all ${
                          booked
                            ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 line-through cursor-not-allowed opacity-60'
                            : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 cursor-pointer font-bold hover:scale-105 active:scale-95'
                        }`}
                      >
                        <div>{hourStr}</div>
                        <div className="text-[9px] font-sans font-normal mt-0.5">
                          {booked ? 'Terisi' : 'Kosong'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PAYMENT GATEWAY MODAL */}
      {isPaymentGatewayOpen && pendingBookingForPayment && activeCourt && (
        <PaymentGatewayModal
          isOpen={isPaymentGatewayOpen}
          onClose={() => setIsPaymentGatewayOpen(false)}
          booking={pendingBookingForPayment}
          court={activeCourt}
          currentTheme={currentTheme}
          onPaymentSuccess={(bookingId, method) => {
            const confirmedBooking: Booking = {
              ...pendingBookingForPayment,
              paymentMethod: method as PaymentMethod,
              paymentStatus: pendingBookingForPayment.paymentStatus,
              bookingStatus: 'CONFIRMED',
            };
            onCustomerBook(confirmedBooking);
            setGeneratedBooking(confirmedBooking);
            setIsPaymentGatewayOpen(false);
          }}
        />
      )}

    </div>
  );
};
