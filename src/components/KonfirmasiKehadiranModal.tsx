import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Home,
  Info,
  MinusCircle,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import {
  getStatusOptionsForActivity,
  parseJamToHourMinute,
} from '../data/seedData';
import { ActivityType, AttendanceStatus, Santri } from '../types/attendance';

interface KonfirmasiKehadiranModalProps {
  isOpen: boolean;
  santri: Santri | null;
  activity: ActivityType;
  activityLabel: string;
  dateLabel: string;
  initialStatus: AttendanceStatus;
  initialJamAbsen?: string;
  onClose: () => void;
  onSave: (status: AttendanceStatus, jamAbsen?: string) => void;
}

const HOURS_24 = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, '0')
);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, '0')
);

export function KonfirmasiKehadiranModal({
  isOpen,
  santri,
  activity,
  activityLabel,
  dateLabel,
  initialStatus,
  initialJamAbsen,
  onClose,
  onSave,
}: KonfirmasiKehadiranModalProps) {
  const [selectedStatus, setSelectedStatus] =
    useState<AttendanceStatus>(initialStatus);
  const [selectedHour, setSelectedHour] = useState('13');
  const [selectedMinute, setSelectedMinute] = useState('45');

  useEffect(() => {
    if (isOpen) {
      const allowedOptions = getStatusOptionsForActivity(activity);
      const resolvedStatus = allowedOptions.includes(initialStatus)
        ? initialStatus
        : 'Hadir';
      setSelectedStatus(resolvedStatus);
      const parsed = parseJamToHourMinute(initialJamAbsen);
      setSelectedHour(parsed.hour);
      setSelectedMinute(parsed.minute);
    }
  }, [isOpen, activity, initialStatus, initialJamAbsen]);

  if (!isOpen || !santri) return null;

  const options = getStatusOptionsForActivity(activity);

  const getOptionStyle = (status: AttendanceStatus, active: boolean) => {
    if (!active) {
      return 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100';
    }
    switch (status) {
      case 'Hadir':
        return 'border-emerald-600 bg-emerald-600 text-white';
      case 'Sakit':
        return 'border-amber-600 bg-amber-600 text-white';
      case 'Izin':
        return 'border-sky-600 bg-sky-600 text-white';
      case 'Pulang':
        return 'border-indigo-600 bg-indigo-600 text-white';
      case 'Alpha':
        return 'border-red-600 bg-red-600 text-white';
      case 'Terlambat':
        return 'border-orange-600 bg-orange-600 text-white';
      default:
        return 'border-slate-700 bg-slate-700 text-white';
    }
  };

  const getOptionIcon = (status: AttendanceStatus) => {
    switch (status) {
      case 'Hadir':
        return CheckCircle2;
      case 'Sakit':
        return Stethoscope;
      case 'Izin':
        return FileText;
      case 'Pulang':
        return Home;
      case 'Alpha':
        return XCircle;
      case 'Terlambat':
        return Clock;
      default:
        return MinusCircle;
    }
  };

  const showIndonesianTimePicker =
    (activity === 'pulang_sekolah' &&
      (selectedStatus === 'Hadir' || selectedStatus === 'Pulang')) ||
    selectedStatus === 'Pulang';

  const handleConfirm = () => {
    const formattedIndonesianTime = `${selectedHour}.${selectedMinute} WIB`;
    if (activity === 'pulang_sekolah') {
      const resolvedTime =
        selectedStatus === 'Hadir' || selectedStatus === 'Pulang'
          ? formattedIndonesianTime
          : '-';
      onSave(selectedStatus, resolvedTime);
    } else if (selectedStatus === 'Pulang') {
      onSave(selectedStatus, formattedIndonesianTime);
    } else {
      onSave(selectedStatus);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-konfirmasi-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700">
            <Info className="h-5 w-5" />
          </div>
          <h3
            id="modal-konfirmasi-title"
            className="text-lg font-bold text-slate-900"
          >
            Konfirmasi Kehadiran
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Pilih keterangan kehadiran untuk{' '}
            <span className="font-semibold text-slate-900">{santri.name}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activityLabel} <span aria-hidden="true">·</span> Kelas{' '}
            {santri.kelasDiniyah} <span aria-hidden="true">·</span> {dateLabel}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {options.map((option) => {
            const Icon = getOptionIcon(option);
            const active = selectedStatus === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedStatus(option)}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${getOptionStyle(
                  option,
                  active
                )}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{option}</span>
              </button>
            );
          })}
        </div>

        {showIndonesianTimePicker && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label className="block text-xs font-semibold text-slate-700">
              Jam Absen Pulang (Format 24 Jam Indonesia / WIB)
            </label>
            <div className="mt-2 flex items-center gap-2">
              <select
                aria-label="Jam (WIB)"
                value={selectedHour}
                onChange={(e) => setSelectedHour(e.target.value)}
                className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {HOURS_24.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <span className="font-mono text-base font-bold text-slate-500">
                .
              </span>
              <select
                aria-label="Menit"
                value={selectedMinute}
                onChange={(e) => setSelectedMinute(e.target.value)}
                className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {MINUTES_60.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-700">
                WIB
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
              Tercatat sebagai:{' '}
              <span className="font-mono font-semibold text-slate-800">
                {selectedHour}.{selectedMinute} WIB
              </span>
            </p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <Check className="h-4 w-4" />
            <span>Simpan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
