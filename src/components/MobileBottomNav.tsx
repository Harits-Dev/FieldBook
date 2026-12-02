import React from 'react';
import { 
  Calendar, 
  Table, 
  Layers, 
  FileSpreadsheet, 
  Search, 
  Lock, 
  PlusCircle,
  Home,
  Globe,
  Clock
} from 'lucide-react';
import { UITheme } from '../types';

interface MobileBottomNavProps {
  viewMode: 'customer' | 'admin';
  activeCustomerTab: 'book' | 'my_bookings' | 'availability';
  onSelectCustomerTab: (tab: 'book' | 'my_bookings' | 'availability') => void;
  onRequestAdminAccess: () => void;
  activeAdminTab: 'schedule' | 'bookings' | 'courts' | 'export' | 'backend';
  onSelectAdminTab: (tab: 'schedule' | 'bookings' | 'courts' | 'export' | 'backend') => void;
  onReturnToCustomer: () => void;
  currentTheme: UITheme;
  onNewBooking?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  viewMode,
  activeCustomerTab,
  onSelectCustomerTab,
  onRequestAdminAccess,
  activeAdminTab,
  onSelectAdminTab,
  onReturnToCustomer,
  currentTheme,
  onNewBooking,
}) => {
  return (
    <nav 
      aria-label="Navigasi Bawah Mobile"
      className={`fixed bottom-0 left-0 right-0 z-40 md:hidden border-t backdrop-blur-xl transition-all shadow-[0_-4px_20px_rgba(0,0,0,0.08)] ${
        currentTheme.isDark 
          ? 'bg-slate-950/95 border-slate-800/90 text-slate-300' 
          : 'bg-white/95 border-slate-200/90 text-slate-600 shadow-slate-900/5'
      }`}
    >
      <div className="flex items-center justify-around px-2 py-1.5 max-w-md mx-auto safe-area-bottom">
        {viewMode === 'customer' ? (
          <>
            {/* 1. Booking Mandiri (List Lapangan) */}
            <button
              onClick={() => onSelectCustomerTab('book')}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] ${
                activeCustomerTab === 'book'
                  ? currentTheme.isDark
                    ? 'text-cyan-400 font-bold bg-cyan-950/40'
                    : 'text-emerald-700 font-bold bg-emerald-50'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Home className={`w-5 h-5 mb-0.5 ${activeCustomerTab === 'book' ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] tracking-tight leading-none">Lapangan</span>
            </button>

            {/* 2. Lacak Tiket */}
            <button
              onClick={() => onSelectCustomerTab('my_bookings')}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] ${
                activeCustomerTab === 'my_bookings'
                  ? currentTheme.isDark
                    ? 'text-cyan-400 font-bold bg-cyan-950/40'
                    : 'text-emerald-700 font-bold bg-emerald-50'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Search className={`w-5 h-5 mb-0.5 ${activeCustomerTab === 'my_bookings' ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] tracking-tight leading-none">Tiket Saya</span>
            </button>

            {/* 3. Cek Jadwal */}
            <button
              onClick={() => onSelectCustomerTab('availability')}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] ${
                activeCustomerTab === 'availability'
                  ? currentTheme.isDark
                    ? 'text-cyan-400 font-bold bg-cyan-950/40'
                    : 'text-emerald-700 font-bold bg-emerald-50'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Calendar className={`w-5 h-5 mb-0.5 ${activeCustomerTab === 'availability' ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] tracking-tight leading-none">Jadwal</span>
            </button>

            {/* 4. Akses Admin Internal */}
            <button
              onClick={onRequestAdminAccess}
              className="flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              title="Akses Admin / Pengelola Gelanggang"
            >
              <Lock className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight leading-none">Admin</span>
            </button>
          </>
        ) : (
          <>
            {/* ADMIN BOTTOM NAV */}
            {/* 1. Jadwal Slot */}
            <button
              onClick={() => onSelectAdminTab('schedule')}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] ${
                activeAdminTab === 'schedule'
                  ? currentTheme.isDark
                    ? 'text-cyan-400 font-bold bg-cyan-950/40'
                    : 'text-slate-950 font-bold bg-slate-100'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Calendar className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight leading-none">Jadwal</span>
            </button>

            {/* 2. Data Booking */}
            <button
              onClick={() => onSelectAdminTab('bookings')}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] ${
                activeAdminTab === 'bookings'
                  ? currentTheme.isDark
                    ? 'text-cyan-400 font-bold bg-cyan-950/40'
                    : 'text-slate-950 font-bold bg-slate-100'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Table className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight leading-none">Booking</span>
            </button>

            {/* 3. Input Booking Quick Action */}
            {onNewBooking && (
              <button
                onClick={onNewBooking}
                className="flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] text-emerald-600 dark:text-emerald-400 font-bold"
                title="Input Booking Baru"
              >
                <PlusCircle className="w-5 h-5 mb-0.5 scale-110" />
                <span className="text-[10px] tracking-tight leading-none">+Booking</span>
              </button>
            )}

            {/* 4. Lapangan */}
            <button
              onClick={() => onSelectAdminTab('courts')}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] ${
                activeAdminTab === 'courts'
                  ? currentTheme.isDark
                    ? 'text-cyan-400 font-bold bg-cyan-950/40'
                    : 'text-slate-950 font-bold bg-slate-100'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Layers className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight leading-none">Lapangan</span>
            </button>

            {/* 5. Switch to Web Pelanggan */}
            <button
              onClick={onReturnToCustomer}
              className="flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[48px] text-emerald-600 dark:text-emerald-400"
              title="Kembali ke Tampilan Web Pelanggan"
            >
              <Globe className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight leading-none">Web</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
};
