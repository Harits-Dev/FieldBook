export type SportType = 'futsal' | 'badminton' | 'minisoccer' | 'tennis' | 'basketball' | 'padel';

export type PaymentStatus = 'UNPAID' | 'DP' | 'PAID';
export type PaymentMethod = 'QRIS' | 'TRANSFER_BCA' | 'TRANSFER_MANDIRI' | 'TRANSFER_BRI' | 'CASH';
export type BookingStatus = 'CONFIRMED' | 'PENDING' | 'PENDING_APPROVAL' | 'COMPLETED' | 'CANCELLED';

export interface Court {
  id: string;
  name: string;
  sportType: SportType;
  surfaceType: string;
  hourlyRate: number; // in IDR
  peakHourlyRate: number; // in IDR (after 18:00 or weekend)
  openHour: number; // 7
  closeHour: number; // 24
  facilities: string[];
  status: 'available' | 'maintenance';
  badgeColor: string;
  imageUrl?: string;
  images?: string[];
  description?: string;
  venueName?: string;
  venueWhatsapp?: string;
  ownerId?: string;
  location?: string;
}

export interface Booking {
  id: string; // e.g. "BK-202609-001"
  courtId: string;
  customerName: string;
  customerPhone: string; // WhatsApp format (e.g. 08123456789)
  customerEmail: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:00 (e.g. "14:00")
  durationHours: number; // 1, 2, 3
  endTime: string; // HH:00 (e.g. "16:00")
  pricePerHour: number;
  totalPrice: number;
  dpAmount: number;
  remainingAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  bookingStatus: BookingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdByName?: string;
  venueWhatsapp?: string;
}

export type UserRole = 'super_admin' | 'staff_operator' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  token?: string;
  avatarInitials: string;
}

export type UIThemeId = 'emerald' | 'minimalist' | 'sunset' | 'indigo' | 'cyber' | 'midnight';

export interface UITheme {
  id: UIThemeId;
  name: string;
  tagline: string;
  previewColor: string;
  primary: string;
  primaryHover: string;
  primaryLight: string;
  accentText: string;
  accentBorder: string;
  bgBase: string;
  bgCard: string;
  borderCard: string;
  isDark?: boolean;
}
