import { Booking, Court } from '../types';

/**
 * Generate standard RFC-5545 iCalendar (.ics) content for a booking
 */
export function generateICSContent(booking: Booking, court?: Court): string {
  const courtName = court ? court.name : 'Gelanggang Lapangan';
  const sportName = court ? court.sportType.toUpperCase() : 'OLAHRAGA';

  const [startH, startM] = (booking.startTime || '08:00').split(':').map((v) => parseInt(v, 10) || 0);
  const [endH, endM] = (booking.endTime || '09:00').split(':').map((v) => parseInt(v, 10) || 0);
  const [year, month, day] = (booking.date || '2026-01-01').split('-').map((v) => parseInt(v, 10) || 0);

  const pad = (n: number) => String(n).padStart(2, '0');

  // Format local date-time strings: YYYYMMDDTHHmm00
  const dtStart = `${year}${pad(month)}${pad(day)}T${pad(startH)}${pad(startM)}00`;
  const dtEnd = `${year}${pad(month)}${pad(day)}T${pad(endH)}${pad(endM)}00`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const summary = `Sewa Lapangan: ${courtName} (${sportName}) - FieldBook`;
  
  const paymentText = 
    booking.paymentStatus === 'PAID' ? 'LUNAS (PAID)' :
    booking.paymentStatus === 'DP' ? `DP Rp ${booking.dpAmount?.toLocaleString('id-ID')} (Sisa: Rp ${booking.remainingAmount?.toLocaleString('id-ID')})` :
    'BELUM BAYAR (UNPAID)';

  const descriptionLines = [
    `JADWAL SEWA LAPANGAN FIELDBOOK`,
    `ID Booking: ${booking.id}`,
    `Lapangan: ${courtName} (${sportName})`,
    `Nama Pemesan: ${booking.customerName}`,
    `No. WhatsApp: ${booking.customerPhone}`,
    `Waktu Main: ${booking.startTime} - ${booking.endTime} WIB (${booking.durationHours} Jam)`,
    `Total Biaya: Rp ${booking.totalPrice?.toLocaleString('id-ID')}`,
    `Status Bayar: ${paymentText}`,
    booking.notes ? `Catatan: ${booking.notes}` : '',
    `-----------------------------------------`,
    `Harap hadir 10 menit sebelum jadwal dimulai. Tunjukkan e-tiket digital kepada petugas di lokasi.`
  ].filter(Boolean);

  const formattedDescription = descriptionLines.join('\\n');
  const location = `${courtName}, Gelanggang Olahraga FieldBook`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FieldBook//Sports Booking System//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:FieldBook Jadwal Olahraga',
    'X-WR-TIMEZONE:Asia/Jakarta',
    'BEGIN:VEVENT',
    `UID:${booking.id}-${Date.now()}@fieldbook.app`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;TZID=Asia/Jakarta:${dtStart}`,
    `DTEND;TZID=Asia/Jakarta:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${formattedDescription}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    // 30 minutes before notification alarm
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Pengingat: Jadwal sewa lapangan 30 menit lagi!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  return icsLines.join('\r\n');
}

/**
 * Trigger immediate client-side download of the .ics file
 */
export function downloadICSFile(booking: Booking, court?: Court): void {
  const content = generateICSContent(booking, court);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `fieldbook-booking-${booking.id}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate direct Google Calendar web URL to add event in one click
 */
export function getGoogleCalendarUrl(booking: Booking, court?: Court): string {
  const courtName = court ? court.name : 'Gelanggang Lapangan';
  const sportName = court ? court.sportType.toUpperCase() : 'OLAHRAGA';

  const [startH, startM] = (booking.startTime || '08:00').split(':').map((v) => parseInt(v, 10) || 0);
  const [endH, endM] = (booking.endTime || '09:00').split(':').map((v) => parseInt(v, 10) || 0);
  const [year, month, day] = (booking.date || '2026-01-01').split('-').map((v) => parseInt(v, 10) || 0);

  const pad = (n: number) => String(n).padStart(2, '0');

  // Convert WIB (UTC+7) to UTC
  const utcStart = new Date(Date.UTC(year, month - 1, day, startH - 7, startM, 0));
  const utcEnd = new Date(Date.UTC(year, month - 1, day, endH - 7, endM, 0));

  const formatUtc = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

  const datesParam = `${formatUtc(utcStart)}/${formatUtc(utcEnd)}`;

  const title = `Sewa Lapangan: ${courtName} (${sportName}) - FieldBook`;
  const details = `ID Reservasi: ${booking.id}\nPemesan: ${booking.customerName}\nStatus Bayar: ${booking.paymentStatus}\nTotal: Rp ${booking.totalPrice?.toLocaleString('id-ID')}\nHarap hadir 10 menit sebelum mulai di ${courtName}.`;
  const location = `${courtName}, Gelanggang Olahraga FieldBook`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: datesParam,
    details: details,
    location: location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
