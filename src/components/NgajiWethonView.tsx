import { useMemo, useState } from 'react';
import {
  BookMarked,
  CalendarClock,
  Download,
  Info,
  Pencil,
} from 'lucide-react';
import {
  formatDateISO,
  formatIndonesianDate,
  getDaysInMonth,
  getElapsedDaysInMonth,
  getEffectiveAttendance,
  getNgajiScheduleForDate,
  getTodayParts,
  isFutureDate,
  isFutureMonth,
  isOngoingMonth,
  MONTH_NAMES,
  NGAJI_WETHON_SCHEDULE,
} from '../data/seedData';
import {
  AttendanceEntry,
  AttendanceOverrideMap,
  AttendanceStatus,
  FilterState,
  PrintableReportData,
  Santri,
  SchoolSettings,
} from '../types/attendance';
import { DownloadReportModal } from './DownloadReportModal';
import { FilterToolbar } from './FilterToolbar';
import { KonfirmasiKehadiranModal } from './KonfirmasiKehadiranModal';
import { StatusBadge } from './StatusBadge';

interface NgajiWethonViewProps {
  santriList: Santri[];
  overrides: AttendanceOverrideMap;
  settings: SchoolSettings;
  onUpdateAttendance: (
    activity: 'ngaji_wethon',
    subKey: string,
    dateISO: string,
    santriId: string,
    entry: AttendanceEntry
  ) => void;
  onPreparePrint: (report: PrintableReportData) => void;
  onNotify: (msg: string) => void;
}

export function NgajiWethonView({
  santriList,
  overrides,
  settings,
  onUpdateAttendance,
  onPreparePrint,
  onNotify,
}: NgajiWethonViewProps) {
  const today = getTodayParts();
  const [filters, setFilters] = useState<FilterState>({
    reportMode: 'harian',
    day: today.day,
    month: today.month,
    year: today.year,
  });
  const [editingSantri, setEditingSantri] = useState<Santri | null>(null);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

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

  const activeDaySchedule = getNgajiScheduleForDate(
    filters.year,
    filters.month,
    filters.day
  );

  const monthlySummary = useMemo(() => {
    if (filters.reportMode !== 'bulanan') return [];
    return orderedSantri.map((santri) => {
      let hadir = 0;
      let sakit = 0;
      let izin = 0;
      let pulang = 0;
      let alpha = 0;
      for (let d = 1; d <= elapsedDays; d++) {
        const iso = formatDateISO(filters.year, filters.month, d);
        const rec = getEffectiveAttendance(
          overrides,
          'ngaji_wethon',
          'default',
          iso,
          santri
        );
        if (rec.status === 'Hadir') hadir++;
        else if (rec.status === 'Sakit') sakit++;
        else if (rec.status === 'Izin') izin++;
        else if (rec.status === 'Pulang') pulang++;
        else alpha++;
      }
      const pct =
        elapsedDays > 0 ? Math.round((hadir / elapsedDays) * 100) : 0;
      return { santri, hadir, sakit, izin, pulang, alpha, pct };
    });
  }, [
    filters.reportMode,
    filters.month,
    filters.year,
    orderedSantri,
    overrides,
    elapsedDays,
  ]);

  const handleSaveEdit = (status: AttendanceStatus, jamAbsen?: string) => {
    if (!editingSantri) return;
    onUpdateAttendance(
      'ngaji_wethon',
      'default',
      activeDateISO,
      editingSantri.id,
      { status, jamAbsen }
    );
    onNotify(
      `Absensi Ngaji Wethon ${editingSantri.name} diperbarui: ${status}.`
    );
    setEditingSantri(null);
  };

  const currentModalRecord = editingSantri
    ? getEffectiveAttendance(
        overrides,
        'ngaji_wethon',
        'default',
        activeDateISO,
        editingSantri
      )
    : null;

  const isDownloadBlocked =
    (filters.reportMode === 'harian' && selectedDayFuture) ||
    (filters.reportMode === 'bulanan' && selectedMonthFuture);

  const blockedMessage =
    filters.reportMode === 'harian'
      ? `Mohon maaf, laporan harian Ngaji Wethon untuk tanggal ${activeDateLabel} belum dapat diunduh karena tanggal tersebut belum terlaksana. Silakan pilih tanggal hari ini atau tanggal sebelumnya.`
      : `Mohon maaf, laporan bulanan Ngaji Wethon untuk periode ${monthYearLabel} belum dapat diunduh karena bulan tersebut belum dimulai.`;

  const exportReport: PrintableReportData = useMemo(() => {
    if (filters.reportMode === 'harian') {
      return {
        schoolName: settings.schoolName,
        title: 'Laporan Absensi Ngaji Wethon',
        subtitle: `Jadwal ${activeDaySchedule.dayName}: ${activeDaySchedule.kitab} (${activeDaySchedule.pengampu})`,
        periodLabel: activeDateLabel,
        modeLabel: 'Harian',
        headers: ['No', 'Nama Santri', 'Kelas Diniyah', 'Status Kehadiran'],
        rows: orderedSantri.map((santri, idx) => {
          const entry = getEffectiveAttendance(
            overrides,
            'ngaji_wethon',
            'default',
            activeDateISO,
            santri
          );
          return [
            idx + 1,
            santri.name,
            `Kelas ${santri.kelasDiniyah}`,
            entry.status,
          ];
        }),
      };
    }

    const remainingDays = totalDaysInMonth - elapsedDays;
    return {
      schoolName: settings.schoolName,
      title: 'Rekap Bulanan Ngaji Wethon',
      subtitle: 'Rekap Kehadiran Ngaji Wethon Santri',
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
        'Kelas Diniyah',
        'Hadir',
        'Sakit',
        'Izin',
        'Pulang',
        'Alpha',
        'Persentase',
      ],
      rows: monthlySummary.map((row, idx) => [
        idx + 1,
        row.santri.name,
        `Kelas ${row.santri.kelasDiniyah}`,
        row.hadir,
        row.sakit,
        row.izin,
        row.pulang,
        row.alpha,
        `${row.pct}%`,
      ]),
    };
  }, [
    filters.reportMode,
    settings.schoolName,
    activeDaySchedule.dayName,
    activeDaySchedule.kitab,
    activeDaySchedule.pengampu,
    activeDateLabel,
    activeDateISO,
    monthYearLabel,
    orderedSantri,
    overrides,
    monthlySummary,
    totalDaysInMonth,
    elapsedDays,
    selectedMonthOngoing,
    today.year,
    today.month,
    today.day,
  ]);

  return (
    <div className="space-y-4">
      <FilterToolbar
        filters={filters}
        onChange={setFilters}
        onApply={() => {
          onNotify(
            `Menampilkan absensi Ngaji Wethon (${
              filters.reportMode === 'harian' ? activeDateLabel : monthYearLabel
            }).`
          );
        }}
      />

      {/* Non-Interactive Papan Informasi Jadwal Kitab Ngaji Wethon */}
      <section
        aria-label="Papan Informasi Jadwal Ngaji Wethon"
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Papan Informasi Jadwal Ngaji Wethon
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Jadwal pengajian kitab rutin {settings.schoolName}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {NGAJI_WETHON_SCHEDULE.map((item) => (
            <div
              key={item.kitab}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <p className="text-xs font-semibold text-blue-700">
                {item.malam}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                Kitab {item.kitab}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Pengampu:{' '}
                <span className="font-semibold text-slate-800">
                  {item.pengampu}
                </span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Future / Ongoing Period Notices */}
      {filters.reportMode === 'harian' && selectedDayFuture && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Tanggal {activeDateLabel} Belum Terlaksana
            </p>
            <p className="mt-0.5 text-amber-800">
              Data presensi Ngaji Wethon belum tersedia untuk tanggal mendatang.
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
              Data rekap bulanan Ngaji Wethon belum tersedia untuk bulan
              mendatang.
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
              Rekap dihitung s/d tanggal {today.day} ({elapsedDays} dari{' '}
              {totalDaysInMonth} hari). Tanggal {today.day + 1} s/d{' '}
              {totalDaysInMonth} belum terlaksana.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BookMarked className="h-4 w-4 text-slate-700" />
              <h2 className="text-base font-bold text-slate-900">
                Data Absensi Ngaji Wethon
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {filters.reportMode === 'harian' ? (
                <>
                  {activeDaySchedule.dayName}, {activeDateLabel}{' '}
                  <span aria-hidden="true">·</span> {activeDaySchedule.kitab} (
                  {activeDaySchedule.pengampu})
                </>
              ) : (
                <>
                  Periode: {monthYearLabel} <span aria-hidden="true">·</span>{' '}
                  Rekap Bulanan ({elapsedDays}/{totalDaysInMonth} hari
                  terlaksana)
                </>
              )}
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
                  <th className="w-16 px-5 py-3">No</th>
                  <th className="px-5 py-3">Nama Santri</th>
                  <th className="px-5 py-3">Kelas Diniyah</th>
                  <th className="px-5 py-3">Status Kehadiran</th>
                  <th className="w-28 px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orderedSantri.map((santri, idx) => {
                  const entry = getEffectiveAttendance(
                    overrides,
                    'ngaji_wethon',
                    'default',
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
                          onClick={() => setEditingSantri(santri)}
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
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="w-16 px-5 py-3">No</th>
                  <th className="px-5 py-3">Nama Santri</th>
                  <th className="px-5 py-3">Kelas</th>
                  <th className="px-5 py-3 text-right">Hadir</th>
                  <th className="px-5 py-3 text-right">Sakit</th>
                  <th className="px-5 py-3 text-right">Izin</th>
                  <th className="px-5 py-3 text-right">Pulang</th>
                  <th className="px-5 py-3 text-right">Alpha</th>
                  <th className="px-5 py-3 text-right">Sisa Hari</th>
                  <th className="px-5 py-3 text-right">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlySummary.map((row, idx) => (
                  <tr
                    key={row.santri.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {row.santri.name}
                    </td>
                    <td className="px-5 py-3 text-slate-700">
                      Kelas {row.santri.kelasDiniyah}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.hadir}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.sakit}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-sky-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.izin}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.pulang}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-red-700 tabular-nums">
                      {selectedMonthFuture ? '-' : row.alpha}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-slate-400 tabular-nums">
                      {totalDaysInMonth - elapsedDays > 0
                        ? `${totalDaysInMonth - elapsedDays} hr (-)`
                        : '0'}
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

      {/* Bottom Download Action Bar */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">
            Unduh Laporan Ngaji Wethon (
            {filters.reportMode === 'harian' ? 'Harian' : 'Bulanan'})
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
        isOpen={!!editingSantri}
        santri={editingSantri}
        activity="ngaji_wethon"
        activityLabel={`Ngaji Wethon · ${activeDaySchedule.kitab}`}
        dateLabel={activeDateLabel}
        initialStatus={currentModalRecord?.status || 'Hadir'}
        initialJamAbsen={currentModalRecord?.jamAbsen}
        onClose={() => setEditingSantri(null)}
        onSave={handleSaveEdit}
      />

      <DownloadReportModal
        isOpen={downloadModalOpen}
        isBlockedFuture={isDownloadBlocked}
        blockedMessage={blockedMessage}
        report={exportReport}
        filenameBase={`Ngaji-Wethon-${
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
