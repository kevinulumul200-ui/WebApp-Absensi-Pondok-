import {
  ActivityType,
  AttendanceEntry,
  AttendanceOverrideMap,
  AttendanceStatus,
  KelasDiniyah,
  PrayerTime,
  Santri,
  SchoolSettings,
} from '../types/attendance';

export const STORAGE_KEYS = {
  AUTH: 'absensi_pesantren_auth_v1',
  SANTRI: 'absensi_pesantren_santri_v2',
  ATTENDANCE: 'absensi_pesantren_attendance_v2',
  SETTINGS: 'absensi_pesantren_settings_v1',
} as const;

export const DEFAULT_SETTINGS: SchoolSettings = {
  schoolName: 'PP. Abu Dzarrin Al Ridwan',
  shortName: 'Pesantren Abu Dzarrin Al Ridwan',
  adminName: 'Administrator',
  adminRole: 'Admin',
  adminId: 'ID 0001',
  academicYear: '2026 / 2027',
};

export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const DAY_NAMES_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export const PRAYER_TIMES: PrayerTime[] = [
  'Subuh',
  'Dhuhur',
  'Asar',
  'Magrib',
  'Isya',
];

export const KELAS_DINIYAH_LIST: KelasDiniyah[] = ['1B', '2B', '3B', '4B', '5B'];

export interface NgajiScheduleItem {
  malam: string;
  kitab: string;
  pengampu: string;
  /** JS getDay() indices (0=Minggu, 1=Senin, ..., 6=Sabtu) matching the malam */
  dayIndices: number[];
}

export const NGAJI_WETHON_SCHEDULE: NgajiScheduleItem[] = [
  {
    malam: 'Malam Senin, Selasa & Kamis',
    kitab: 'Fathul Qorib',
    pengampu: 'KH. Jauharul Manasik',
    dayIndices: [1, 2, 4],
  },
  {
    malam: 'Malam Rabu',
    kitab: "Ta'lim Muta'allim",
    pengampu: 'KH. Jauharul Mawahib',
    dayIndices: [3],
  },
  {
    malam: 'Malam Minggu',
    kitab: 'Jawahirul Kalamiyyah',
    pengampu: 'Gus Achid Sibly',
    dayIndices: [0],
  },
];

export function getNgajiScheduleForDate(
  year: number,
  month: number,
  day: number
): { dayName: string; kitab: string; pengampu: string; isLibur: boolean } {
  const dateObj = new Date(year, month - 1, day);
  const dow = dateObj.getDay();
  const dayName = DAY_NAMES_ID[dow];
  const matched = NGAJI_WETHON_SCHEDULE.find((item) =>
    item.dayIndices.includes(dow)
  );
  if (matched) {
    return {
      dayName,
      kitab: matched.kitab,
      pengampu: matched.pengampu,
      isLibur: false,
    };
  }
  return {
    dayName,
    kitab: 'Jadwal Rutin / Istirahat Wethon',
    pengampu: 'Pengurus Pondok',
    isLibur: true,
  };
}

export const AVAILABLE_YEARS = [2024, 2025, 2026, 2027, 2028];

export function getTodayParts(): {
  year: number;
  month: number;
  day: number;
  iso: string;
} {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  return {
    year,
    month,
    day,
    iso: formatDateISO(year, month, day),
  };
}

export function getDaysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function formatDateISO(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function isTodayDate(year: number, month: number, day: number): boolean {
  const today = getTodayParts();
  return today.year === year && today.month === month && today.day === day;
}

export function isFutureDate(year: number, month: number, day: number): boolean {
  const today = getTodayParts();
  if (year !== today.year) return year > today.year;
  if (month !== today.month) return month > today.month;
  return day > today.day;
}

export function isFutureMonth(year: number, month: number): boolean {
  const today = getTodayParts();
  if (year !== today.year) return year > today.year;
  return month > today.month;
}

export function isOngoingMonth(year: number, month: number): boolean {
  const today = getTodayParts();
  if (year !== today.year || month !== today.month) return false;
  return today.day < getDaysInMonth(month, year);
}

export function getElapsedDaysInMonth(month: number, year: number): number {
  const totalDays = getDaysInMonth(month, year);
  const today = getTodayParts();
  if (year > today.year || (year === today.year && month > today.month)) {
    return 0;
  }
  if (year === today.year && month === today.month) {
    return Math.min(today.day, totalDays);
  }
  return totalDays;
}

export function formatIndonesianDate(
  year: number,
  month: number,
  day: number
): string {
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}

export function formatJamIndonesia(raw?: string): string {
  if (!raw || raw === '-' || raw === 'Belum Absen') {
    return raw || 'Belum Absen';
  }
  if (raw.includes('WIB')) return raw;
  const cleaned = raw.replace(':', '.').trim();
  return `${cleaned} WIB`;
}

export function parseJamToHourMinute(raw?: string): {
  hour: string;
  minute: string;
} {
  if (!raw) return { hour: '13', minute: '45' };
  const match = raw.match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return { hour: '13', minute: '45' };
  return {
    hour: match[1].padStart(2, '0'),
    minute: match[2].padStart(2, '0'),
  };
}

const RAW_SANTRI_NAMES: string[] = [
  'Ahmad Maulana',
  'Muhammad Rizki',
  'Fahri Alfarizi',
  'Rizky Darmawan',
  'Abdul Rahman',
  'M. Fajar Hidayat',
  'Abdul Rohman',
  'Zainal Abidin',
  'Muhammad Ilham',
  'Bagus Saputra',
  'Syahru Ramadhan',
  'Dimas Pratama',
  'Naufal Hakim',
  'Luthfi Fauzan',
  'M. Yusuf Al-Faruq',
  'Daffa Kurniawan',
  'Hafizul Qurani',
  'Taufik Hidayatullah',
  'Irfan Maulana',
  'Hasan Basri',
  'Rafi Akbar',
  'Ahmad Fauzi',
  'Farhan Abdillah',
  'Iqbal Ramadhan',
  'Wahyu Nugroho',
  'Muhammad Fadil',
  'Salman Al-Farisi',
  'Rendi Setiawan',
  'Khairul Anam',
  'Yusuf Mansyur',
  "Imam Syafi'i",
  'M. Syahrul Mubarok',
  'Arief Budiman',
  'Saiful Bahri',
  'Kholilur Rahman',
  'Muhammad Ridwan',
  'Galih Permana',
  'Akmal Hidayat',
  'Bayu Segara',
  'Fikri Haikal',
  'M. Azharuddin',
  'Zulfikar Ali',
  'Bima Sakti',
  'Alif Pratama',
  'Habibie Rahman',
  'Wildan Muttaqin',
  'Lukman Hakim',
  'Firdaus Azizi',
  'Dani Kurnia',
  'Rian Syahputra',
  'M. Ardiansyah',
  'Teguh Prasetyo',
  'Hilmi Mubarok',
  'Rizal Effendi',
  'Adnan Khairi',
  'Surya Kusuma',
  'Amirul Mukminin',
  'Nizamuddin',
  'Khoirul Umam',
  'Azizul Hakim',
  'Fadhil Nuruddin',
  'Ilham Akbar',
  'M. Zaki Mubarak',
  'Reza Pahlevi',
  'Agus Salim',
  'Hendra Wijaya',
  'Syaiful Anwar',
  'Fathan Al-Ghozali',
  'M. Roziqin',
  'Thoriq Aziz',
  'Ubaidillah',
  "Anas Ma'ruf",
  'Farid Wajdi',
  'Iqbal Maulana',
  'Kamiluddin',
  'M. Najibullah',
  'Rasyid Ridho',
  'Sahrul Gunawan',
  'Tegar Iman',
  'Usman Affan',
  'Vicky Al-Amin',
  'Wahidin Syah',
  'Yasin Al-Hafidz',
  'Zidan Al-Kautsar',
  'M. Fatihul Ihsan',
];

const KAMAR_LIST = [
  'Al-Bukhori 01',
  'Al-Bukhori 02',
  'Al-Ghazali 01',
  'Al-Ghazali 02',
  "As-Syafi'i 01",
  "As-Syafi'i 02",
];

function assignKelasDiniyah(idx: number): KelasDiniyah {
  // 85 santri distributed evenly across 5 classes (17 santri each), oldest mostly higher or evenly spread
  const classIndex = idx % KELAS_DINIYAH_LIST.length;
  return KELAS_DINIYAH_LIST[classIndex];
}

export function createInitialSantriList(): Santri[] {
  const startMs = new Date(2021, 6, 12).getTime(); // July 12, 2021 (oldest)
  const dayStepMs = 19 * 24 * 60 * 60 * 1000;

  return RAW_SANTRI_NAMES.map((name, idx) => {
    const order = idx + 1;
    const regDate = new Date(startMs + idx * dayStepMs);
    const yyyy = regDate.getFullYear();
    const mm = String(regDate.getMonth() + 1).padStart(2, '0');
    const dd = String(regDate.getDate()).padStart(2, '0');

    return {
      id: `santri-${String(order).padStart(3, '0')}`,
      registrationOrder: order,
      registeredAt: `${yyyy}-${mm}-${dd}`,
      nis: `202${Math.min(6, 1 + Math.floor(idx / 18))}${String(order).padStart(3, '0')}`,
      name,
      kelasDiniyah: assignKelasDiniyah(idx),
      kamar: KAMAR_LIST[idx % KAMAR_LIST.length],
    };
  });
}

export function buildAttendanceKey(
  activity: ActivityType,
  subKey: string,
  dateISO: string,
  santriId: string
): string {
  return `${activity}__${subKey}__${dateISO}__${santriId}`;
}

function deterministicHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getBaselineAttendance(
  activity: ActivityType,
  subKey: string,
  dateISO: string,
  santri: Santri
): AttendanceEntry {
  const [yStr, mStr, dStr] = dateISO.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (isFutureDate(y, m, d)) {
    return { status: 'Belum Terlaksana', jamAbsen: '-' };
  }

  const h = deterministicHash(`${activity}:${subKey}:${dateISO}:${santri.id}`) % 100;

  if (activity === 'pulang_sekolah') {
    if (h < 76) {
      const minutes = 35 + (h % 25);
      const timeStr =
        minutes >= 60 ? `14.0${minutes - 60} WIB` : `13.${minutes} WIB`;
      return {
        status: 'Hadir',
        jamAbsen: timeStr,
      };
    }
    if (h < 82) {
      return { status: 'Izin', jamAbsen: '-' };
    }
    if (h < 88) {
      return { status: 'Sakit', jamAbsen: '-' };
    }
    if (h < 94) {
      return { status: 'Pulang', jamAbsen: '12.30 WIB' };
    }
    return { status: 'Alpha', jamAbsen: '-' };
  }

  if (activity === 'ngaji_wethon') {
    if (h < 79) return { status: 'Hadir' };
    if (h < 85) return { status: 'Sakit' };
    if (h < 89) return { status: 'Izin' };
    if (h < 93) return { status: 'Pulang' };
    return { status: 'Alpha' };
  }

  if (activity === 'diniyah') {
    if (h < 81) return { status: 'Hadir' };
    if (h < 86) return { status: 'Izin' };
    if (h < 90) return { status: 'Sakit' };
    if (h < 94) return { status: 'Pulang' };
    return { status: 'Alpha' };
  }

  // Jamaah (supports Hadir, Izin, Sakit, Alpha, Pulang, Terlambat)
  if (h < 80) return { status: 'Hadir' };
  if (h < 84) return { status: 'Izin' };
  if (h < 88) return { status: 'Sakit' };
  if (h < 92) return { status: 'Pulang' };
  if (h < 96) return { status: 'Terlambat' };
  return { status: 'Alpha' };
}

export function getEffectiveAttendance(
  overrides: AttendanceOverrideMap,
  activity: ActivityType,
  subKey: string,
  dateISO: string,
  santri: Santri
): AttendanceEntry {
  const [yStr, mStr, dStr] = dateISO.split('-');
  if (isFutureDate(Number(yStr), Number(mStr), Number(dStr))) {
    return { status: 'Belum Terlaksana', jamAbsen: '-' };
  }
  const key = buildAttendanceKey(activity, subKey, dateISO, santri.id);
  const entry = overrides[key] ?? getBaselineAttendance(activity, subKey, dateISO, santri);
  if (activity === 'pulang_sekolah' && entry.jamAbsen) {
    return {
      ...entry,
      jamAbsen: formatJamIndonesia(entry.jamAbsen),
    };
  }
  return entry;
}

function normalizeKelas(raw: unknown, idx: number): KelasDiniyah {
  if (typeof raw === 'string' && KELAS_DINIYAH_LIST.includes(raw as KelasDiniyah)) {
    return raw as KelasDiniyah;
  }
  return assignKelasDiniyah(idx);
}

export function loadStoredSantri(): Santri[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SANTRI);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, idx) => ({
          ...item,
          kelasDiniyah: normalizeKelas(item.kelasDiniyah, idx),
        }));
      }
    }
  } catch {
    // Fallback to initial seed
  }
  const seeded = createInitialSantriList();
  try {
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(seeded));
  } catch {
    // Ignore storage write errors
  }
  return seeded;
}

export function loadStoredOverrides(): AttendanceOverrideMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch {
    // Fallback to empty overrides
  }
  return {};
}

function normalizePesantrenName(value: string): string {
  return value.replace(/Al\s+Rid(?:waa|lwan)/gi, 'Al Ridwan');
}

export function loadStoredSettings(): SchoolSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const merged: SchoolSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      const normalized: SchoolSettings = {
        ...merged,
        schoolName: normalizePesantrenName(merged.schoolName),
        shortName: normalizePesantrenName(merged.shortName),
      };
      if (
        normalized.schoolName !== merged.schoolName ||
        normalized.shortName !== merged.shortName
      ) {
        try {
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(normalized));
        } catch {
          // Ignore storage write errors
        }
      }
      return normalized;
    }
  } catch {
    // Fallback to default settings
  }
  return DEFAULT_SETTINGS;
}

export function loadAuthState(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.AUTH) === 'true';
  } catch {
    return false;
  }
}

export function getStatusOptionsForActivity(
  activity: ActivityType
): AttendanceStatus[] {
  if (activity === 'jamaah') {
    return ['Hadir', 'Izin', 'Sakit', 'Alpha', 'Pulang', 'Terlambat'];
  }
  return ['Hadir', 'Izin', 'Sakit', 'Alpha', 'Pulang'];
}
