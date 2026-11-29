import { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Home,
  Info,
  Printer,
  Stethoscope,
  Users,
  XCircle,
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
  ActivityType,
  AttendanceOverrideMap,
  ExportFileFormat,
  FilterState,
  PrintableReportData,
  Santri,
  SchoolSettings,
} from '../types/attendance';
import { DownloadReportModal } from './DownloadReportModal';
import { FilterToolbar } from './FilterToolbar';
import { StatusBadge } from './StatusBadge';

interface LaporanViewProps {
  santriList: Santri[];
  overrides: AttendanceOverrideMap;
  settings: SchoolSettings;
  onPreparePrint: (report: PrintableReportData) => void;
  onNotify: (msg: string) => void;
}

interface ActivityStats {
  activity: ActivityType;
  label: string;
  hadirPct: number;
  sakitPct: number;
  pulangPct: number;
  alphaPct: number;
}

export function LaporanView({
  santriList,
  overrides,
  settings,
  onPreparePrint,
  onNotify,
}: LaporanViewProps) {
  const today = getTodayParts();
  const [filters, setFilters] = useState<FilterState>({
    reportMode: 'bulanan',
    day: today.day,
    month: today.month,
    year: today.year,
  });
  const [downloadModalState, setDownloadModalState] = useState<{
    open: boolean;
    defaultFormat: ExportFileFormat;
  }>({ open: false, defaultFormat: 'excel' });

  const orderedSantri = useMemo(
    () =>
      [...santriList].sort((a, b) => a.registrationOrder - b.registrationOrder),
    [santriList]
  );

  const totalDaysInMonth = getDaysInMonth(filters.month, filters.year);
  const elapsedDays = getElapsedDaysInMonth(filters.month, filters.year);
  const selectedDayFuture = isFutureDate(
    filters.year,
    filters.month,
    filters.day
  );
  const selectedMonthFuture = isFutureMonth(filters.year, filters.month);
  const selectedMonthOngoing = isOngoingMonth(filters.year, filters.month);

  const activeDateISO = formatDateISO(filters.year, filters.month, filters.day);
  const activeDateLabel = formatIndonesianDate(
    filters.year,
    filters.month,
    filters.day
  );
  const monthYearLabel = `${MONTH_NAMES[filters.month - 1]} ${filters.year}`;
  const periodLabel =
    filters.reportMode === 'harian' ? activeDateLabel : monthYearLabel;

  const isPeriodFuture =
    (filters.reportMode === 'harian' && selectedDayFuture) ||
    (filters.reportMode === 'bulanan' && selectedMonthFuture);

  const statsList: ActivityStats[] = useMemo(() => {
    if (isPeriodFuture) {
      return [
        { activity: 'pulang_sekolah', label: 'Pulang Sekolah', hadirPct: 0, sakitPct: 0, pulangPct: 0, alphaPct: 0 },
        { activity: 'diniyah', label: 'Diniyah', hadirPct: 0, sakitPct: 0, pulangPct: 0, alphaPct: 0 },
        { activity: 'jamaah', label: 'Jamaah', hadirPct: 0, sakitPct: 0, pulangPct: 0, alphaPct: 0 },
        { activity: 'ngaji_wethon', label: 'Ngaji Wethon', hadirPct: 0, sakitPct: 0, pulangPct: 0, alphaPct: 0 },
      ];
    }

    const daysToCheck =
      filters.reportMode === 'harian'
        ? [filters.day]
        : Array.from({ length: elapsedDays }, (_, i) => i + 1);

    const computeFor = (
      activity: ActivityType,
      label: string,
      subKeys: string[]
    ): ActivityStats => {
      let hadir = 0;
      let sakit = 0;
      let pulang = 0;
      let alpha = 0;
      let total = 0;

      for (const d of daysToCheck) {
        const iso = formatDateISO(filters.year, filters.month, d);
        for (const sub of subKeys) {
          for (const s of orderedSantri) {
            const rec = getEffectiveAttendance(overrides, activity, sub, iso, s);
            total++;
            if (rec.status === 'Hadir' || rec.status === 'Terlambat') hadir++;
            else if (rec.status === 'Sakit' || rec.status === 'Izin') sakit++;
            else if (rec.status === 'Pulang') pulang++;
            else alpha++;
          }
        }
      }

      if (total === 0) {
        return {
          activity,
          label,
          hadirPct: 0,
          sakitPct: 0,
          pulangPct: 0,
          alphaPct: 0,
        };
      }

      const hadirPct = Math.round((hadir / total) * 100);
      const sakitPct = Math.round((sakit / total) * 100);
      const pulangPct = Math.round((pulang / total) * 100);
      const alphaPct = Math.max(0, 100 - hadirPct - sakitPct - pulangPct);

      return { activity, label, hadirPct, sakitPct, pulangPct, alphaPct };
    };

    return [
      computeFor('pulang_sekolah', 'Pulang Sekolah', ['default']),
      computeFor('diniyah', 'Diniyah', ['default']),
      computeFor('jamaah', 'Jamaah', PRAYER_TIMES),
      computeFor('ngaji_wethon', 'Ngaji Wethon', ['default']),
    ];
  }, [orderedSantri, overrides, filters, elapsedDays, isPeriodFuture]);

  const overallKPI = useMemo(() => {
    if (isPeriodFuture || statsList.length === 0) {
      return { hadir: 0, sakit: 0, pulang: 0, alpha: 0 };
    }
    const hadir = Math.round(
      statsList.reduce((acc, s) => acc + s.hadirPct, 0) / statsList.length
    );
    const sakit = Math.round(
      statsList.reduce((acc, s) => acc + s.sakitPct, 0) / statsList.length
    );
    const pulang = Math.round(
      statsList.reduce((acc, s) => acc + s.pulangPct, 0) / statsList.length
    );
    const alpha = Math.max(0, 100 - hadir - sakit - pulang);
    return { hadir, sakit, pulang, alpha };
  }, [statsList, isPeriodFuture]);

  // Dynamic per-santri rows matching active Harian or Bulanan mode
  const dailySantriRows = useMemo(() => {
    if (filters.reportMode !== 'harian') return [];
    return orderedSantri.map((santri) => {
      const pulangSkl = getEffectiveAttendance(
        overrides,
        'pulang_sekolah',
        'default',
        activeDateISO,
        santri
      );
      const diniyah = getEffectiveAttendance(
        overrides,
        'diniyah',
        'default',
        activeDateISO,
        santri
      );
      const ngaji = getEffectiveAttendance(
        overrides,
        'ngaji_wethon',
        'default',
        activeDateISO,
        santri
      );
      let jamaahHadir = 0;
      let jamaahTerlambat = 0;
      let jamaahAlpha = 0;
      let jamaahPulang = 0;
      if (!selectedDayFuture) {
        for (const p of PRAYER_TIMES) {
          const jr = getEffectiveAttendance(
            overrides,
            'jamaah',
            p,
            activeDateISO,
            santri
          );
          if (jr.status === 'Alpha') {
            jamaahAlpha++;
          } else if (jr.status === 'Pulang') {
            jamaahPulang++;
          } else {
            // Hadir & Terlambat terhitung hadir; hanya Alpha dan Pulang terhitung tidak hadir
            jamaahHadir++;
            if (jr.status === 'Terlambat') {
              jamaahTerlambat++;
            }
          }
        }
      }

      const jamaahDetailParts: string[] = [];
      if (jamaahTerlambat > 0) jamaahDetailParts.push(`${jamaahTerlambat} Terlambat (terhitung hadir)`);
      if (jamaahAlpha > 0) jamaahDetailParts.push(`${jamaahAlpha} Alpha`);
      if (jamaahPulang > 0) jamaahDetailParts.push(`${jamaahPulang} Pulang`);

      return {
        santri,
        pulangSkl,
        diniyah,
        jamaahSummary: selectedDayFuture
          ? 'Belum Terlaksana'
          : `${jamaahHadir}/5 Waktu Hadir`,
        jamaahTooltip: selectedDayFuture
          ? 'Tanggal belum terlaksana'
          : jamaahDetailParts.length > 0
          ? `${jamaahHadir}/5 Waktu Hadir (${jamaahDetailParts.join(', ')})`
          : `${jamaahHadir}/5 Waktu Hadir`,
        ngaji,
      };
    });
  }, [
    filters.reportMode,
    orderedSantri,
    overrides,
    activeDateISO,
    selectedDayFuture,
  ]);

  const monthlySantriRows = useMemo(() => {
    if (filters.reportMode !== 'bulanan') return [];
    return orderedSantri.map((santri) => {
      let hadir = 0;
      let sakitIzin = 0;
      let pulang = 0;
      let alpha = 0;
      let terlambat = 0;
      let totalChecks = 0;

      for (let d = 1; d <= elapsedDays; d++) {
        const iso = formatDateISO(filters.year, filters.month, d);
        const checks = [
          getEffectiveAttendance(overrides, 'pulang_sekolah', 'default', iso, santri),
          getEffectiveAttendance(overrides, 'diniyah', 'default', iso, santri),
          getEffectiveAttendance(overrides, 'ngaji_wethon', 'default', iso, santri),
          ...PRAYER_TIMES.map((p) =>
            getEffectiveAttendance(overrides, 'jamaah', p, iso, santri)
          ),
        ];
        for (const rec of checks) {
          totalChecks++;
          if (rec.status === 'Hadir') {
            hadir++;
          } else if (rec.status === 'Terlambat') {
            hadir++;
            terlambat++;
          } else if (rec.status === 'Sakit' || rec.status === 'Izin') {
            sakitIzin++;
          } else if (rec.status === 'Pulang') {
            pulang++;
          } else {
            alpha++;
          }
        }
      }

      const pct = totalChecks > 0 ? Math.round((hadir / totalChecks) * 100) : 0;
      return { santri, hadir, sakitIzin, pulang, alpha, terlambat, pct };
    });
  }, [
    filters.reportMode,
    filters.year,
    filters.month,
    orderedSantri,
    overrides,
    elapsedDays,
  ]);

  const blockedMessage =
    filters.reportMode === 'harian'
      ? `Mohon maaf, laporan harian kehadiran santri untuk tanggal ${activeDateLabel} belum dapat diunduh karena tanggal tersebut belum terlaksana. Silakan pilih tanggal hari ini atau tanggal sebelumnya.`
      : `Mohon maaf, laporan bulanan kehadiran santri untuk periode ${monthYearLabel} belum dapat diunduh karena bulan tersebut belum dimulai.`;

  const exportReport: PrintableReportData = useMemo(() => {
    if (filters.reportMode === 'harian') {
      return {
        schoolName: settings.schoolName,
        title: 'Laporan Kehadiran Santri (Harian)',
        subtitle: 'Rekap Kehadiran Seluruh Kegiatan per Santri',
        periodLabel: activeDateLabel,
        modeLabel: 'Harian',
        note: `Rata-rata Hadir: ${overallKPI.hadir}% · Sakit/Izin: ${overallKPI.sakit}% · Pulang: ${overallKPI.pulang}% · Alpha: ${overallKPI.alpha}%`,
        headers: [
          'No',
          'Nama Santri',
          'Kelas',
          'Pulang Sekolah',
          'Jam Pulang',
          'Diniyah',
          'Jamaah (5 Waktu)',
          'Ngaji Wethon',
        ],
        rows: dailySantriRows.map((r, idx) => [
          idx + 1,
          r.santri.name,
          `Kelas ${r.santri.kelasDiniyah}`,
          r.pulangSkl.status,
          r.pulangSkl.jamAbsen || '-',
          r.diniyah.status,
          r.jamaahSummary,
          r.ngaji.status,
        ]),
      };
    }

    const remainingDays = totalDaysInMonth - elapsedDays;
    return {
      schoolName: settings.schoolName,
      title: 'Laporan Kehadiran Santri (Bulanan)',
      subtitle: 'Rekap Kehadiran Seluruh Kegiatan per Santri',
      periodLabel: monthYearLabel,
      modeLabel: 'Bulanan',
      note: selectedMonthOngoing
        ? `Bulan sedang berjalan: rekap dihitung s/d ${formatIndonesianDate(
            today.year,
            today.month,
            today.day
          )} (${elapsedDays} dari ${totalDaysInMonth} hari; ${remainingDays} hari tersisa belum terlaksana).`
        : `Rekap penuh ${totalDaysInMonth} hari bulan ${monthYearLabel}.`,
      headers: [
        'No',
        'Nama Santri',
        'Kelas',
        'Total Hadir',
        'Sakit / Izin',
        'Pulang',
        'Alpha',
        'Terlambat',
        'Persentase Kehadiran',
      ],
      rows: monthlySantriRows.map((r, idx) => [
        idx + 1,
        r.santri.name,
        `Kelas ${r.santri.kelasDiniyah}`,
        r.hadir,
        r.sakitIzin,
        r.pulang,
        r.alpha,
        r.terlambat,
        `${r.pct}%`,
      ]),
    };
  }, [
    filters.reportMode,
    settings.schoolName,
    activeDateLabel,
    monthYearLabel,
    overallKPI,
    dailySantriRows,
    monthlySantriRows,
    totalDaysInMonth,
    elapsedDays,
    selectedMonthOngoing,
    today.year,
    today.month,
    today.day,
  ]);

  const openDownloadModal = (defaultFormat: ExportFileFormat) => {
    setDownloadModalState({ open: true, defaultFormat });
  };

  return (
    <div className="space-y-5">
      <FilterToolbar
        filters={filters}
        onChange={setFilters}
        onApply={() =>
          onNotify(
            `Menampilkan laporan ${
              filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'
            } periode ${periodLabel}.`
          )
        }
      />

      {/* Future / Ongoing Period Notices */}
      {isPeriodFuture && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Periode {periodLabel} Belum Terlaksana
            </p>
            <p className="mt-0.5 text-amber-800">
              Data rekapitulasi laporan belum tersedia untuk tanggal/bulan yang
              belum berjalan dan tidak dapat diunduh.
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
              Persentase dan total kehadiran santri dihitung berdasarkan tanggal
              1 s/d {today.day} ({elapsedDays} dari {totalDaysInMonth} hari).
              Tanggal {today.day + 1} s/d {totalDaysInMonth} belum terlaksana.
            </p>
          </div>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            <span>Total Kehadiran</span>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {isPeriodFuture ? '-' : `${overallKPI.hadir}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Rata-rata kegiatan ({periodLabel})
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
            <Stethoscope className="h-4 w-4" />
            <span>Sakit / Izin</span>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {isPeriodFuture ? '-' : `${overallKPI.sakit}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Santri izin atau sakit
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
            <Home className="h-4 w-4" />
            <span>Pulang</span>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {isPeriodFuture ? '-' : `${overallKPI.pulang}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Santri berstatus pulang
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-red-700">
            <XCircle className="h-4 w-4" />
            <span>Alpha</span>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {isPeriodFuture ? '-' : `${overallKPI.alpha}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tanpa keterangan
          </p>
        </div>
      </div>

      {/* Rekapitulasi Kegiatan & Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Rekapitulasi per Kegiatan (
              {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Periode: {periodLabel} <span aria-hidden="true">·</span>{' '}
              {orderedSantri.length} Santri Terdaftar
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openDownloadModal('excel')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>
                Unduh Excel (
                {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'})
              </span>
            </button>
            <button
              type="button"
              onClick={() => openDownloadModal('pdf')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-slate-600" />
              <span>Cetak PDF</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="overflow-x-auto lg:col-span-7">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="w-12 px-4 py-3">No</th>
                  <th className="px-4 py-3">Kegiatan</th>
                  <th className="px-4 py-3 text-right">Hadir</th>
                  <th className="px-4 py-3 text-right">Sakit / Izin</th>
                  <th className="px-4 py-3 text-right">Pulang</th>
                  <th className="px-4 py-3 text-right">Alpha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statsList.map((row, idx) => (
                  <tr key={row.activity} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {row.label}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-emerald-700 tabular-nums">
                      {isPeriodFuture ? '-' : `${row.hadirPct}%`}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {isPeriodFuture ? '-' : `${row.sakitPct}%`}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                      {isPeriodFuture ? '-' : `${row.pulangPct}%`}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-red-700 tabular-nums">
                      {isPeriodFuture ? '-' : `${row.alphaPct}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-5">
            <div>
              <h3 className="text-xs font-bold text-slate-800">
                Grafik Persentase Kehadiran per Kegiatan
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Perbandingan tingkat kehadiran ({periodLabel})
              </p>
            </div>

            <div className="mt-6 flex h-44 items-end justify-around gap-4 border-b border-slate-200 px-2 pb-2">
              {statsList.map((item) => (
                <div
                  key={item.activity}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-xs font-bold text-slate-800 tabular-nums">
                    {isPeriodFuture ? '-' : `${item.hadirPct}%`}
                  </span>
                  <div className="flex w-full max-w-[44px] flex-1 items-end">
                    <div
                      style={{
                        height: isPeriodFuture
                          ? '6%'
                          : `${Math.max(8, item.hadirPct)}%`,
                      }}
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        isPeriodFuture ? 'bg-slate-300' : 'bg-blue-600'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-2 flex justify-around gap-2 text-center text-[11px] font-medium text-slate-600">
              {statsList.map((item) => (
                <span key={item.activity} className="flex-1 truncate">
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Full Santri Detail Table matching active Harian or Bulanan filter (No Pagination) */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-700" />
              <h2 className="text-base font-bold text-slate-900">
                Rincian Data Kehadiran Santri (
                {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'})
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Data ini yang akan tercetak &amp; diunduh sesuai filter aktif (
              {periodLabel})
            </p>
          </div>
          <div className="text-xs font-medium text-slate-600 tabular-nums">
            Menampilkan seluruh{' '}
            <span className="font-bold text-slate-900">
              {orderedSantri.length} Santri
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filters.reportMode === 'harian' ? (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="w-14 px-5 py-3">No</th>
                  <th className="px-5 py-3">Nama Santri</th>
                  <th className="px-5 py-3">Kelas</th>
                  <th className="px-5 py-3">Pulang Sekolah</th>
                  <th className="px-5 py-3">Diniyah</th>
                  <th className="px-5 py-3">Jamaah</th>
                  <th className="px-5 py-3">Ngaji Wethon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dailySantriRows.map((row, idx) => (
                  <tr
                    key={row.santri.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {row.santri.name}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      Kelas {row.santri.kelasDiniyah}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.pulangSkl.status} compact />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.diniyah.status} compact />
                    </td>
                    <td
                      title={row.jamaahTooltip}
                      className="px-5 py-3 font-mono text-xs text-slate-700 tabular-nums"
                    >
                      {row.jamaahSummary}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.ngaji.status} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="w-14 px-5 py-3">No</th>
                  <th className="px-5 py-3">Nama Santri</th>
                  <th className="px-5 py-3">Kelas</th>
                  <th className="px-5 py-3 text-right">Total Hadir</th>
                  <th className="px-5 py-3 text-right">Sakit / Izin</th>
                  <th className="px-5 py-3 text-right">Pulang</th>
                  <th className="px-5 py-3 text-right">Alpha</th>
                  <th className="px-5 py-3 text-right">Terlambat</th>
                  <th className="px-5 py-3 text-right">Persentase Kehadiran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlySantriRows.map((row, idx) => (
                  <tr
                    key={row.santri.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {row.santri.name}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      Kelas {row.santri.kelasDiniyah}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.hadir}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.sakitIzin}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.pulang}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-red-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.alpha}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-orange-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.terlambat}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-bold text-slate-900 tabular-nums">
                      {selectedMonthFuture ? '-' : `${row.pct}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Bottom Unified Download Action Bar */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">
            Unduh &amp; Cetak Laporan Kehadiran (
            {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'})
          </p>
          <p className="text-xs text-slate-500">
            Tersedia format Excel (.xls), Word (.doc), dan Cetak PDF melalui
            Print Dialog.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openDownloadModal('excel')}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700"
        >
          <Download className="h-4 w-4" />
          <span>
            Unduh Laporan{' '}
            {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'}
          </span>
        </button>
      </div>

      <DownloadReportModal
        isOpen={downloadModalState.open}
        isBlockedFuture={isPeriodFuture}
        blockedMessage={blockedMessage}
        report={exportReport}
        filenameBase={`Laporan-Santri-${
          filters.reportMode === 'harian'
            ? activeDateISO
            : `${MONTH_NAMES[filters.month - 1]}-${filters.year}`
        }`}
        allowPdfOption={true}
        defaultFormat={downloadModalState.defaultFormat}
        onClose={() =>
          setDownloadModalState((prev) => ({ ...prev, open: false }))
        }
        onPreparePrint={onPreparePrint}
        onNotify={onNotify}
      />
    </div>
  );
}
