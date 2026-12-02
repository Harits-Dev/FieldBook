import { Booking, Court } from '../types';

/**
 * Format number into Indonesian Rupiah (IDR)
 */
export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format YYYY-MM-DD into Indonesian localized date string
 */
export function formatIndoDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format short date (e.g. "23 Sep 2026")
 */
export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Clean phone number to WhatsApp international format (62...)
 */
export function formatWhatsAppPhone(phone: string): string {
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  } else if (!cleaned.startsWith('62')) {
    cleaned = '62' + cleaned;
  }
  return cleaned;
}

/**
 * Generate WhatsApp message for customer sending proof & confirmation to Venue Owner
 */
export function generateCustomerToVenueWhatsAppUrl(booking: Booking, court?: Court): string {
  const venuePhone = court?.venueWhatsapp || booking.venueWhatsapp || '081234567890';
  const venueName = court?.venueName || 'Pemilik Gelanggang';
  const courtName = court ? court.name : 'Lapangan Olahraga';
  const paymentText = booking.paymentStatus === 'PAID' ? 'LUNAS (100%)' : `DP 50% (${formatIDR(booking.dpAmount)}) - Sisa: ${formatIDR(booking.remainingAmount)}`;

  const text = `*KONFIRMASI BOOKING & BUKTI BAYAR* 🏟️
Halo Tim *${venueName}*, saya telah melakukan reservasi melalui aplikasi:

📋 *ID Reservasi:* ${booking.id}
🏟️ *Lapangan:* ${courtName}
👤 *Nama Pemesan:* ${booking.customerName}
📞 *No. WhatsApp:* ${booking.customerPhone}
📅 *Tanggal Main:* ${formatIndoDate(booking.date)}
⏰ *Waktu Main:* ${booking.startTime} - ${booking.endTime} WIB (${booking.durationHours} Jam)
💰 *Total Biaya:* ${formatIDR(booking.totalPrice)}
💳 *Status Bayar:* *${paymentText}* via ${booking.paymentMethod}
${booking.notes ? `📝 *Catatan:* ${booking.notes}\n` : ''}
Bukti pembayaran sudah saya lampirkan. Mohon dicek dan dikonfirmasi reservasinya ya kak. Terima kasih! 🙏`;

  return `https://wa.me/${formatWhatsAppPhone(venuePhone)}?text=${encodeURIComponent(text)}`;
}

/**
 * Generate WhatsApp message for Venue Owner confirming booking back to Customer
 */
export function generateVenueToCustomerApprovalWhatsAppUrl(booking: Booking, court?: Court): string {
  const venueName = court?.venueName || 'Gelanggang Olahraga';
  const courtName = court ? court.name : 'Lapangan Olahraga';
  const paymentText = booking.paymentStatus === 'PAID' ? 'LUNAS (100%)' : `DP Terbayar (Sisa ${formatIDR(booking.remainingAmount)} bayar di kasir)`;

  const text = `*RESERVASI RESMI DISETUJUI & DIKONFIRMASI* ✅
Halo kak *${booking.customerName}*,

Kabar gembira! Reservasi Anda di *${venueName}* telah *DIKONFIRMASI* oleh pengelola:

🎟️ *ID Booking:* ${booking.id}
🏟️ *Lapangan:* ${courtName}
📅 *Tanggal Main:* ${formatIndoDate(booking.date)}
⏰ *Waktu:* ${booking.startTime} - ${booking.endTime} WIB (${booking.durationHours} Jam)
💰 *Status Pembayaran:* *${paymentText}*

Harap hadir 10-15 menit sebelum waktu main dimulai untuk persiapan dan pemanasan. Tunjukkan pesan ini saat tiba di resepsionis. Selamat bermain & junjung tinggi sportivitas! ⚽🏸🏆`;

  return `https://wa.me/${formatWhatsAppPhone(booking.customerPhone)}?text=${encodeURIComponent(text)}`;
}

/**
 * Generate friendly WhatsApp invoice / booking confirmation message
 */
export function generateWhatsAppMessage(booking: Booking, court?: Court): string {
  const courtName = court ? court.name : 'Lapangan FieldBook';
  const sportName = court ? court.sportType.toUpperCase() : 'OLAHRAGA';
  
  const paymentStatusText = 
    booking.paymentStatus === 'PAID' ? 'LUNAS (Lunas Penuh)' :
    booking.paymentStatus === 'DP' ? `DP Rp ${booking.dpAmount.toLocaleString('id-ID')} (Sisa: Rp ${booking.remainingAmount.toLocaleString('id-ID')})` :
    'BELUM BAYAR';

  const text = `*KONFIRMASI BOOKING FIELDBOOK* 🏟️
ID Reservasi: *${booking.id}*
-----------------------------------------
Halo kak *${booking.customerName}*, berikut detail booking lapangan Anda:

📌 *Lapangan:* ${courtName} (${sportName})
📅 *Tanggal:* ${formatIndoDate(booking.date)}
⏰ *Waktu:* ${booking.startTime} - ${booking.endTime} WIB (${booking.durationHours} Jam)
💰 *Total Biaya:* ${formatIDR(booking.totalPrice)}
💳 *Status Bayar:* *${paymentStatusText}*
📑 *Status Booking:* ${booking.bookingStatus}
${booking.notes ? `📝 *Catatan:* ${booking.notes}\n` : ''}
Harap hadir 10 menit sebelum jam main dimulai. Tunjukkan pesan atau kuitansi digital ini kepada operator resepsionis.

Terima kasih atas kepercayaannya bermain di arena kami! ⚽🏸🎾`;

  return `https://wa.me/${formatWhatsAppPhone(booking.customerPhone)}?text=${encodeURIComponent(text)}`;
}

/**
 * Generate a realistic JWT token with standard header, payload, and signature representation
 */
export function generateJwtToken(user: { id: string; email: string; role: string; name: string }): string {
  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    iss: 'fieldbook-backend-go',
    aud: 'fieldbook-frontend',
    iat: now,
    exp: now + 3600 * 24 * 7, // 7 days expiration
  };

  const base64Header = btoa(JSON.stringify(header)).replace(/=/g, '');
  const base64Payload = btoa(JSON.stringify(payload)).replace(/=/g, '');
  // Simulated HMAC-SHA256 signature hash
  const simulatedSignature = btoa(`sig_${user.id}_${now}_secure_pg_secret`).replace(/=/g, '').substring(0, 43);

  return `${base64Header}.${base64Payload}.${simulatedSignature}`;
}

/**
 * Decode JWT token payload safely
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payloadJson = atob(parts[1]);
    return JSON.parse(payloadJson);
  } catch {
    return null;
  }
}

/**
 * Parse hour number from HH:mm string (e.g. "14:00" -> 14)
 */
export function parseHour(timeStr: string): number {
  return parseInt(timeStr.split(':')[0], 10);
}


