export type MenuKey =
  | 'home'
  | 'pulang_sekolah'
  | 'diniyah'
  | 'jamaah'
  | 'ngaji_wethon'
  | 'laporan'
  | 'pengaturan';

export type ActivityType =
  | 'pulang_sekolah'
  | 'diniyah'
  | 'jamaah'
  | 'ngaji_wethon';

export type ReportMode = 'harian' | 'bulanan';

export type KelasDiniyah = '1B' | '2B' | '3B' | '4B' | '5B';

export type PrayerTime = 'Subuh' | 'Dhuhur' | 'Asar' | 'Magrib' | 'Isya';

export type AttendanceStatus =
  | 'Hadir'
  | 'Sakit'
  | 'Izin'
  | 'Pulang'
  | 'Alpha'
  | 'Terlambat'
  | 'Belum Absen'
  | 'Belum Terlaksana';

export interface Santri {
  id: string;
  registrationOrder: number;
  registeredAt: string; // YYYY-MM-DD
  nis: string;
  name: string;
  kelasDiniyah: KelasDiniyah;
  kamar: string;
}

export interface AttendanceEntry {
  status: AttendanceStatus;
  jamAbsen?: string;
}

export type AttendanceOverrideMap = Record<string, AttendanceEntry>;

export interface SchoolSettings {
  schoolName: string;
  shortName: string;
  adminName: string;
  adminRole: string;
  adminId: string;
  academicYear: string;
}

export interface FilterState {
  reportMode: ReportMode;
  day: number;
  month: number; // 1 - 12
  year: number;
}

export type ExportFileFormat = 'excel' | 'word' | 'pdf';

export interface PrintableReportData {
  schoolName: string;
  title: string;
  subtitle: string;
  periodLabel: string;
  modeLabel: string;
  note?: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}
