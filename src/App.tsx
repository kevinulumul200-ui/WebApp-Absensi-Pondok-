import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Menu } from 'lucide-react';
import { DiniyahView } from './components/DiniyahView';
import { HomeView } from './components/HomeView';
import { JamaahView } from './components/JamaahView';
import { LaporanView } from './components/LaporanView';
import { LoginPage } from './components/LoginPage';
import { NgajiWethonView } from './components/NgajiWethonView';
import { PengaturanView } from './components/PengaturanView';
import { PrintReportSheet } from './components/PrintReportSheet';
import { PulangSekolahView } from './components/PulangSekolahView';
import { Sidebar } from './components/Sidebar';
import {
  buildAttendanceKey,
  createInitialSantriList,
  DEFAULT_SETTINGS,
  loadAuthState,
  loadStoredOverrides,
  loadStoredSantri,
  loadStoredSettings,
  STORAGE_KEYS,
} from './data/seedData';
import {
  ActivityType,
  AttendanceEntry,
  AttendanceOverrideMap,
  KelasDiniyah,
  MenuKey,
  PrintableReportData,
  Santri,
  SchoolSettings,
} from './types/attendance';

const MENU_TITLES: Record<MenuKey, { title: string; subtitle: string }> = {
  home: {
    title: 'Home',
    subtitle: 'Profil Pesantren & Data Seluruh Santri (Paling Lama hingga Paling Baru)',
  },
  pulang_sekolah: {
    title: 'Pulang Sekolah',
    subtitle: 'Data Absensi Santri',
  },
  diniyah: {
    title: 'Diniyah',
    subtitle: 'Data Absensi Santri Kelas 1B – 5B',
  },
  jamaah: {
    title: 'Jamaah',
    subtitle: 'Data Absensi Sholat Berjamaah Santri',
  },
  ngaji_wethon: {
    title: 'Ngaji Wethon',
    subtitle: 'Jadwal & Data Absensi Pengajian Kitab',
  },
  laporan: {
    title: 'Laporan',
    subtitle: 'Rekapitulasi & Ekspor Kehadiran Santri',
  },
  pengaturan: {
    title: 'Pengaturan',
    subtitle: 'Konfigurasi Sistem & Data Santri',
  },
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    loadAuthState()
  );
  const [activeMenu, setActiveMenu] = useState<MenuKey>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [santriList, setSantriList] = useState<Santri[]>(() => loadStoredSantri());
  const [overrides, setOverrides] = useState<AttendanceOverrideMap>(() =>
    loadStoredOverrides()
  );
  const [settings, setSettings] = useState<SchoolSettings>(() =>
    loadStoredSettings()
  );
  const [printableReport, setPrintableReport] =
    useState<PrintableReportData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const handlePreparePrint = useCallback((report: PrintableReportData) => {
    setPrintableReport(report);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
    } catch {
      // Ignore storage error
    }
    showToast(`Selamat datang di Panel Admin ${settings.schoolName}.`);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setMobileMenuOpen(false);
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, 'false');
    } catch {
      // Ignore storage error
    }
  };

  const handleUpdateAttendance = (
    activity: ActivityType,
    subKey: string,
    dateISO: string,
    santriId: string,
    entry: AttendanceEntry
  ) => {
    const key = buildAttendanceKey(activity, subKey, dateISO, santriId);
    setOverrides((prev) => {
      const next = { ...prev, [key]: entry };
      try {
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const handleAddSantri = (name: string, kelasDiniyah: KelasDiniyah) => {
    setSantriList((prev) => {
      const maxOrder = prev.reduce(
        (max, s) => Math.max(max, s.registrationOrder),
        0
      );
      const nextOrder = maxOrder + 1;
      const today = new Date();
      const iso = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      const newEntry: Santri = {
        id: `santri-${Date.now()}`,
        registrationOrder: nextOrder,
        registeredAt: iso,
        nis: `${today.getFullYear()}${String(nextOrder).padStart(3, '0')}`,
        name,
        kelasDiniyah,
        kamar: 'Al-Bukhori 01',
      };
      const next = [...prev, newEntry];
      try {
        localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    showToast(`Santri "${name}" (Kelas ${kelasDiniyah}) berhasil ditambahkan.`);
  };

  const handleDeleteSantri = (id: string) => {
    setSantriList((prev) => {
      const next = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    showToast('Data santri berhasil dihapus.');
  };

  const handleSaveSettings = (next: SchoolSettings) => {
    setSettings(next);
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    showToast('Pengaturan pesantren berhasil disimpan.');
  };

  const handleResetAllData = () => {
    const initialSantri = createInitialSantriList();
    setSantriList(initialSantri);
    setOverrides({});
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(initialSantri));
      localStorage.removeItem(STORAGE_KEYS.ATTENDANCE);
      localStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify(DEFAULT_SETTINGS)
      );
    } catch {
      // Ignore storage error
    }
    showToast('Seluruh data berhasil dikembalikan ke 85 santri awal.');
  };

  if (!isAuthenticated) {
    return <LoginPage settings={settings} onLoginSuccess={handleLoginSuccess} />;
  }

  const headerMeta = MENU_TITLES[activeMenu];

  return (
    <>
      <div className="app-screen-shell min-h-screen bg-[#F4F6F9] text-slate-900 lg:flex">
        <Sidebar
          activeMenu={activeMenu}
          settings={settings}
          mobileOpen={mobileMenuOpen}
          onSelectMenu={setActiveMenu}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white px-5 py-3.5 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                    {headerMeta.title}
                  </h1>
                  <p className="truncate text-xs text-slate-500">
                    {headerMeta.subtitle}
                  </p>
                </div>
              </div>

              <div className="hidden text-right sm:block shrink-0">
                <p className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                  {settings.shortName}
                </p>
                <p className="text-[11px] text-slate-500 whitespace-nowrap">
                  Tahun Ajaran {settings.academicYear}
                </p>
              </div>
            </div>
          </header>

          {/* Main Viewport */}
          <main className="mx-auto w-full max-w-[1400px] flex-1 p-5 lg:p-7">
            {activeMenu === 'home' && (
              <HomeView
                santriList={santriList}
                settings={settings}
                onAddSantri={handleAddSantri}
              />
            )}

            {activeMenu === 'pulang_sekolah' && (
              <PulangSekolahView
                santriList={santriList}
                overrides={overrides}
                settings={settings}
                onUpdateAttendance={handleUpdateAttendance}
                onPreparePrint={handlePreparePrint}
                onNotify={showToast}
              />
            )}

            {activeMenu === 'diniyah' && (
              <DiniyahView
                santriList={santriList}
                overrides={overrides}
                settings={settings}
                onUpdateAttendance={handleUpdateAttendance}
                onPreparePrint={handlePreparePrint}
                onNotify={showToast}
              />
            )}

            {activeMenu === 'jamaah' && (
              <JamaahView
                santriList={santriList}
                overrides={overrides}
                settings={settings}
                onUpdateAttendance={handleUpdateAttendance}
                onPreparePrint={handlePreparePrint}
                onNotify={showToast}
              />
            )}

            {activeMenu === 'ngaji_wethon' && (
              <NgajiWethonView
                santriList={santriList}
                overrides={overrides}
                settings={settings}
                onUpdateAttendance={handleUpdateAttendance}
                onPreparePrint={handlePreparePrint}
                onNotify={showToast}
              />
            )}

            {activeMenu === 'laporan' && (
              <LaporanView
                santriList={santriList}
                overrides={overrides}
                settings={settings}
                onPreparePrint={handlePreparePrint}
                onNotify={showToast}
              />
            )}

            {activeMenu === 'pengaturan' && (
              <PengaturanView
                settings={settings}
                santriList={santriList}
                onSaveSettings={handleSaveSettings}
                onAddSantri={handleAddSantri}
                onDeleteSantri={handleDeleteSantri}
                onResetAllData={handleResetAllData}
              />
            )}
          </main>
        </div>

        {/* Feedback Toast */}
        {toastMessage && (
          <div
            role="status"
            className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* Dedicated Print-Only Institutional Report Sheet */}
      <PrintReportSheet report={printableReport} />
    </>
  );
}
