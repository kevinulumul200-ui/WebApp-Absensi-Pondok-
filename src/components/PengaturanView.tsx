import { FormEvent, useState } from 'react';
import { RotateCcw, Save, Search, Trash2, UserPlus } from 'lucide-react';
import { KELAS_DINIYAH_LIST } from '../data/seedData';
import { KelasDiniyah, Santri, SchoolSettings } from '../types/attendance';

interface PengaturanViewProps {
  settings: SchoolSettings;
  santriList: Santri[];
  onSaveSettings: (next: SchoolSettings) => void;
  onAddSantri: (name: string, kelasDiniyah: KelasDiniyah) => void;
  onDeleteSantri: (id: string) => void;
  onResetAllData: () => void;
}

export function PengaturanView({
  settings,
  santriList,
  onSaveSettings,
  onAddSantri,
  onDeleteSantri,
  onResetAllData,
}: PengaturanViewProps) {
  const [formSettings, setFormSettings] = useState<SchoolSettings>(settings);
  const [newName, setNewName] = useState('');
  const [newKelas, setNewKelas] = useState<KelasDiniyah>('1B');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    onSaveSettings(formSettings);
  };

  const handleAddSantri = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddSantri(newName.trim(), newKelas);
    setNewName('');
  };

  const filteredSantri = santriList
    .filter((s) => {
      const q = searchQuery.trim().toLowerCase();
      return (
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.kelasDiniyah.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => a.registrationOrder - b.registrationOrder);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Institution Profile Form */}
        <form
          onSubmit={handleSaveSettings}
          className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6"
        >
          <h2 className="text-base font-bold text-slate-900">
            Identitas Pesantren &amp; Pengurus
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Pengaturan ini ditampilkan pada sidebar, header, dan cetakan
            laporan.
          </p>

          <div className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="set-school-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Nama Pesantren
              </label>
              <input
                id="set-school-name"
                type="text"
                value={formSettings.schoolName}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    schoolName: e.target.value,
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="set-short-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Label Header Kanan Atas
              </label>
              <input
                id="set-short-name"
                type="text"
                value={formSettings.shortName}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    shortName: e.target.value,
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="set-admin-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nama Administrator
                </label>
                <input
                  id="set-admin-name"
                  type="text"
                  value={formSettings.adminName}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      adminName: e.target.value,
                    })
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label
                  htmlFor="set-academic-year"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Tahun Ajaran Aktif
                </label>
                <input
                  id="set-academic-year"
                  type="text"
                  value={formSettings.academicYear}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      academicYear: e.target.value,
                    })
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </form>

        {/* Quick Register Santri + Reset Storage */}
        <div className="space-y-4 lg:col-span-6">
          <form
            onSubmit={handleAddSantri}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <h2 className="text-base font-bold text-slate-900">
              Registrasi Santri Baru
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Santri baru ditambahkan di akhir daftar Home sebagai santri
              terbaru.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pengaturan-nama-santri"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nama Santri
                </label>
                <input
                  id="pengaturan-nama-santri"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nama lengkap santri..."
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="pengaturan-kelas-santri"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Kelas Diniyah
                </label>
                <select
                  id="pengaturan-kelas-santri"
                  value={newKelas}
                  onChange={(e) => setNewKelas(e.target.value as KelasDiniyah)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {KELAS_DINIYAH_LIST.map((kelas) => (
                    <option key={kelas} value={kelas}>
                      Kelas {kelas}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Tambah ke Daftar</span>
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Reset Data Lokal Browser
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Kembalikan seluruh data ke setelan awal 85 santri (Kelas
                  1B–5B).
                </p>
              </div>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0 hover:bg-red-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Data Awal</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="h-8 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllData();
                      setConfirmReset(false);
                    }}
                    className="h-8 rounded-md bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Ya, Reset Sekarang
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Manage Existing Santri — Full List */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Kelola Daftar Santri ({santriList.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Urutan kronologis dari santri paling lama hingga terbaru.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari santri..."
              className="h-8 w-full rounded-lg border border-slate-200 pl-8 pr-3 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="w-16 px-5 py-2.5">No</th>
                <th className="px-5 py-2.5">Nama Santri</th>
                <th className="px-5 py-2.5">Kelas Diniyah</th>
                <th className="px-5 py-2.5">Tgl Masuk</th>
                <th className="w-36 px-5 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSantri.map((s, idx) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-2.5 font-mono text-xs text-slate-600 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="px-5 py-2.5 font-medium text-slate-900">
                    {s.name}
                  </td>
                  <td className="px-5 py-2.5 text-slate-600">
                    Kelas {s.kelasDiniyah}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-xs text-slate-500 tabular-nums">
                    {s.registeredAt}
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    {confirmDeleteId === s.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSantri(s.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                        >
                          Hapus
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(s.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
