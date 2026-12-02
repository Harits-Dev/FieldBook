import React, { useState } from 'react';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  PlusCircle,
  Eye
} from 'lucide-react';
import { Booking, Court, SportType, UITheme } from '../types';
import { formatIDR, formatIndoDate, parseHour } from '../utils/formatters';

interface CourtSlotGridProps {
  bookings: Booking[];
  courts: Court[];
  currentTheme: UITheme;
  onSelectSlot: (courtId: string, date: string, hourStr: string) => void;
  onViewBooking: (booking: Booking) => void;
}

export const CourtSlotGrid: React.FC<CourtSlotGridProps> = ({
  bookings,
  courts,
  currentTheme,
  onSelectSlot,
  onViewBooking,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().slice(0, 10);
  });
  const [selectedSport, setSelectedSport] = useState<string>('ALL');

  // Quick Date Navigation
  const changeDateByDays = (days: number) => {
    const current = new Date(selectedDate + 'T00:00:00');
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().slice(0, 10));
  };

  const setPresetDate = (type: 'today' | 'tomorrow' | 'afterTomorrow') => {
    const d = new Date();
    if (type === 'tomorrow') d.setDate(d.getDate() + 1);
    if (type === 'afterTomorrow') d.setDate(d.getDate() + 2);
    setSelectedDate(d.toISOString().slice(0, 10));
  };

  const sportsFilterList: { id: string; label: string }[] = [
    { id: 'ALL', label: 'Semua Lapangan' },
    { id: 'futsal', label: 'Futsal' },
    { id: 'badminton', label: 'Badminton' },
    { id: 'minisoccer', label: 'Mini Soccer' },
    { id: 'tennis', label: 'Tenis' },
    { id: 'basketball', label: 'Basket' },
  ];

  const filteredCourts = selectedSport === 'ALL' 
    ? courts 
    : courts.filter((c) => c.sportType === selectedSport);

  // Operational hours (e.g. 07:00 to 23:00)
  const hoursList: number[] = [];
  for (let h = 7; h <= 23; h++) {
    hoursList.push(h);
  }

  // Helper to find booking occupying this court and hour on selectedDate
  const getBookingAtHour = (courtId: string, hour: number): Booking | undefined => {
    return bookings.find((b) => {
      if (b.courtId !== courtId || b.date !== selectedDate || b.bookingStatus === 'CANCELLED') {
        return false;
      }
      const startH = parseHour(b.startTime);
      const endH = parseHour(b.endTime);
      return hour >= startH && hour < endH;
    });
  };

  return (
    <div className="space-y-4">
      {/* Date Bar & Sport Filter Bar */}
      <div className={`p-4 rounded-xl border transition-all ${
        currentTheme.isDark
          ? 'bg-slate-900/70 border-slate-800'
          : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Date Selector with Next/Prev and Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              <button
                onClick={() => changeDateByDays(-1)}
                className="p-1.5 rounded-md hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                title="Hari Sebelumnya"
                aria-label="Hari Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatIndoDate(selectedDate)}</span>
              </div>

              <button
                onClick={() => changeDateByDays(1)}
                className="p-1.5 rounded-md hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                title="Hari Berikutnya"
                aria-label="Hari Berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPresetDate('today')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  selectedDate === new Date().toISOString().slice(0, 10)
                    ? currentTheme.isDark ? 'border-cyan-500 bg-cyan-950/40 text-cyan-300' : 'border-slate-800 bg-slate-900 text-white'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Hari Ini
              </button>
              <button
                onClick={() => setPresetDate('tomorrow')}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
              >
                Besok
              </button>
              <button
                onClick={() => setPresetDate('afterTomorrow')}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
              >
                Lusa
              </button>
            </div>

            {/* Native Date Input Picker */}
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden"
            />
          </div>

          {/* Interactive Sport Category Filter Tabs (Zero-pill button segmented) */}
          <div className="flex flex-wrap items-center gap-1">
            {sportsFilterList.map((sport) => (
              <button
                key={sport.id}
                onClick={() => setSelectedSport(sport.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  selectedSport === sport.id
                    ? currentTheme.isDark 
                      ? 'bg-cyan-500 text-slate-950 font-semibold' 
                      : 'bg-slate-900 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {sport.label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Legend & Instructions Bar */}
      <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 inline-block" />
            <span>Slot Kosong (Klik untuk Booking)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-indigo-600 inline-block" />
            <span>Terisi / Dipesan (Lunas / DP)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-amber-500 inline-block" />
            <span>Menunggu Pembayaran</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400">
          Tip: Klik pada jam kosong untuk langsung membuka form booking lapangan
        </div>
      </div>

      {/* Schedule Matrix per Court */}
      <div className="space-y-4">
        {filteredCourts.map((court) => {
          return (
            <div 
              key={court.id}
              className={`rounded-xl border transition-all overflow-hidden ${
                currentTheme.isDark
                  ? 'bg-slate-900/60 border-slate-800'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              {/* Court Header Row */}
              <div className="p-3.5 sm:px-4 border-b border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/20">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    court.sportType === 'futsal' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                    court.sportType === 'badminton' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
                    court.sportType === 'minisoccer' ? 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300' :
                    court.sportType === 'tennis' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                    'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                  }`}>
                    {court.sportType.slice(0, 2).toUpperCase()}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {court.name}
                      </h3>
                      <span className="text-[11px] text-slate-400 font-medium">·</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {court.surfaceType}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span>Reguler: <strong className="text-slate-800 dark:text-slate-200 font-mono tabular-nums">{formatIDR(court.hourlyRate)}</strong>/jam</span>
                      <span aria-hidden="true">·</span>
                      <span>Malam (18:00+): <strong className="text-slate-800 dark:text-slate-200 font-mono tabular-nums">{formatIDR(court.peakHourlyRate)}</strong>/jam</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      const firstOpenHour = `${court.openHour < 10 ? `0${court.openHour}` : court.openHour}:00`;
                      onSelectSlot(court.id, selectedDate, firstOpenHour);
                    }}
                    className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      currentTheme.isDark
                        ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs'
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Booking Lapangan Ini</span>
                  </button>
                </div>
              </div>

              {/* DESKTOP Time Slots Matrix (hidden on mobile, visible on md+) */}
              <div className="hidden md:block p-3 sm:p-4 overflow-x-auto">
                <div className="grid grid-flow-col auto-cols-[minmax(96px,1fr)] gap-2 min-w-[1050px]">
                  {hoursList.map((hour) => {
                    const hourStr = `${hour < 10 ? `0${hour}` : hour}:00`;
                    const nextHourStr = `${hour + 1 < 10 ? `0${hour + 1}` : hour + 1}:00`;
                    const existingBooking = getBookingAtHour(court.id, hour);
                    const isPeak = hour >= 18;

                    if (existingBooking) {
                      const isUnpaid = existingBooking.paymentStatus === 'UNPAID';
                      return (
                        <div
                          key={hour}
                          onClick={() => onViewBooking(existingBooking)}
                          className={`p-2 rounded-lg text-left cursor-pointer transition-all border group relative ${
                            isUnpaid
                              ? 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-200 hover:border-amber-500'
                              : 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700 shadow-xs'
                          }`}
                          title={`Dipesan oleh ${existingBooking.customerName} (${existingBooking.startTime} - ${existingBooking.endTime})`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums opacity-90 leading-tight">
                            <span>{hourStr}</span>
                            <span className="text-[10px] uppercase font-bold px-1 rounded bg-black/20">
                              {existingBooking.paymentStatus}
                            </span>
                          </div>
                          <div className="mt-1 font-semibold text-xs truncate leading-tight">
                            {existingBooking.customerName}
                          </div>
                          <div className="text-[10px] opacity-80 truncate mt-0.5">
                            {existingBooking.id}
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[9px] opacity-75">
                            <span>{existingBooking.startTime}-{existingBooking.endTime}</span>
                            <Eye className="w-3 h-3 group-hover:scale-110 transition-transform" />
                          </div>
                        </div>
                      );
                    }

                    // Empty available slot
                    return (
                      <button
                        key={hour}
                        onClick={() => onSelectSlot(court.id, selectedDate, hourStr)}
                        className={`p-2 rounded-lg text-left border transition-all group flex flex-col justify-between h-20 cursor-pointer ${
                          currentTheme.isDark
                            ? 'bg-slate-900/40 border-slate-800/90 hover:border-cyan-500/80 hover:bg-cyan-950/20 text-slate-300'
                            : 'bg-slate-50/70 border-slate-200/80 hover:border-emerald-500 hover:bg-emerald-50/40 text-slate-700'
                        }`}
                        title={`Klik untuk booking jam ${hourStr} - ${nextHourStr}`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                          <span>{hourStr}</span>
                          {isPeak && <span className="text-[9px] text-amber-500 font-medium">Peak</span>}
                        </div>
                        <div className="text-center py-1">
                          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 opacity-80 group-hover:opacity-100 group-hover:font-semibold flex items-center justify-center gap-1">
                            <PlusCircle className="w-3 h-3" />
                            Pilih
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 text-right">
                          {isPeak ? 'Malam' : 'Siang'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MOBILE Time Slots Grid (visible on mobile only, NO horizontal slide) */}
              <div className="md:hidden p-3 pt-2">
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {hoursList.map((hour) => {
                    const hourStr = `${hour < 10 ? `0${hour}` : hour}:00`;
                    const existingBooking = getBookingAtHour(court.id, hour);
                    const isPeak = hour >= 18;

                    if (existingBooking) {
                      const isUnpaid = existingBooking.paymentStatus === 'UNPAID';
                      return (
                        <div
                          key={hour}
                          onClick={() => onViewBooking(existingBooking)}
                          className={`p-2 rounded-xl text-left cursor-pointer transition-all border ${
                            isUnpaid
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-900 dark:text-amber-200'
                              : 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-xs font-bold leading-tight">
                            <span>{hourStr}</span>
                            <span className="text-[9px] uppercase px-1 rounded bg-black/20 font-sans">
                              {existingBooking.paymentStatus}
                            </span>
                          </div>
                          <div className="mt-1 font-bold text-xs truncate">
                            {existingBooking.customerName}
                          </div>
                          <div className="text-[10px] opacity-80 mt-0.5 flex items-center justify-between">
                            <span>{existingBooking.id}</span>
                            <Eye className="w-3 h-3 shrink-0" />
                          </div>
                        </div>
                      );
                    }

                    // Empty slot
                    return (
                      <button
                        key={hour}
                        onClick={() => onSelectSlot(court.id, selectedDate, hourStr)}
                        className={`p-2 rounded-xl text-left border transition-all flex flex-col justify-between h-16 cursor-pointer ${
                          currentTheme.isDark
                            ? 'bg-slate-900/50 border-slate-800 hover:border-cyan-500 text-slate-300'
                            : 'bg-slate-50 border-slate-200 hover:border-emerald-500 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono font-bold">
                          <span>{hourStr}</span>
                          {isPeak && <span className="text-[9px] text-amber-500 font-sans font-medium">Malam</span>}
                        </div>
                        <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <PlusCircle className="w-3 h-3" />
                          <span>Kosong</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
