import * as XLSX from 'xlsx';
import { Booking, Court } from '../types';
import { formatIndoDate, formatIDR } from './formatters';

export interface ExcelExportOptions {
  startDate?: string;
  endDate?: string;
  courtId?: string;
  paymentStatus?: string;
  bookingStatus?: string;
  reportTitle?: string;
}

export function exportBookingsToExcel(
  bookings: Booking[],
  courts: Court[],
  options: ExcelExportOptions = {}
): { success: boolean; filename: string; count: number } {
  // 1. Filter bookings according to options
  let filtered = [...bookings];

  if (options.startDate) {
    filtered = filtered.filter((b) => b.date >= options.startDate!);
  }
  if (options.endDate) {
    filtered = filtered.filter((b) => b.date <= options.endDate!);
  }
  if (options.courtId && options.courtId !== 'ALL') {
    filtered = filtered.filter((b) => b.courtId === options.courtId);
  }
  if (options.paymentStatus && options.paymentStatus !== 'ALL') {
    filtered = filtered.filter((b) => b.paymentStatus === options.paymentStatus);
  }
  if (options.bookingStatus && options.bookingStatus !== 'ALL') {
    filtered = filtered.filter((b) => b.bookingStatus === options.bookingStatus);
  }

  // Sort by date and startTime descending
  filtered.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.startTime.localeCompare(b.startTime);
  });

  const courtMap = new Map<string, Court>();
  courts.forEach((c) => courtMap.set(c.id, c));

  // Compute key summary totals
  const totalRevenue = filtered.reduce((acc, b) => acc + (b.paymentStatus === 'PAID' ? b.totalPrice : b.dpAmount), 0);
  const potentialTotal = filtered.reduce((acc, b) => acc + b.totalPrice, 0);
  const totalDp = filtered.reduce((acc, b) => acc + b.dpAmount, 0);
  const totalRemaining = filtered.reduce((acc, b) => acc + b.remainingAmount, 0);
  const paidCount = filtered.filter((b) => b.paymentStatus === 'PAID').length;
  const dpCount = filtered.filter((b) => b.paymentStatus === 'DP').length;
  const unpaidCount = filtered.filter((b) => b.paymentStatus === 'UNPAID').length;

  // Prepare Rows for Sheet 1: Detail Transaksi
  const headerMeta = [
    ['FIELDBOOK — SISTEM INFORMASI & BOOKING LAPANGAN'],
    ['LAPORAN TRANSAKSI RESERVASI LAPANGAN (EXPORT EXCEL)'],
    [`Tanggal Export: ${new Date().toLocaleString('id-ID')}`],
    [`Filter Periode: ${options.startDate ? formatIndoDate(options.startDate) : 'Semua'} s/d ${options.endDate ? formatIndoDate(options.endDate) : 'Semua'}`],
    [''],
    // Summary Cards block in Excel
    ['RINGKASAN EKSEKUTIF'],
    ['Total Reservasi', filtered.length, 'Total Omzet Realisasi', totalRevenue],
    ['Lunas Penuh', paidCount, 'Total Uang Muka (DP)', totalDp],
    ['Status DP', dpCount, 'Sisa Piutang', totalRemaining],
    ['Belum Bayar', unpaidCount, 'Potensi Nilai Kontrak', potentialTotal],
    [''],
  ];

  const tableHeaders = [
    'No',
    'ID Booking',
    'Tanggal Main',
    'Jam Mulai',
    'Jam Selesai',
    'Durasi (Jam)',
    'Nama Lapangan',
    'Tipe Olahraga',
    'Nama Pemesan',
    'No WhatsApp / Kontak',
    'Email',
    'Tarif / Jam (Rp)',
    'Total Biaya (Rp)',
    'DP Terbayar (Rp)',
    'Sisa Tagihan (Rp)',
    'Status Pembayaran',
    'Metode Bayar',
    'Status Booking',
    'Catatan Khusus',
    'Waktu Reservasi Dibuat',
  ];

  const tableRows = filtered.map((b, index) => {
    const court = courtMap.get(b.courtId);
    return [
      index + 1,
      b.id,
      b.date,
      b.startTime,
      b.endTime,
      b.durationHours,
      court ? court.name : b.courtId,
      court ? court.sportType.toUpperCase() : '-',
      b.customerName,
      b.customerPhone,
      b.customerEmail || '-',
      b.pricePerHour,
      b.totalPrice,
      b.dpAmount,
      b.remainingAmount,
      b.paymentStatus === 'PAID' ? 'LUNAS' : b.paymentStatus === 'DP' ? 'DP' : 'BELUM BAYAR',
      b.paymentMethod,
      b.bookingStatus,
      b.notes || '-',
      new Date(b.createdAt).toLocaleString('id-ID'),
    ];
  });

  const fullSheet1Data = [...headerMeta, tableHeaders, ...tableRows];
  const worksheet1 = XLSX.utils.aoa_to_sheet(fullSheet1Data);

  // Set column widths for optimal reading
  worksheet1['!cols'] = [
    { wch: 6 },  // No
    { wch: 18 }, // ID Booking
    { wch: 13 }, // Tanggal
    { wch: 11 }, // Jam Mulai
    { wch: 11 }, // Jam Selesai
    { wch: 12 }, // Durasi
    { wch: 22 }, // Nama Lapangan
    { wch: 14 }, // Tipe Olahraga
    { wch: 22 }, // Nama Pemesan
    { wch: 18 }, // WhatsApp
    { wch: 24 }, // Email
    { wch: 16 }, // Tarif
    { wch: 16 }, // Total Biaya
    { wch: 16 }, // DP
    { wch: 16 }, // Sisa
    { wch: 18 }, // Status Bayar
    { wch: 16 }, // Metode
    { wch: 16 }, // Status Booking
    { wch: 28 }, // Catatan
    { wch: 22 }, // Waktu Dibuat
  ];

  // Prepare Sheet 2: Rekapitulasi per Lapangan
  const courtStatsHeaders = [
    'ID Lapangan',
    'Nama Lapangan',
    'Tipe Olahraga',
    'Jenis Permukaan',
    'Tarif Reguler / Jam',
    'Tarif Malam / Peak',
    'Jumlah Booking',
    'Total Jam Terpakai',
    'Total Pendapatan (Rp)',
  ];

  const courtStatsRows = courts.map((c) => {
    const courtBookings = filtered.filter((b) => b.courtId === c.id);
    const totalHours = courtBookings.reduce((acc, b) => acc + b.durationHours, 0);
    const revenue = courtBookings.reduce((acc, b) => acc + (b.paymentStatus === 'PAID' ? b.totalPrice : b.dpAmount), 0);
    return [
      c.id,
      c.name,
      c.sportType.toUpperCase(),
      c.surfaceType,
      c.hourlyRate,
      c.peakHourlyRate,
      courtBookings.length,
      totalHours,
      revenue,
    ];
  });

  const worksheet2 = XLSX.utils.aoa_to_sheet([
    ['REKAPITULASI PENGGUNAAN & PENDAPATAN PER LAPANGAN'],
    [''],
    courtStatsHeaders,
    ...courtStatsRows,
  ]);

  worksheet2['!cols'] = [
    { wch: 14 },
    { wch: 24 },
    { wch: 16 },
    { wch: 22 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 18 },
    { wch: 22 },
  ];

  // Create workbook and append sheets
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet1, 'Data Transaksi Booking');
  XLSX.utils.book_append_sheet(workbook, worksheet2, 'Rekapitulasi Lapangan');

  // Generate filename
  const timestamp = new Date().toISOString().slice(0, 10);
  const filename = `Laporan_Booking_FieldBook_${timestamp}.xlsx`;

  // Trigger download
  XLSX.writeFile(workbook, filename);

  return {
    success: true,
    filename,
    count: filtered.length,
  };
}
