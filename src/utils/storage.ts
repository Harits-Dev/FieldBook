import { Booking, Court, User } from '../types';
import { generateJwtToken } from './formatters';

const STORAGE_KEY_BOOKINGS = 'fieldbook_bookings_v2';
const STORAGE_KEY_COURTS = 'fieldbook_courts_v2';
const STORAGE_KEY_USER = 'fieldbook_active_user_v2';
const STORAGE_KEY_QUERY_LOG = 'fieldbook_query_logs_v2';

export const COURT_MEDIA_MAP: Record<string, { imageUrl: string; images: string[]; description: string }> = {
  'court-futsal-a': {
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1529900241929-5ed53a431361?auto=format&fit=crop&w=1200&q=80',
    ],
    description: 'Lapangan futsal indoor standar turnamen nasional dengan lantai interlock vinyl empuk anti-cedera, dilengkapi pencahayaan LED sorot merata dan tribun penonton nyaman.'
  },
  'court-futsal-b': {
    imageUrl: 'https://images.unsplash.com/photo-1529900241929-5ed53a431361?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1529900241929-5ed53a431361?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    ],
    description: 'Lapangan futsal berkarpet rumput sintetis monofilament 50mm premium dengan bantalan karet lentur. Sangat cocok untuk pertandingan santai (fun football).'
  },
  'court-badminton-1': {
    imageUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1521537634581-0dced2fedc92?auto=format&fit=crop&w=1200&q=80',
    ],
    description: 'Hall bulutangkis tertutup berstandar BWF dengan lantai kayu parket jati solid, plafon tinggi 11 meter bebas silau angin, serta pencahayaan LED profesional di sisi lapangan.'
  },
  'court-minisoccer-1': {
    imageUrl: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1529900241929-5ed53a431361?auto=format&fit=crop&w=1200&q=80',
    ],
    description: 'Arena mini soccer outdoor ukuran 7 vs 7 dengan rumput sintetis FIFA Quality Pro 60mm, lampu sorot stadium Philips 1000W terang benderang malam hari, shower air hangat dan kafe.'
  },
  'court-tennis-1': {
    imageUrl: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1200&q=80',
    ],
    description: 'Lapangan tenis hardcourt outdoor 9 lapis akrilik DecoTurf dengan pantulan bola presisi tinggi, jaring net standar ITF, dan pencahayaan malam memadai.'
  },
  'court-basket-1': {
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505666287802-930983d09de1?auto=format&fit=crop&w=1200&q=80',
    ],
    description: 'Lapangan basket indoor lantai kayu maple bersuspensi FIBA Level 1, ring hidrolik pegas ganda, shot clock digital 24 detik, dan tribun penonton 200 kursi.'
  },
};

export const INITIAL_COURTS: Court[] = [
  {
    id: 'court-futsal-a',
    name: 'Lapangan Futsal A (Vinyl Pro)',
    sportType: 'futsal',
    surfaceType: 'Interlock Vinyl Polypropylene 16mm',
    hourlyRate: 150000,
    peakHourlyRate: 200000,
    openHour: 7,
    closeHour: 24,
    facilities: ['Lampu LED Sorot 400W', 'Gawang Standar BFN', 'Papan Skor Digital', 'Rompi Tim Gratis', 'Tribun Penonton'],
    status: 'available',
    badgeColor: 'emerald',
    imageUrl: COURT_MEDIA_MAP['court-futsal-a'].imageUrl,
    images: COURT_MEDIA_MAP['court-futsal-a'].images,
    description: COURT_MEDIA_MAP['court-futsal-a'].description,
    venueName: 'Champion Arena Sports',
    venueWhatsapp: '081234567890',
    ownerId: 'usr-owner-01',
    location: 'Kebayoran Baru, Jakarta Selatan',
  },
  {
    id: 'court-futsal-b',
    name: 'Lapangan Futsal B (Sintetis)',
    sportType: 'futsal',
    surfaceType: 'Rumput Sintetis Monofilament 50mm',
    hourlyRate: 130000,
    peakHourlyRate: 180000,
    openHour: 7,
    closeHour: 24,
    facilities: ['Lampu Sorot LED', 'Jaring Pengaman Keliling', 'Bola Specs Gratis', 'Area Bench Cadangan'],
    status: 'available',
    badgeColor: 'teal',
    imageUrl: COURT_MEDIA_MAP['court-futsal-b'].imageUrl,
    images: COURT_MEDIA_MAP['court-futsal-b'].images,
    description: COURT_MEDIA_MAP['court-futsal-b'].description,
    venueName: 'Champion Arena Sports',
    venueWhatsapp: '081234567890',
    ownerId: 'usr-owner-01',
    location: 'Kebayoran Baru, Jakarta Selatan',
  },
  {
    id: 'court-badminton-1',
    name: 'Badminton Hall 1 (Kayu Parquet)',
    sportType: 'badminton',
    surfaceType: 'Solid Parquet Teak Wood BWF Certified',
    hourlyRate: 75000,
    peakHourlyRate: 100000,
    openHour: 7,
    closeHour: 23,
    facilities: ['Karpet BWF Standar', 'Plafon Tinggi 11 Meter Bebas Silau', 'Kursi Wasit', 'AC & Exhaust Fan'],
    status: 'available',
    badgeColor: 'blue',
    imageUrl: COURT_MEDIA_MAP['court-badminton-1'].imageUrl,
    images: COURT_MEDIA_MAP['court-badminton-1'].images,
    description: COURT_MEDIA_MAP['court-badminton-1'].description,
    venueName: 'Champion Arena Sports',
    venueWhatsapp: '081234567890',
    ownerId: 'usr-owner-01',
    location: 'Kebayoran Baru, Jakarta Selatan',
  },
  {
    id: 'court-minisoccer-1',
    name: 'Mini Soccer Arena (Rumput Sintetis)',
    sportType: 'minisoccer',
    surfaceType: 'Rumput Sintetis FIFA Quality Pro 60mm',
    hourlyRate: 350000,
    peakHourlyRate: 500000,
    openHour: 6,
    closeHour: 24,
    facilities: ['Lampu Sorot Stadium Philips 1000W', 'Ruang Ganti AC & Shower Air Panas', 'Sound System', 'Kantin & Kafe'],
    status: 'available',
    badgeColor: 'green',
    imageUrl: COURT_MEDIA_MAP['court-minisoccer-1'].imageUrl,
    images: COURT_MEDIA_MAP['court-minisoccer-1'].images,
    description: COURT_MEDIA_MAP['court-minisoccer-1'].description,
    venueName: 'Gelora Senayan Pro',
    venueWhatsapp: '081987654321',
    ownerId: 'usr-owner-02',
    location: 'Gelora Bung Karno, Senayan',
  },
  {
    id: 'court-tennis-1',
    name: 'Lapangan Tenis Outdoor Hardcourt',
    sportType: 'tennis',
    surfaceType: 'DecoTurf Acrylic Hard Court 9 Layers',
    hourlyRate: 120000,
    peakHourlyRate: 170000,
    openHour: 6,
    closeHour: 22,
    facilities: ['Net Standar ITF', 'Lampu Lapangan Malam', 'Area Kanopi Istirahat', 'Koneksi Air Bersih'],
    status: 'available',
    badgeColor: 'amber',
    imageUrl: COURT_MEDIA_MAP['court-tennis-1'].imageUrl,
    images: COURT_MEDIA_MAP['court-tennis-1'].images,
    description: COURT_MEDIA_MAP['court-tennis-1'].description,
    venueName: 'Gelora Senayan Pro',
    venueWhatsapp: '081987654321',
    ownerId: 'usr-owner-02',
    location: 'Gelora Bung Karno, Senayan',
  },
  {
    id: 'court-basket-1',
    name: 'Lapangan Basket Indoor',
    sportType: 'basketball',
    surfaceType: 'Maple Wood Spring Floor FIBA Level 1',
    hourlyRate: 180000,
    peakHourlyRate: 250000,
    openHour: 8,
    closeHour: 23,
    facilities: ['Ring Hidrolik Perbasi', 'Shot Clock Digital 24 Detik', 'Locker Room', 'Tribun 200 Kursi'],
    status: 'available',
    badgeColor: 'purple',
    imageUrl: COURT_MEDIA_MAP['court-basket-1'].imageUrl,
    images: COURT_MEDIA_MAP['court-basket-1'].images,
    description: COURT_MEDIA_MAP['court-basket-1'].description,
    venueName: 'Gelora Senayan Pro',
    venueWhatsapp: '081987654321',
    ownerId: 'usr-owner-02',
    location: 'Gelora Bung Karno, Senayan',
  },
];

export const DEMO_USERS: User[] = [
  {
    id: 'usr-admin-01',
    name: 'Hendra Kusuma, S.Kom',
    email: 'hendra.admin@fieldbook.id',
    role: 'super_admin',
    avatarInitials: 'HK',
  },
  {
    id: 'usr-operator-01',
    name: 'Rian Pratama',
    email: 'rian.ops@fieldbook.id',
    role: 'staff_operator',
    avatarInitials: 'RP',
  },
  {
    id: 'usr-cust-01',
    name: 'Budi Santoso',
    email: 'budi.santoso@gmail.com',
    role: 'customer',
    avatarInitials: 'BS',
  },
];

// Helper to calculate end time
export function calculateEndTime(startTime: string, duration: number): string {
  const [h, m] = startTime.split(':').map(Number);
  const endHour = (h + duration);
  const endHourStr = endHour < 10 ? `0${endHour}` : `${endHour}`;
  return `${endHourStr}:${m < 10 ? `0${m}` : m}`;
}

export function parseHour(timeStr: string): number {
  return parseInt(timeStr.split(':')[0], 10);
}

// Generate realistic mock bookings
function getInitialBookings(): Booking[] {
  const today = new Date().toISOString().slice(0, 10);
  
  // Yesterday & Tomorrow
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yesterday = d.toISOString().slice(0, 10);
  
  const dTomorrow = new Date();
  dTomorrow.setDate(dTomorrow.getDate() + 1);
  const tomorrow = dTomorrow.toISOString().slice(0, 10);

  return [
    {
      id: 'BK-202610-091',
      courtId: 'court-futsal-a',
      customerName: 'FC Bintang Muda Jakarta',
      customerPhone: '081233445566',
      customerEmail: 'bintang.muda@gmail.com',
      date: today,
      startTime: '19:00',
      durationHours: 2,
      endTime: '21:00',
      pricePerHour: 200000,
      totalPrice: 400000,
      dpAmount: 200000,
      remainingAmount: 200000,
      paymentStatus: 'DP',
      paymentMethod: 'QRIS',
      bookingStatus: 'PENDING_APPROVAL',
      notes: 'Sudah transfer DP via QRIS. Mohon konfirmasi jadwal ya min.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByName: 'FC Bintang Muda',
      venueWhatsapp: '081234567890',
    },
    {
      id: 'BK-202610-092',
      courtId: 'court-futsal-b',
      customerName: 'Komunitas Futsal Kemang',
      customerPhone: '081399887711',
      customerEmail: 'kemang.futsal@gmail.com',
      date: tomorrow,
      startTime: '20:00',
      durationHours: 2,
      endTime: '22:00',
      pricePerHour: 180000,
      totalPrice: 360000,
      dpAmount: 360000,
      remainingAmount: 0,
      paymentStatus: 'PAID',
      paymentMethod: 'TRANSFER_BCA',
      bookingStatus: 'PENDING_APPROVAL',
      notes: 'Bayar Lunas via BCA. Mohon dicek bukti transfer di WA.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByName: 'Komunitas Futsal Kemang',
      venueWhatsapp: '081234567890',
    },
    {
      id: 'BK-202609-001',
      courtId: 'court-futsal-a',
      customerName: 'Komunitas Futsal Garuda FC',
      customerPhone: '081288992211',
      customerEmail: 'garuda.fc@gmail.com',
      date: today,
      startTime: '19:00',
      durationHours: 2,
      endTime: '21:00',
      pricePerHour: 200000,
      totalPrice: 400000,
      dpAmount: 400000,
      remainingAmount: 0,
      paymentStatus: 'PAID',
      paymentMethod: 'QRIS',
      bookingStatus: 'CONFIRMED',
      notes: 'Sparing antar divisi mingguan, butuh 2 set rompi (merah & hijau).',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      createdByName: 'Rian Pratama, S.Kom',
    },
    {
      id: 'BK-202609-002',
      courtId: 'court-badminton-1',
      customerName: 'Ahmad Fauzi & Rekan',
      customerPhone: '085712345678',
      customerEmail: 'ahmad.fauzi@yahoo.com',
      date: today,
      startTime: '15:00',
      durationHours: 2,
      endTime: '17:00',
      pricePerHour: 75000,
      totalPrice: 150000,
      dpAmount: 100000,
      remainingAmount: 50000,
      paymentStatus: 'DP',
      paymentMethod: 'TRANSFER_BCA',
      bookingStatus: 'CONFIRMED',
      notes: 'Latihan ganda campuran, bawa shuttlecock sendiri.',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
      createdByName: 'Dimas Setiawan',
    },
    {
      id: 'BK-202609-003',
      courtId: 'court-minisoccer-1',
      customerName: 'Alumni SMA 1 Mandiri',
      customerPhone: '082199887766',
      customerEmail: 'alumni.sma1@outlook.com',
      date: today,
      startTime: '20:00',
      durationHours: 2,
      endTime: '22:00',
      pricePerHour: 500000,
      totalPrice: 1000000,
      dpAmount: 500000,
      remainingAmount: 500000,
      paymentStatus: 'DP',
      paymentMethod: 'TRANSFER_MANDIRI',
      bookingStatus: 'CONFIRMED',
      notes: 'Reuni fun match. Mohon lampu sorot full power dan ruang ganti shower siap.',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      createdByName: 'Rian Pratama, S.Kom',
    },
    {
      id: 'BK-202609-004',
      courtId: 'court-tennis-1',
      customerName: 'Dr. Hendra Wijaya',
      customerPhone: '081377884433',
      customerEmail: 'hendra.wijaya@klinik.co.id',
      date: today,
      startTime: '07:00',
      durationHours: 2,
      endTime: '09:00',
      pricePerHour: 120000,
      totalPrice: 240000,
      dpAmount: 240000,
      remainingAmount: 0,
      paymentStatus: 'PAID',
      paymentMethod: 'QRIS',
      bookingStatus: 'COMPLETED',
      notes: 'Latihan privat pagi bersama pelatih.',
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      createdByName: 'Dimas Setiawan',
    },
    {
      id: 'BK-202609-005',
      courtId: 'court-futsal-b',
      customerName: 'PT Telkom Regional Squad',
      customerPhone: '087811223344',
      customerEmail: 'csr.sport@telkom.id',
      date: tomorrow,
      startTime: '18:00',
      durationHours: 2,
      endTime: '20:00',
      pricePerHour: 180000,
      totalPrice: 360000,
      dpAmount: 0,
      remainingAmount: 360000,
      paymentStatus: 'UNPAID',
      paymentMethod: 'CASH',
      bookingStatus: 'PENDING',
      notes: 'Bayar tunai di resepsionis sebelum kick-off.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByName: 'Budi Santoso',
    },
    {
      id: 'BK-202609-006',
      courtId: 'court-basket-1',
      customerName: 'Thunderbolt Basketball Club',
      customerPhone: '081900112233',
      customerEmail: 'thunderbolt.bball@gmail.com',
      date: yesterday,
      startTime: '16:00',
      durationHours: 3,
      endTime: '19:00',
      pricePerHour: 180000,
      totalPrice: 540000,
      dpAmount: 540000,
      remainingAmount: 0,
      paymentStatus: 'PAID',
      paymentMethod: 'TRANSFER_BCA',
      bookingStatus: 'COMPLETED',
      notes: 'Sparing persiapan turnamen daerah.',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      createdByName: 'Rian Pratama, S.Kom',
    },
  ];
}

export interface SqlQueryLog {
  id: string;
  timestamp: string;
  action: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
  query: string;
  params: unknown[];
  latencyMs: number;
}

// Global state in localStorage
export function getStoredCourts(): Court[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COURTS);
    let list: Court[] = raw ? JSON.parse(raw) : INITIAL_COURTS;
    // Ensure every court has default image, venue metadata and media if missing
    list = list.map((c) => {
      const media = COURT_MEDIA_MAP[c.id];
      const initialMatch = INITIAL_COURTS.find((ic) => ic.id === c.id);
      return {
        ...c,
        imageUrl: c.imageUrl || media?.imageUrl || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
        images: c.images && c.images.length > 0 ? c.images : (media?.images || [media?.imageUrl || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80']),
        description: c.description || media?.description || 'Lapangan olahraga berkualitas dengan fasilitas lengkap dan terawat.',
        venueName: c.venueName || initialMatch?.venueName || 'Champion Arena Sports',
        venueWhatsapp: c.venueWhatsapp || initialMatch?.venueWhatsapp || '081234567890',
        ownerId: c.ownerId || initialMatch?.ownerId || 'usr-owner-01',
        location: c.location || initialMatch?.location || 'Kebayoran Baru, Jakarta Selatan',
      };
    });
    return list;
  } catch {
    return INITIAL_COURTS;
  }
}

export function saveCourts(courts: Court[]): void {
  localStorage.setItem(STORAGE_KEY_COURTS, JSON.stringify(courts));
}

export function getStoredBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BOOKINGS);
    if (!raw) {
      const initial = getInitialBookings();
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return getInitialBookings();
  }
}

export function saveBookings(bookings: Booking[]): void {
  localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
}

export function getStoredUser(): User {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) {
      const defaultUser = {
        ...DEMO_USERS[0],
        token: generateJwtToken(DEMO_USERS[0]),
      };
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(defaultUser));
      return defaultUser;
    }
    return JSON.parse(raw);
  } catch {
    const defaultUser = {
      ...DEMO_USERS[0],
      token: generateJwtToken(DEMO_USERS[0]),
    };
    return defaultUser;
  }
}

export function saveStoredUser(user: User): void {
  const userWithToken = {
    ...user,
    token: user.token || generateJwtToken(user),
  };
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userWithToken));
}

// SQL Query Logs for Neon DB / Golang architecture demonstrator
export function getQueryLogs(): SqlQueryLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUERY_LOG);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function appendQueryLog(action: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE', query: string, params: unknown[]): void {
  try {
    const logs = getQueryLogs();
    const newLog: SqlQueryLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      action,
      query,
      params,
      latencyMs: Math.floor(Math.random() * 8) + 2, // 2-10ms simulated Neon DB connection latency
    };
    const updated = [newLog, ...logs].slice(0, 50); // Keep last 50 queries
    localStorage.setItem(STORAGE_KEY_QUERY_LOG, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

/**
 * Check if a requested time slot conflicts with existing active bookings for the same court and date.
 */
export function isSlotConflicting(
  bookings: Booking[],
  courtId: string,
  date: string,
  startTime: string,
  durationHours: number,
  excludeBookingId?: string
): { conflict: boolean; conflictingBooking?: Booking; message?: string } {
  const startH = parseHour(startTime);
  const endH = startH + durationHours;

  const courtBookings = bookings.filter(
    (b) =>
      b.courtId === courtId &&
      b.date === date &&
      b.bookingStatus !== 'CANCELLED' &&
      b.id !== excludeBookingId
  );

  for (const b of courtBookings) {
    const bStartH = parseHour(b.startTime);
    const bEndH = parseHour(b.endTime);

    // Overlap condition:
    // (startA < endB) && (endA > startB)
    if (startH < bEndH && endH > bStartH) {
      return {
        conflict: true,
        conflictingBooking: b,
        message: `Jadwal bentrok dengan reservasi ${b.id} (${b.customerName}, jam ${b.startTime} - ${b.endTime})`,
      };
    }
  }

  return { conflict: false };
}
