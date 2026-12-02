import React, { useState } from 'react';
import { 
  Calendar, 
  Table, 
  FileSpreadsheet, 
  Layers, 
  Server, 
  Palette, 
  User as UserIcon, 
  LogOut, 
  ShieldCheck,
  Plus,
  Lock,
  ArrowLeft,
  Check,
  Menu,
  X,
  Building2,
  Activity
} from 'lucide-react';
import { UITheme, UIThemeId, User } from '../types';
import { UI_THEMES } from '../utils/theme';

interface NavbarProps {
  viewMode: 'customer' | 'admin';
  onRequestAdminAccess: () => void;
  onReturnToCustomer: () => void;
  activeTab: 'schedule' | 'bookings' | 'courts' | 'export' | 'backend';
  setActiveTab: (tab: 'schedule' | 'bookings' | 'courts' | 'export' | 'backend') => void;
  currentTheme: UITheme;
  setThemeId: (id: UIThemeId) => void;
  currentUser: User;
  onOpenAuth: () => void;
  onLogout: () => void;
  onNewBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  onRequestAdminAccess,
  onReturnToCustomer,
  activeTab,
  setActiveTab,
  currentTheme,
  setThemeId,
  currentUser,
  onOpenAuth,
  onLogout,
  onNewBooking,
}) => {
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const adminNavLinks = [
    { id: 'schedule' as const, label: 'Jadwal Slot', icon: Calendar },
    { id: 'bookings' as const, label: 'Data Booking', icon: Table },
    { id: 'courts' as const, label: 'Daftar Lapangan', icon: Layers },
    { id: 'export' as const, label: 'Export Excel', icon: FileSpreadsheet },
    { id: 'backend' as const, label: 'PostgreSQL & Go', icon: Server },
  ];

  return (
    <header className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
      currentTheme.isDark 
        ? 'bg-slate-950/90 border-slate-800 text-slate-100' 
        : 'bg-white/95 border-slate-200/90 text-slate-900 shadow-xs'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center font-black text-base sm:text-lg shrink-0 ${
              viewMode === 'customer'
                ? 'bg-emerald-600 text-white shadow-emerald-500/20 shadow-md'
                : currentTheme.isDark 
                  ? 'bg-cyan-500 text-slate-950 shadow-cyan-500/20 shadow-md' 
                  : 'bg-slate-900 text-white'
            }`}>
              FB
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-base sm:text-lg font-extrabold tracking-tight block leading-tight">FieldBook</span>
                {viewMode === 'customer' ? (
                  <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 font-bold whitespace-nowrap">
                    Pelanggan
                  </span>
                ) : (
                  <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 font-bold whitespace-nowrap">
                    Pengelola
                  </span>
                )}
              </div>
              <span className="hidden sm:block text-[11px] text-slate-400 font-medium leading-none mt-0.5">
                {viewMode === 'customer' ? 'Booking Lapangan Online Mandiri' : 'Sistem Manajemen & Pembukuan'}
              </span>
            </div>
          </div>
        </div>

        {/* Center Navigation */}
        {viewMode === 'admin' ? (
          /* Admin Tabs */
          <nav className="hidden lg:flex items-center gap-1">
            {adminNavLinks.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
                    isActive
                      ? currentTheme.isDark
                        ? 'bg-cyan-500/15 text-cyan-400 font-semibold'
                        : 'bg-slate-100 text-slate-900 font-semibold'
                      : currentTheme.isDark
                        ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        ) : (
          /* Customer Clean Highlights */
          <div className="hidden md:flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Slot Real-time & Payment Gateway Aktif
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
            <span className="text-slate-500 dark:text-slate-400">
              Konfirmasi & E-Tiket Instan
            </span>
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          
          {/* Theme / Template Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setShowThemePicker(!showThemePicker);
                setShowUserMenu(false);
              }}
              className={`p-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                currentTheme.isDark
                  ? 'border-slate-800 hover:bg-slate-900 text-slate-300'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
              title="Ganti Template UI/UX"
              aria-label="Pilih Template UI"
            >
              <Palette className="w-4 h-4 text-slate-500" />
              <span className="hidden md:inline text-xs font-medium">{currentTheme.name}</span>
            </button>

            {showThemePicker && (
              <div className={`absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-xl z-50 transition-all ${
                currentTheme.isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
              }`}>
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                  <p className="text-xs font-semibold">Pilih Template UI/UX</p>
                  <p className="text-[11px] text-slate-400">Pilihan tema visual modern & minimalis</p>
                </div>
                {(Object.keys(UI_THEMES) as UIThemeId[]).map((tId) => {
                  const t = UI_THEMES[tId];
                  const isCurrent = currentTheme.id === tId;
                  return (
                    <button
                      key={tId}
                      onClick={() => {
                        setThemeId(tId);
                        setShowThemePicker(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        isCurrent 
                          ? currentTheme.isDark ? 'bg-slate-800 text-cyan-400' : 'bg-slate-100 text-slate-900 font-semibold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span 
                          className="w-3.5 h-3.5 rounded-full shrink-0" 
                          style={{ backgroundColor: t.previewColor }}
                        />
                        <div>
                          <div className="font-medium">{t.name}</div>
                          <div className="text-[10px] text-slate-400 leading-tight">{t.tagline.slice(0, 32)}...</div>
                        </div>
                      </div>
                      {isCurrent && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* MODE SPECIFIC RIGHT BUTTONS */}
          {viewMode === 'customer' ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onRequestAdminAccess}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all cursor-pointer shadow-2xs"
                title="Masuk ke Panel Pengelola & Admin"
              >
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Akses Admin</span>
              </button>

              {/* User Account / Role Trigger */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowThemePicker(false);
                  }}
                  className={`flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    currentTheme.isDark
                      ? 'border-slate-800 hover:bg-slate-900 text-slate-200'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-slate-800 text-white dark:bg-emerald-500 dark:text-slate-950 flex items-center justify-center font-bold text-[10px]">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="hidden md:block text-left">
                    <span className="font-semibold block leading-tight max-w-[85px] truncate">{currentUser.name}</span>
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider block leading-none">
                      {currentUser.role.replace('_', ' ')}
                    </span>
                  </div>
                </button>

                {showUserMenu && (
                  <div className={`absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-xl z-50 ${
                    currentTheme.isDark
                      ? 'bg-slate-900 border-slate-800 text-slate-100'
                      : 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
                  }`}>
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                      <div className="font-semibold text-xs text-slate-900 dark:text-slate-100">{currentUser.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{currentUser.email}</div>
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Role: {currentUser.role.replace('_', ' ')}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenAuth();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Ganti Akun Demo / JWT</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Reset Sesi</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Admin Mode buttons: Return to Customer + User + Input Booking */
            <>
              {/* Back to Customer view */}
              <button
                onClick={onReturnToCustomer}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer"
                title="Lihat tampilan katalog pelanggan mandiri"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tampilan Pelanggan</span>
              </button>

              {/* User Account / Role Trigger */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowThemePicker(false);
                  }}
                  className={`flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    currentTheme.isDark
                      ? 'border-slate-800 hover:bg-slate-900 text-slate-200'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-slate-800 text-white dark:bg-cyan-500 dark:text-slate-950 flex items-center justify-center font-bold text-[10px]">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="hidden md:block text-left">
                    <span className="font-semibold block leading-tight max-w-[85px] truncate">{currentUser.name}</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block leading-none">
                      {currentUser.role.replace('_', ' ')}
                    </span>
                  </div>
                </button>

                {showUserMenu && (
                  <div className={`absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-xl z-50 ${
                    currentTheme.isDark
                      ? 'bg-slate-900 border-slate-800 text-slate-100'
                      : 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
                  }`}>
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                      <div className="font-semibold text-xs text-slate-900 dark:text-slate-100">{currentUser.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{currentUser.email}</div>
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Role: {currentUser.role.replace('_', ' ')}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenAuth();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Ganti Akun Demo / JWT</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Reset Sesi</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Primary Action Button: Input Booking Manual */}
              <button
                onClick={onNewBooking}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl shadow-xs transition-all whitespace-nowrap ${currentTheme.primary}`}
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Input Booking</span>
              </button>
            </>
          )}

          {/* Mobile Menu Hamburger Button (Replaces horizontal slide on mobile) */}
          <button
            onClick={() => {
              setIsMobileMenuOpen(!isMobileMenuOpen);
              setShowThemePicker(false);
              setShowUserMenu(false);
            }}
            className={`p-2 rounded-xl text-xs font-medium border flex items-center justify-center transition-colors lg:hidden ${
              currentTheme.isDark
                ? 'border-slate-800 hover:bg-slate-900 text-slate-300'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
            aria-label={isMobileMenuOpen ? 'Tutup Menu Navigasi' : 'Buka Menu Navigasi'}
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-rose-500" />
            ) : (
              <Menu className="w-5 h-5 text-slate-700 dark:text-slate-200" />
            )}
          </button>

        </div>
      </div>

      {/* Mobile Navbar Dropdown Menu (No horizontal slide, clean vertical navbar) */}
      {isMobileMenuOpen && (
        <div className={`lg:hidden border-t px-4 py-3 space-y-2 transition-all shadow-2xl ${
          currentTheme.isDark 
            ? 'border-slate-800 bg-slate-950 text-slate-100' 
            : 'border-slate-200 bg-white text-slate-900 shadow-slate-200/60'
        }`}>
          {viewMode === 'admin' ? (
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 py-1">
                Menu Pengelola Gelanggang
              </div>
              {adminNavLinks.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? currentTheme.isDark
                          ? 'bg-cyan-500/15 text-cyan-400 font-bold'
                          : 'bg-slate-100 text-slate-900 font-bold'
                        : currentTheme.isDark
                          ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onNewBooking();
                  }}
                  className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold shadow-xs ${currentTheme.primary}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Input Booking Baru</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onReturnToCustomer();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-100 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Buka Web Pelanggan Mandiri</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 py-1">
                Navigasi Portal Pelanggan
              </div>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onRequestAdminAccess();
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200"
              >
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-slate-400" />
                  <span>Masuk Panel Pengelola (Admin)</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">PIN</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
