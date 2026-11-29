import { useMemo, useState } from 'react';
import {
  CalendarClock,
  Download,
  Info,
  Pencil,
  Search,
  Users,
} from 'lucide-react';
import {
  formatDateISO,
  formatIndonesianDate,
  getDaysInMonth,
  getElapsedDaysInMonth,
  getEffectiveAttendance,
  getTodayParts,
  isFutureDate,
  isFutureMonth,
  isOngoingMonth,
  MONTH_NAMES,
  PRAYER_TIMES,
} from '../data/seedData';
import {
  AttendanceEntry,
  AttendanceOverrideMap,
  AttendanceStatus,
  FilterState,
  PrayerTime,
  PrintableReportData,
  Santri,
  SchoolSettings,
} from '../types/attendance';
import { DownloadReportModal } from './DownloadReportModal';
import { FilterToolbar } from './FilterToolbar';
import { KonfirmasiKehadiranModal } from './KonfirmasiKehadiranModal';
import { StatusBadge } from './StatusBadge';

interface JamaahViewProps {
  santriList: Santri[];
  overrides: AttendanceOverrideMap;
  settings: SchoolSettings;
  onUpdateAttendance: (
    activity: 'jamaah',
    subKey: string,
    dateISO: string,
    santriId: string,
    entry: AttendanceEntry
  ) => void;
  onPreparePrint: (report: PrintableReportData) => void;
  onNotify: (msg: string) => void;
}

export function JamaahView({
  santriList,
  overrides,
  settings,
  onUpdateAttendance,
  onPreparePrint,
  onNotify,
}: JamaahViewProps) {
  const today = getTodayParts();
  const [filters, setFilters] = useState<FilterState>({
    reportMode: 'harian',
    day: today.day,
    month: today.month,
    year: today.year,
  });
  const [activePrayer, setActivePrayer] = useState<PrayerTime>('Subuh');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTarget, setEditingTarget] = useState<{
    santri: Santri;
    day: number;
  } | null>(null);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const orderedSantri = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...santriList]
      .sort((a, b) => a.registrationOrder - b.registrationOrder)
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.kelasDiniyah.toLowerCase().includes(q)
      );
  }, [santriList, searchQuery]);

  const daysInMonth = getDaysInMonth(filters.month, filters.year);
  const elapsedDays = getElapsedDaysInMonth(filters.month, filters.year);
  const selectedDayFuture = isFutureDate(
    filters.year,
    filters.month,
    filters.day
  );
  const selectedMonthFuture = isFutureMonth(filters.year, filters.month);
  const selectedMonthOngoing = isOngoingMonth(filters.year, filters.month);

  const dayColumns = useMemo(
    () => Array.from({ length: daysInMonth }, (_, i) => i + 1),
    [daysInMonth]
  );

  const activeDateISO = formatDateISO(filters.year, filters.month, filters.day);
  const activeDateLabel = formatIndonesianDate(
    filters.year,
    filters.month,
    filters.day
  );
  const monthYearLabel = `${MONTH_NAMES[filters.month - 1]} ${filters.year}`;

  const handleSaveEdit = (status: AttendanceStatus, jamAbsen?: string) => {
    if (!editingTarget) return;
    const targetISO = formatDateISO(
      filters.year,
      filters.month,
      editingTarget.day
    );
    onUpdateAttendance('jamaah', activePrayer, targetISO, editingTarget.santri.id, {
      status,
      jamAbsen,
    });
    onNotify(
      `Absensi Jamaah ${activePrayer} ${editingTarget.santri.name} (Tgl ${editingTarget.day}) diperbarui: ${status}.`
    );
    setEditingTarget(null);
  };

  const editingModalISO = editingTarget
    ? formatDateISO(filters.year, filters.month, editingTarget.day)
    : activeDateISO;
  const editingModalRecord = editingTarget
    ? getEffectiveAttendance(
        overrides,
        'jamaah',
        activePrayer,
        editingModalISO,
        editingTarget.santri
      )
    : null;

  const getMatrixCellMeta = (status: AttendanceStatus) => {
    switch (status) {
      case 'Hadir':
        return {
          code: 'H',
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
        };
      case 'Izin':
        return {
          code: 'I',
          cls: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
        };
      case 'Sakit':
        return {
          code: 'S',
          cls: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
        };
      case 'Pulang':
        return {
          code: 'P',
          cls: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
        };
      case 'Terlambat':
        return {
          code: 'T',
          cls: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
        };
      case 'Belum Terlaksana':
        return {
          code: '-',
          cls: 'bg-slate-50 text-slate-400 border-slate-200 border-dashed cursor-not-allowed',
        };
      default:
        return {
          code: 'A',
          cls: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
        };
    }
  };

  const isDownloadBlocked =
    (filters.reportMode === 'harian' && selectedDayFuture) ||
    (filters.reportMode === 'bulanan' && selectedMonthFuture);

  const blockedMessage =
    filters.reportMode === 'harian'
      ? `Mohon maaf, laporan harian Jamaah ${activePrayer} untuk tanggal ${activeDateLabel} belum dapat diunduh karena tanggal tersebut belum terlaksana. Silakan pilih tanggal hari ini atau tanggal sebelumnya.`
      : `Mohon maaf, laporan matriks bulanan Jamaah ${activePrayer} untuk periode ${monthYearLabel} belum dapat diunduh karena bulan tersebut belum dimulai.`;

  const exportReport: PrintableReportData = useMemo(() => {
    if (filters.reportMode === 'harian') {
      return {
        schoolName: settings.schoolName,
        title: `Laporan Absensi Jamaah — ${activePrayer}`,
        subtitle: `Presensi Sholat Berjamaah ${activePrayer}`,
        periodLabel: activeDateLabel,
        modeLabel: 'Harian',
        headers: ['No', 'Nama Santri', 'Kelas', 'Keterangan Kehadiran'],
        rows: orderedSantri.map((santri, idx) => {
          const rec = getEffectiveAttendance(
            overrides,
            'jamaah',
            activePrayer,
            activeDateISO,
            santri
          );
          return [
            idx + 1,
            santri.name,
            `Kelas ${santri.kelasDiniyah}`,
            rec.status,
          ];
        }),
      };
    }

    const headers = [
      'No',
      'Nama Santri',
      'Kelas',
      ...dayColumns.map((d) => String(d)),
      'H',
      'I',
      'S',
      'P',
      'T',
      'A',
    ];
    const rows = orderedSantri.map((santri, idx) => {
      let hCount = 0;
      let iCount = 0;
      let sCount = 0;
      let pCount = 0;
      let tCount = 0;
      let aCount = 0;
      const cells = dayColumns.map((d) => {
        if (isFutureDate(filters.year, filters.month, d)) {
          return '-';
        }
        const iso = formatDateISO(filters.year, filters.month, d);
        const rec = getEffectiveAttendance(
          overrides,
          'jamaah',
          activePrayer,
          iso,
          santri
        );
        if (rec.status === 'Hadir') {
          hCount++;
          return 'H';
        }
        if (rec.status === 'Izin') {
          iCount++;
          return 'I';
        }
        if (rec.status === 'Sakit') {
          sCount++;
          return 'S';
        }
        if (rec.status === 'Pulang') {
          pCount++;
          return 'P';
        }
        if (rec.status === 'Terlambat') {
          tCount++;
          return 'T';
        }
        aCount++;
        return 'A';
      });
      return [
        idx + 1,
        santri.name,
        santri.kelasDiniyah,
        ...cells,
        hCount,
        iCount,
        sCount,
        pCount,
        tCount,
        aCount,
      ];
    });

    return {
      schoolName: settings.schoolName,
      title: `Matriks Bulanan Jamaah — ${activePrayer}`,
      subtitle: `Presensi Sholat Berjamaah ${activePrayer} (Tanggal 1 - ${daysInMonth})`,
      periodLabel: monthYearLabel,
      modeLabel: 'Bulanan',
      note: selectedMonthOngoing
        ? `Bulan sedang berjalan: tercatat s/d tanggal ${today.day} (${elapsedDays}/${daysInMonth} hari). Tanggal ${
            today.day + 1
          }–${daysInMonth} belum terlaksana ditandai '-'. Kode: H=Hadir, I=Izin, S=Sakit, P=Pulang, T=Terlambat, A=Alpha.`
        : `Kode: H=Hadir, I=Izin, S=Sakit, P=Pulang, T=Terlambat, A=Alpha.`,
      headers,
      rows,
    };
  }, [
    filters.reportMode,
    filters.year,
    filters.month,
    settings.schoolName,
    activePrayer,
    activeDateLabel,
    activeDateISO,
    monthYearLabel,
    orderedSantri,
    overrides,
    dayColumns,
    daysInMonth,
    elapsedDays,
    selectedMonthOngoing,
    today.day,
  ]);

  return (
    <div className="space-y-4">
      <FilterToolbar
        filters={filters}
        onChange={setFilters}
        onApply={() => {
          onNotify(
            `Menampilkan Jamaah ${activePrayer} (${
              filters.reportMode === 'harian'
                ? activeDateLabel
                : `Matriks Bulanan ${monthYearLabel}`
            }).`
          );
        }}
      />

      {/* Prayer Time Sub-Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {PRAYER_TIMES.map((prayer) => {
          const active = activePrayer === prayer;
          return (
            <button
              key={prayer}
              type="button"
              onClick={() => setActivePrayer(prayer)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {prayer}
            </button>
          );
        })}
      </div>

      {/* Future / Ongoing Period Notices */}
      {filters.reportMode === 'harian' && selectedDayFuture && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Tanggal {activeDateLabel} Belum Terlaksana
            </p>
            <p className="mt-0.5 text-amber-800">
              Data presensi Jamaah {activePrayer} belum tersedia untuk tanggal
              mendatang.
            </p>
          </div>
        </div>
      )}

      {filters.reportMode === 'bulanan' && selectedMonthFuture && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Periode {monthYearLabel} Belum Dimulai
            </p>
            <p className="mt-0.5 text-amber-800">
              Seluruh sel tanggal 1 – {daysInMonth} ditandai &ldquo;-&rdquo;
              karena belum terlaksana.
            </p>
          </div>
        </div>
      )}

      {filters.reportMode === 'bulanan' && selectedMonthOngoing && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <div>
            <p className="font-semibold">
              Bulan {monthYearLabel} Sedang Berjalan (Tanggal Belum Mencapai
              Akhir Bulan)
            </p>
            <p className="mt-0.5 text-blue-800">
              Tanggal 1 s/d {today.day} sudah terisi dan dapat diedit. Tanggal{' '}
              {today.day + 1} s/d {daysInMonth} belum terlaksana dan ditampilkan
              sebagai sel &ldquo;-&rdquo;.
            </p>
          </div>
        </div>
      )}

      {/* Main Content Card — Full Scrollable Table Without Pagination */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-700" />
              <h2 className="text-base font-bold text-slate-900">
                {filters.reportMode === 'harian'
                  ? `Data Absensi Jamaah - ${activePrayer}`
                  : `Matriks Absensi Bulanan Jamaah - ${activePrayer}`}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {filters.reportMode === 'harian' ? (
                <>
                  Tanggal: {activeDateLabel} <span aria-hidden="true">·</span>{' '}
                  Jenis: Harian
                </>
              ) : (
                <>
                  Periode: {monthYearLabel} <span aria-hidden="true">·</span>{' '}
                  Matriks Tanggal 1 – {daysInMonth}{' '}
                  <span aria-hidden="true">·</span> Klik sel tanggal terlaksana
                  untuk edit
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari santri atau kelas..."
                className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="text-xs font-medium text-slate-600 tabular-nums">
              Menampilkan seluruh{' '}
              <span className="font-bold text-slate-900">
                {orderedSantri.length} Santri
              </span>
            </div>
          </div>
        </div>

        {/* Matrix Legend when Bulanan */}
        {filters.reportMode === 'bulanan' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-semibold text-slate-700">
                Keterangan Sel:
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-emerald-200 bg-emerald-50 font-mono text-[11px] font-bold text-emerald-700">
                  H
                </span>
                <span>Hadir</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-sky-200 bg-sky-50 font-mono text-[11px] font-bold text-sky-700">
                  I
                </span>
                <span>Izin</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-amber-200 bg-amber-50 font-mono text-[11px] font-bold text-amber-700">
                  S
                </span>
                <span>Sakit</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-indigo-200 bg-indigo-50 font-mono text-[11px] font-bold text-indigo-700">
                  P
                </span>
                <span>Pulang</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-orange-200 bg-orange-50 font-mono text-[11px] font-bold text-orange-700">
                  T
                </span>
                <span>Terlambat</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-red-200 bg-red-50 font-mono text-[11px] font-bold text-red-700">
                  A
                </span>
                <span>Alpha</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50 font-mono text-[11px] font-bold text-slate-400">
                  -
                </span>
                <span>Belum Terlaksana</span>
              </span>
            </div>
            <span className="text-slate-500">
              Geser ke kanan untuk tanggal 1 – {daysInMonth} &amp; total
            </span>
          </div>
        )}

        {filters.reportMode === 'harian' ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="w-16 px-5 py-3">No</th>
                  <th className="px-5 py-3">Nama Santri</th>
                  <th className="px-5 py-3">Kelas Diniyah</th>
                  <th className="px-5 py-3">Keterangan Kehadiran</th>
                  <th className="w-28 px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orderedSantri.map((santri, idx) => {
                  const entry = getEffectiveAttendance(
                    overrides,
                    'jamaah',
                    activePrayer,
                    activeDateISO,
                    santri
                  );
                  return (
                    <tr
                      key={santri.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {santri.name}
                      </td>
                      <td className="px-5 py-3 text-slate-700">
                        Kelas {santri.kelasDiniyah}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={entry.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          disabled={selectedDayFuture}
                          onClick={() =>
                            setEditingTarget({ santri, day: filters.day })
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* 1 - 31 Full Monthly Matrix Table (All Santri, No Pagination) */
          <div className="matrix-scroll overflow-x-auto">
            <table className="w-max min-w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">
                  <th className="sticky left-0 z-20 w-12 border-r border-slate-200 bg-slate-50 px-3 py-3 text-center">
                    No
                  </th>
                  <th className="sticky left-12 z-20 min-w-[180px] border-r border-slate-200 bg-slate-50 px-3 py-3">
                    Nama Santri
                  </th>
                  <th className="min-w-[80px] border-r border-slate-200 bg-slate-50 px-3 py-3">
                    Kelas
                  </th>
                  {dayColumns.map((d) => {
                    const futureDay = isFutureDate(
                      filters.year,
                      filters.month,
                      d
                    );
                    const isTodayCol =
                      filters.year === today.year &&
                      filters.month === today.month &&
                      d === today.day;
                    return (
                      <th
                        key={d}
                        title={
                          isTodayCol
                            ? `Hari Ini (Tanggal ${d})`
                            : futureDay
                            ? `Tanggal ${d} belum terlaksana`
                            : `Tanggal ${d}`
                        }
                        className={`w-9 min-w-9 border-r border-slate-100 px-1 py-3 text-center font-mono tabular-nums ${
                          isTodayCol
                            ? 'bg-blue-100 text-blue-800 font-bold'
                            : futureDay
                            ? 'bg-slate-100/70 text-slate-400'
                            : ''
                        }`}
                      >
                        {d}
                      </th>
                    );
                  })}
                  <th className="sticky right-[180px] z-20 w-9 border-l border-r border-slate-200 bg-emerald-50/90 px-1.5 py-3 text-center font-mono text-emerald-800">
                    H
                  </th>
                  <th className="sticky right-[144px] z-20 w-9 border-r border-slate-200 bg-sky-50/90 px-1.5 py-3 text-center font-mono text-sky-800">
                    I
                  </th>
                  <th className="sticky right-[108px] z-20 w-9 border-r border-slate-200 bg-amber-50/90 px-1.5 py-3 text-center font-mono text-amber-800">
                    S
                  </th>
                  <th className="sticky right-[72px] z-20 w-9 border-r border-slate-200 bg-indigo-50/90 px-1.5 py-3 text-center font-mono text-indigo-800">
                    P
                  </th>
                  <th className="sticky right-[36px] z-20 w-9 border-r border-slate-200 bg-orange-50/90 px-1.5 py-3 text-center font-mono text-orange-800">
                    T
                  </th>
                  <th className="sticky right-0 z-20 w-9 bg-red-50/90 px-1.5 py-3 text-center font-mono text-red-800">
                    A
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orderedSantri.map((santri, idx) => {
                  let hCount = 0;
                  let iCount = 0;
                  let sCount = 0;
                  let pCount = 0;
                  let tCount = 0;
                  let aCount = 0;

                  const dayStatuses = dayColumns.map((d) => {
                    const futureDay = isFutureDate(
                      filters.year,
                      filters.month,
                      d
                    );
                    if (futureDay) {
                      return {
                        d,
                        futureDay: true,
                        status: 'Belum Terlaksana' as AttendanceStatus,
                      };
                    }
                    const iso = formatDateISO(filters.year, filters.month, d);
                    const rec = getEffectiveAttendance(
                      overrides,
                      'jamaah',
                      activePrayer,
                      iso,
                      santri
                    );
                    if (rec.status === 'Hadir') hCount++;
                    else if (rec.status === 'Izin') iCount++;
                    else if (rec.status === 'Sakit') sCount++;
                    else if (rec.status === 'Pulang') pCount++;
                    else if (rec.status === 'Terlambat') tCount++;
                    else aCount++;
                    return { d, futureDay: false, status: rec.status };
                  });

                  return (
                    <tr key={santri.id} className="group hover:bg-slate-50">
                      <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-2 text-center font-mono text-slate-600 tabular-nums group-hover:bg-slate-50">
                        {idx + 1}
                      </td>
                      <td className="sticky left-12 z-10 border-r border-slate-200 bg-white px-3 py-2 font-medium text-slate-900 whitespace-nowrap group-hover:bg-slate-50">
                        {santri.name}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2 text-slate-600 whitespace-nowrap">
                        {santri.kelasDiniyah}
                      </td>
                      {dayStatuses.map(({ d, futureDay, status }) => {
                        const cell = getMatrixCellMeta(status);
                        return (
                          <td
                            key={d}
                            className="border-r border-slate-100 p-1 text-center"
                          >
                            <button
                              type="button"
                              disabled={futureDay}
                              onClick={() =>
                                !futureDay && setEditingTarget({ santri, day: d })
                              }
                              title={
                                futureDay
                                  ? `Tanggal ${d} ${monthYearLabel} belum terlaksana`
                                  : `${santri.name} · Tgl ${d} ${monthYearLabel} · ${activePrayer}: ${status} (Klik untuk edit)`
                              }
                              className={`inline-flex h-6 w-6 items-center justify-center rounded border font-mono text-[11px] font-bold transition-colors ${cell.cls}`}
                            >
                              {cell.code}
                            </button>
                          </td>
                        );
                      })}
                      <td className="sticky right-[180px] z-10 w-9 border-l border-r border-slate-200 bg-emerald-50/70 px-1.5 py-2 text-center font-mono font-bold text-emerald-700 tabular-nums">
                        {selectedMonthFuture ? '-' : hCount}
                      </td>
                      <td className="sticky right-[144px] z-10 w-9 border-r border-slate-200 bg-sky-50/70 px-1.5 py-2 text-center font-mono font-bold text-sky-700 tabular-nums">
                        {selectedMonthFuture ? '-' : iCount}
                      </td>
                      <td className="sticky right-[108px] z-10 w-9 border-r border-slate-200 bg-amber-50/70 px-1.5 py-2 text-center font-mono font-bold text-amber-700 tabular-nums">
                        {selectedMonthFuture ? '-' : sCount}
                      </td>
                      <td className="sticky right-[72px] z-10 w-9 border-r border-slate-200 bg-indigo-50/70 px-1.5 py-2 text-center font-mono font-bold text-indigo-700 tabular-nums">
                        {selectedMonthFuture ? '-' : pCount}
                      </td>
                      <td className="sticky right-[36px] z-10 w-9 border-r border-slate-200 bg-orange-50/70 px-1.5 py-2 text-center font-mono font-bold text-orange-700 tabular-nums">
                        {selectedMonthFuture ? '-' : tCount}
                      </td>
                      <td className="sticky right-0 z-10 w-9 bg-red-50/70 px-1.5 py-2 text-center font-mono font-bold text-red-700 tabular-nums">
                        {selectedMonthFuture ? '-' : aCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom Download Action Bar */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">
            Unduh Laporan Jamaah {activePrayer} (
            {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan Matriks'})
          </p>
          <p className="text-xs text-slate-500">
            Pilih format Microsoft Excel (.xls) atau Microsoft Word (.doc) ·
            Menampilkan Print Dialog terlebih dahulu.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDownloadModalOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700"
        >
          <Download className="h-4 w-4" />
          <span>
            Unduh Laporan{' '}
            {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'}
          </span>
        </button>
      </div>

      <KonfirmasiKehadiranModal
        isOpen={!!editingTarget}
        santri={editingTarget?.santri || null}
        activity="jamaah"
        activityLabel={`Jamaah · ${activePrayer}`}
        dateLabel={
          editingTarget
            ? formatIndonesianDate(filters.year, filters.month, editingTarget.day)
            : activeDateLabel
        }
        initialStatus={editingModalRecord?.status || 'Hadir'}
        initialJamAbsen={editingModalRecord?.jamAbsen}
        onClose={() => setEditingTarget(null)}
        onSave={handleSaveEdit}
      />

      <DownloadReportModal
        isOpen={downloadModalOpen}
        isBlockedFuture={isDownloadBlocked}
        blockedMessage={blockedMessage}
        report={exportReport}
        filenameBase={`Jamaah-${activePrayer}-${
          filters.reportMode === 'harian'
            ? activeDateISO
            : `${MONTH_NAMES[filters.month - 1]}-${filters.year}`
        }`}
        onClose={() => setDownloadModalOpen(false)}
        onPreparePrint={onPreparePrint}
        onNotify={onNotify}
      />
    </div>
  );
}
