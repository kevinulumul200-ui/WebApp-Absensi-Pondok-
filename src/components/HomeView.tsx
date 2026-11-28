import { FormEvent, useMemo, useState } from 'react';
import { MapPin, Plus, Search, Users, X } from 'lucide-react';
import { KELAS_DINIYAH_LIST } from '../data/seedData';
import { KelasDiniyah, Santri, SchoolSettings } from '../types/attendance';
import pengasuhFamilyImg from '../assets/images/regenerated_image_1795857658866.webp';

interface HomeViewProps {
  santriList: Santri[];
  settings: SchoolSettings;
  onAddSantri: (name: string, kelasDiniyah: KelasDiniyah) => void;
}

export function HomeView({
  santriList,
  settings,
  onAddSantri,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [kelasFilter, setKelasFilter] = useState<'Semua' | KelasDiniyah>(
    'Semua'
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newKelas, setNewKelas] = useState<KelasDiniyah>('1B');
  const [logoError, setLogoError] = useState(false);
  const [familyPhotoError, setFamilyPhotoError] = useState(false);

  // Strict chronological ordering: paling lama (oldest) -> paling baru (newest)
  const chronologicalSantri = useMemo(() => {
    return [...santriList].sort((a, b) => {
      if (a.registrationOrder !== b.registrationOrder) {
        return a.registrationOrder - b.registrationOrder;
      }
      return a.registeredAt.localeCompare(b.registeredAt);
    });
  }, [santriList]);

  const filteredSantri = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chronologicalSantri.filter((s) => {
      const matchesKelas =
        kelasFilter === 'Semua' || s.kelasDiniyah === kelasFilter;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.kelasDiniyah.toLowerCase().includes(q);
      return matchesKelas && matchesQuery;
    });
  }, [chronologicalSantri, searchQuery, kelasFilter]);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddSantri(trimmed, newKelas);
    setNewName('');
    setNewKelas('1B');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Institutional Profile & Pengasuh Family Showcase */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Left Identity & Official Emblem */}
          <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-7">
            <div>
              <div className="flex items-start gap-4">
                <div className="flex h-24 w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
                  {!logoError ? (
                    <img
                      src="/assets/aistudio/images_e3489f45.png"
                      alt="Logo Resmi Pondok Pesantren Abu Dzarrin Al Ridlwan"
                      referrerPolicy="no-referrer"
                      onError={() => setLogoError(true)}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-center text-[10px] font-bold text-emerald-700">
                      PP. ADAR
                    </span>
                  )}
                </div>

                <div className="min-w-0 pt-0.5">
                  <p className="text-xs font-semibold text-blue-600">
                    Sistem Informasi Absensi Santri
                  </p>
                  <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 text-balance">
                    {settings.schoolName}
                  </h2>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>Kendal, Dander, Bojonegoro</span>
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600">
                Selamat datang di panel pengurus {settings.schoolName}. Pantau
                daftar induk seluruh santri dari angkatan terlama hingga
                terbaru, kelola presensi kegiatan harian maupun bulanan, serta
                cetak laporan secara terstruktur.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-100 pt-4">
              <div className="pr-3">
                <p className="text-[11px] text-slate-500">Total Santri</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {santriList.length}
                </p>
              </div>
              <div className="px-3">
                <p className="text-[11px] text-slate-500">Kelas Diniyah</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  1B – 5B
                </p>
              </div>
              <div className="pl-3">
                <p className="text-[11px] text-slate-500">Tahun Ajaran</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {settings.academicYear}
                </p>
              </div>
            </div>
          </div>

          {/* Right Pengasuh Family Portrait Showcase */}
          <div className="relative flex items-center justify-center border-t border-slate-200 bg-[#2C1F1B] p-3 lg:col-span-7 lg:border-t-0 lg:border-l">
            <div className="relative w-full overflow-hidden rounded-xl border border-amber-200/20 bg-[#241916] shadow-md">
              {!familyPhotoError ? (
                <div className="relative aspect-[522/265] w-full overflow-hidden">
                  <img
                    src={pengasuhFamilyImg}
                    alt="Keluarga Besar Pengasuh Pondok Pesantren Abu Dzarrin Al Ridlwan"
                    referrerPolicy="no-referrer"
                    onError={() => setFamilyPhotoError(true)}
                    className="h-full w-full object-cover object-center brightness-[1.03] contrast-[1.04] saturate-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-8 pb-3">
                    <p className="text-xs font-semibold text-white">
                      Keluarga Besar Pengasuh {settings.schoolName}
                    </p>
                    <p className="text-[11px] text-amber-100/85">
                      Pondok Pesantren Abu Dzarrin Al Ridlwan · Kendal, Dander,
                      Bojonegoro
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[522/265] w-full items-center justify-center text-xs text-amber-100/70">
                  Keluarga Besar Pengasuh {settings.schoolName}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Toolbar Filter Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama santri atau kelas..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-1">
              {(['Semua', ...KELAS_DINIYAH_LIST] as const).map((kelas) => (
                <button
                  key={kelas}
                  type="button"
                  onClick={() => setKelasFilter(kelas)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    kelasFilter === kelas
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {kelas === 'Semua' ? 'Semua Kelas' : `Kelas ${kelas}`}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Santri Baru</span>
          </button>
        </div>
      </div>

      {/* Main Data Table Card — Full Scrollable Table Without Pagination */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-700" />
              <h2 className="text-base font-bold text-slate-900">
                Data Seluruh Santri
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Urutan: Santri Paling Lama hingga Paling Baru{' '}
              <span aria-hidden="true">·</span> Menampilkan penuh{' '}
              <span className="font-semibold text-slate-700 tabular-nums">
                {filteredSantri.length}
              </span>{' '}
              santri
            </p>
          </div>

          <div className="text-xs font-medium text-slate-600 tabular-nums">
            Total Santri :{' '}
            <span className="font-bold text-slate-900">
              {santriList.length} Santri
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="w-20 px-5 py-3">No</th>
                <th className="px-5 py-3">Nama Santri</th>
                <th className="px-5 py-3">Kelas Diniyah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSantri.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    Tidak ada data santri yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              ) : (
                filteredSantri.map((santri, idx) => (
                  <tr
                    key={santri.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-medium text-slate-600 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {santri.name}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-700">
                      Kelas {santri.kelasDiniyah}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Santri Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-add-santri-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3
                id="modal-add-santri-title"
                className="text-base font-bold text-slate-900"
              >
                Tambah Santri Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Tutup modal"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="new-santri-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nama Lengkap Santri
                </label>
                <input
                  id="new-santri-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: M. Ilham Ramadhan"
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="new-santri-kelas"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Kelas Diniyah
                </label>
                <select
                  id="new-santri-kelas"
                  value={newKelas}
                  onChange={(e) => setNewKelas(e.target.value as KelasDiniyah)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {KELAS_DINIYAH_LIST.map((kelas) => (
                    <option key={kelas} value={kelas}>
                      Kelas {kelas}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-xs text-slate-500">
                Santri baru akan otomatis ditempatkan di urutan paling bawah
                sebagai data santri terbaru.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Simpan Santri
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
