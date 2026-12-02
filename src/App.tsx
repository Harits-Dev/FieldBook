import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardStats } from './components/DashboardStats';
import { CourtSlotGrid } from './components/CourtSlotGrid';
import { BookingTable } from './components/BookingTable';
import { CourtManagementModal } from './components/CourtManagementModal';
import { BookingModal } from './components/BookingModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { InvoiceModal } from './components/InvoiceModal';
import { ExcelExportModal } from './components/ExcelExportModal';
import { AuthModal } from './components/AuthModal';
import { BackendConsole } from './components/BackendConsole';
import { CustomerPortal } from './components/CustomerPortal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Booking, Court, UIThemeId, User } from './types';
import { UI_THEMES } from './utils/theme';
import { 
  getStoredBookings, 
  getStoredCourts, 
  getStoredUser, 
  saveBookings, 
  saveCourts, 
  saveStoredUser,
  appendQueryLog
} from './utils/storage';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  // Mode View: 'customer' (Booking Mandiri) or 'admin' (Panel Pengelola)
  const [viewMode, setViewMode] = useState<'customer' | 'admin'>('customer');

  // Application Data States
  const [courts, setCourts] = useState<Court[]>(() => getStoredCourts());
  const [bookings, setBookings] = useState<Booking[]>(() => getStoredBookings());
  const [currentUser, setCurrentUser] = useState<User>(() => getStoredUser());
  const [themeId, setThemeId] = useState<UIThemeId>(() => {
    const saved = localStorage.getItem('fieldbook_theme_id');
    if (saved && (saved in UI_THEMES)) {
      return saved as UIThemeId;
    }
    return 'emerald';
  });
  const [activeTab, setActiveTab] = useState<'schedule' | 'bookings' | 'courts' | 'export' | 'backend'>('schedule');
  const [customerTab, setCustomerTab] = useState<'book' | 'my_bookings' | 'availability'>('book');

  // Modals & Active Selections
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [slotDefaults, setSlotDefaults] = useState<{ courtId?: string; date?: string; startTime?: string }>({});

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null);

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const currentTheme = UI_THEMES[themeId] || UI_THEMES.emerald;

  // Persist theme & synchronize document dark mode class
  useEffect(() => {
    localStorage.setItem('fieldbook_theme_id', themeId);
    if (currentTheme.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeId, currentTheme.isDark]);

  // Handlers for CRUD Operations
  const handleOpenNewBooking = (courtId?: string, date?: string, startTime?: string) => {
    setEditingBooking(null);
    setSlotDefaults({ courtId, date, startTime });
    setIsBookingModalOpen(true);
  };

  const handleEditBooking = (booking: Booking) => {
    setEditingBooking(booking);
    setSlotDefaults({});
    setIsBookingModalOpen(true);
  };

  const handleSaveBooking = (bookingData: Partial<Booking>) => {
    if (editingBooking) {
      // EDIT BOOKING
      const updatedList = bookings.map((b) => {
        if (b.id === editingBooking.id) {
          return {
            ...b,
            ...bookingData,
            updatedAt: new Date().toISOString(),
          } as Booking;
        }
        return b;
      });

      setBookings(updatedList);
      saveBookings(updatedList);

      // Record simulated PostgreSQL parameterized query log
      appendQueryLog(
        'UPDATE',
        'UPDATE bookings SET customer_name = $1, date = $2, start_time = $3, end_time = $4, payment_status = $5 WHERE id = $6 RETURNING *;',
        [bookingData.customerName, bookingData.date, bookingData.startTime, bookingData.endTime, bookingData.paymentStatus, editingBooking.id]
      );

      showToast(`Reservasi ${editingBooking.id} berhasil diperbarui.`);
    } else {
      // INPUT BOOKING BARU
      const newIdNumber = Math.floor(100 + Math.random() * 900);
      const newId = `BK-${new Date().toISOString().slice(0, 7).replace('-', '')}-${newIdNumber}`;

      const newBooking: Booking = {
        id: newId,
        courtId: bookingData.courtId!,
        customerName: bookingData.customerName!,
        customerPhone: bookingData.customerPhone!,
        customerEmail: bookingData.customerEmail || '',
        date: bookingData.date!,
        startTime: bookingData.startTime!,
        durationHours: bookingData.durationHours!,
        endTime: bookingData.endTime!,
        pricePerHour: bookingData.pricePerHour!,
        totalPrice: bookingData.totalPrice!,
        dpAmount: bookingData.dpAmount || 0,
        remainingAmount: bookingData.remainingAmount || 0,
        paymentStatus: bookingData.paymentStatus || 'PAID',
        paymentMethod: bookingData.paymentMethod || 'QRIS',
        bookingStatus: bookingData.bookingStatus || 'CONFIRMED',
        notes: bookingData.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdByName: currentUser.name,
      };

      const updatedList = [newBooking, ...bookings];
      setBookings(updatedList);
      saveBookings(updatedList);

      // Record simulated PostgreSQL parameterized query log
      appendQueryLog(
        'INSERT',
        'INSERT INTO bookings (id, court_id, customer_name, customer_phone, date, start_time, duration_hours, end_time, total_price, payment_status, booking_status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id;',
        [newId, newBooking.courtId, newBooking.customerName, newBooking.customerPhone, newBooking.date, newBooking.startTime, newBooking.durationHours, newBooking.endTime, newBooking.totalPrice, newBooking.paymentStatus, newBooking.bookingStatus]
      );

      showToast(`Booking baru ${newId} berhasil disimpan.`);
    }

    setIsBookingModalOpen(false);
    setEditingBooking(null);
  };

  const handleDeleteTrigger = (booking: Booking) => {
    setBookingToDelete(booking);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmPermanentDelete = (bookingId: string) => {
    const updated = bookings.filter((b) => b.id !== bookingId);
    setBookings(updated);
    saveBookings(updated);

    appendQueryLog(
      'DELETE',
      'DELETE FROM bookings WHERE id = $1;',
      [bookingId]
    );

    setIsDeleteModalOpen(false);
    setBookingToDelete(null);
    showToast(`Reservasi ${bookingId} telah dihapus permanen.`);
  };

  const handleCancelBookingOnly = (bookingId: string) => {
    const updated = bookings.map((b) => {
      if (b.id === bookingId) {
        return {
          ...b,
          bookingStatus: 'CANCELLED' as const,
          updatedAt: new Date().toISOString(),
        };
      }
      return b;
    });

    setBookings(updated);
    saveBookings(updated);

    appendQueryLog(
      'UPDATE',
      "UPDATE bookings SET booking_status = 'CANCELLED', updated_at = NOW() WHERE id = $1;",
      [bookingId]
    );

    setIsDeleteModalOpen(false);
    setBookingToDelete(null);
    showToast(`Status booking ${bookingId} telah diubah menjadi CANCELLED.`);
  };

  const handleViewInvoice = (booking: Booking) => {
    setInvoiceBooking(booking);
    setIsInvoiceModalOpen(true);
  };

  const handleUpdateCourt = (updatedCourt: Court) => {
    const updated = courts.map((c) => (c.id === updatedCourt.id ? updatedCourt : c));
    setCourts(updated);
    saveCourts(updated);
    showToast(`Tarif ${updatedCourt.name} berhasil diperbarui.`);
  };

  const handleSwitchUser = (user: User) => {
    setCurrentUser(user);
    saveStoredUser(user);
    setIsAuthModalOpen(false);
    showToast(`Beralih ke akun ${user.name} (${user.role}).`);
  };

  const handleLogout = () => {
    showToast('Sesi akun di-reset.');
    setIsAuthModalOpen(true);
  };

  const handleCustomerBook = (newBookingData: Partial<Booking>) => {
    const booking = newBookingData as Booking;
    const updated = [booking, ...bookings];
    setBookings(updated);
    saveBookings(updated);

    appendQueryLog(
      'INSERT',
      'INSERT INTO bookings (id, court_id, customer_name, customer_phone, date, start_time, duration_hours, end_time, total_price, payment_status, booking_status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id;',
      [booking.id, booking.courtId, booking.customerName, booking.customerPhone, booking.date, booking.startTime, booking.durationHours, booking.endTime, booking.totalPrice, booking.paymentStatus, booking.bookingStatus]
    );

    showToast(`Booking berhasil! Kode Tiket: ${booking.id}`);
  };

  const courtForInvoice = invoiceBooking ? courts.find((c) => c.id === invoiceBooking.courtId) : undefined;

  return (
    <div className={`min-h-screen transition-colors ${currentTheme.bgBase} ${currentTheme.isDark ? 'dark text-slate-100' : 'text-slate-900'}`}>
      
      {/* Top Bar Navigation */}
      <Navbar
        viewMode={viewMode}
        onRequestAdminAccess={() => setIsAdminLoginModalOpen(true)}
        onReturnToCustomer={() => setViewMode('customer')}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentTheme={currentTheme}
        setThemeId={setThemeId}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        onNewBooking={() => handleOpenNewBooking()}
      />

      {/* Main Content Viewport */}
      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-6 pb-28 md:pb-8">
        
        {/* CUSTOMER SELF-SERVICE VIEW */}
        {viewMode === 'customer' ? (
          <CustomerPortal
            courts={courts}
            bookings={bookings}
            currentTheme={currentTheme}
            onCustomerBook={handleCustomerBook}
            onSwitchToAdmin={() => setIsAdminLoginModalOpen(true)}
            activeTab={customerTab}
            onTabChange={setCustomerTab}
          />
        ) : (
          /* ADMIN & OPERATOR MANAGEMENT VIEW */
          <>
            {/* KPI Dashboard Cards (Always visible on Schedule & Data Booking tabs) */}
            {(activeTab === 'schedule' || activeTab === 'bookings') && (
              <DashboardStats
                bookings={bookings}
                courts={courts}
                currentTheme={currentTheme}
                onOpenExportModal={() => setIsExportModalOpen(true)}
                onNewBooking={() => handleOpenNewBooking()}
              />
            )}

            {/* Tab 1: Interactive Schedule & Slot Grid */}
            {activeTab === 'schedule' && (
              <CourtSlotGrid
                bookings={bookings}
                courts={courts}
                currentTheme={currentTheme}
                onSelectSlot={(cId, date, hour) => handleOpenNewBooking(cId, date, hour)}
                onViewBooking={(b) => handleViewInvoice(b)}
              />
            )}

            {/* Tab 2: Full CRUD Data Booking Table */}
            {activeTab === 'bookings' && (
              <BookingTable
                bookings={bookings}
                courts={courts}
                currentTheme={currentTheme}
                currentUser={currentUser}
                onEditBooking={handleEditBooking}
                onDeleteBooking={handleDeleteTrigger}
                onViewInvoice={handleViewInvoice}
                onNewBooking={() => handleOpenNewBooking()}
                onOpenExportModal={() => setIsExportModalOpen(true)}
              />
            )}

            {/* Tab 3: Court & Tariff Catalog */}
            {activeTab === 'courts' && (
              <CourtManagementModal
                courts={courts}
                currentTheme={currentTheme}
                currentUser={currentUser}
                onUpdateCourt={handleUpdateCourt}
                onSelectCourtForBooking={(cId) => handleOpenNewBooking(cId)}
              />
            )}

            {/* Tab 4: Excel Export Hub */}
            {activeTab === 'export' && (
              <div className="space-y-4">
                <div className={`p-5 rounded-2xl border ${
                  currentTheme.isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                }`}>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Pusat Export Laporan Excel (.xlsx)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Download laporan rekapitulasi pembukuan finansial dan jadwal booking dalam format spreadsheet asli.
                  </p>
                  <div className="mt-4">
                    <button
                      onClick={() => setIsExportModalOpen(true)}
                      className={`px-4 py-2.5 rounded-lg text-xs font-semibold shadow-xs flex items-center gap-2 ${currentTheme.primary}`}
                    >
                      Buka Pengaturan Filter & Download Excel
                    </button>
                  </div>
                </div>

                {/* Preview of data that will be exported */}
                <BookingTable
                  bookings={bookings}
                  courts={courts}
                  currentTheme={currentTheme}
                  currentUser={currentUser}
                  onEditBooking={handleEditBooking}
                  onDeleteBooking={handleDeleteTrigger}
                  onViewInvoice={handleViewInvoice}
                  onNewBooking={() => handleOpenNewBooking()}
                  onOpenExportModal={() => setIsExportModalOpen(true)}
                />
              </div>
            )}

            {/* Tab 5: Backend Engine, Golang, Neon DB PostgreSQL & Docker Console */}
            {activeTab === 'backend' && (
              <BackendConsole currentTheme={currentTheme} />
            )}
          </>
        )}

      </main>

      {/* Modals */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => {
          setIsBookingModalOpen(false);
          setEditingBooking(null);
        }}
        onSave={handleSaveBooking}
        courts={courts}
        allBookings={bookings}
        editingBooking={editingBooking}
        initialCourtId={slotDefaults.courtId}
        initialDate={slotDefaults.date}
        initialStartTime={slotDefaults.startTime}
        currentTheme={currentTheme}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setBookingToDelete(null);
        }}
        booking={bookingToDelete}
        courts={courts}
        onConfirmDelete={handleConfirmPermanentDelete}
        onCancelBookingOnly={handleCancelBookingOnly}
        currentTheme={currentTheme}
      />

      <InvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => {
          setIsInvoiceModalOpen(false);
          setInvoiceBooking(null);
        }}
        booking={invoiceBooking}
        court={courtForInvoice}
        currentTheme={currentTheme}
      />

      <ExcelExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        bookings={bookings}
        courts={courts}
        currentTheme={currentTheme}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onSelectUser={handleSwitchUser}
        currentTheme={currentTheme}
      />

      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => setIsAdminLoginModalOpen(false)}
        onSuccess={() => {
          setViewMode('admin');
          showToast('Selamat datang di Panel Pengelola & Admin FieldBook.');
        }}
        currentTheme={currentTheme}
      />

      {/* Toast Floating Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-4 sm:bottom-5 sm:right-5 z-50 animate-bounce duration-300">
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950 font-medium text-xs shadow-2xl border border-slate-700 dark:border-cyan-400">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 dark:text-slate-950" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        viewMode={viewMode}
        activeCustomerTab={customerTab}
        onSelectCustomerTab={(tab) => setCustomerTab(tab)}
        onRequestAdminAccess={() => setIsAdminLoginModalOpen(true)}
        activeAdminTab={activeTab}
        onSelectAdminTab={(tab) => setActiveTab(tab)}
        onReturnToCustomer={() => setViewMode('customer')}
        currentTheme={currentTheme}
        onNewBooking={viewMode === 'admin' ? () => handleOpenNewBooking() : undefined}
      />

      {/* Footer */}
      <footer className="mt-12 sm:mt-16 border-t border-slate-200 dark:border-slate-800/80 py-8 pb-28 md:pb-8 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700 dark:text-slate-200">FieldBook</span>
            <span aria-hidden="true">·</span>
            <span>Sistem Booking Gelanggang Olahraga Modern</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span>Golang Fiber 1.22</span>
            <span aria-hidden="true">·</span>
            <span>PostgreSQL 16 (Neon DB Port 5432)</span>
            <span aria-hidden="true">·</span>
            <span>JWT Auth Guard</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
