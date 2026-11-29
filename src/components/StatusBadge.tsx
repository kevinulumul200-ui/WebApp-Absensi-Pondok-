import {
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Home,
  MinusCircle,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { AttendanceStatus } from '../types/attendance';

interface StatusBadgeProps {
  status: AttendanceStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const config: Record<
    AttendanceStatus,
    { bg: string; text: string; border: string; icon: typeof CheckCircle2 }
  > = {
    Hadir: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      icon: CheckCircle2,
    },
    Sakit: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      icon: Stethoscope,
    },
    Izin: {
      bg: 'bg-sky-50',
      text: 'text-sky-700',
      border: 'border-sky-200',
      icon: FileText,
    },
    Pulang: {
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      border: 'border-indigo-200',
      icon: Home,
    },
    Alpha: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-200',
      icon: XCircle,
    },
    Terlambat: {
      bg: 'bg-orange-50',
      text: 'text-orange-700',
      border: 'border-orange-200',
      icon: Clock,
    },
    'Belum Absen': {
      bg: 'bg-slate-100',
      text: 'text-slate-600',
      border: 'border-slate-200',
      icon: MinusCircle,
    },
    'Belum Terlaksana': {
      bg: 'bg-slate-50',
      text: 'text-slate-500',
      border: 'border-slate-200 border-dashed',
      icon: CalendarClock,
    },
  };

  const current = config[status] || config['Belum Absen'];
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap ${current.bg} ${current.text} ${current.border} ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}
