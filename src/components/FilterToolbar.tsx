import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import {
  AVAILABLE_YEARS,
  getDaysInMonth,
  isFutureDate,
  isTodayDate,
  MONTH_NAMES,
} from '../data/seedData';
import { FilterState, ReportMode } from '../types/attendance';

interface FilterToolbarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onApply?: () => void;
  showReportMode?: boolean;
}

export function FilterToolbar({
  filters,
  onChange,
  onApply,
  showReportMode = true,
}: FilterToolbarProps) {
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const daysInMonth = getDaysInMonth(filters.month, filters.year);
  const selectedDay = Math.min(filters.day, daysInMonth);
  const showDateSelector = filters.reportMode === 'harian';
  const selectedIsToday = isTodayDate(filters.year, filters.month, selectedDay);
  const selectedIsFuture = isFutureDate(filters.year, filters.month, selectedDay);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target as Node)
      ) {
        setDateDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleModeChange = (mode: ReportMode) => {
    setDateDropdownOpen(false);
    onChange({ ...filters, reportMode: mode });
  };

  const handleMonthChange = (month: number) => {
    const maxDays = getDaysInMonth(month, filters.year);
    onChange({
      ...filters,
      month,
      day: Math.min(filters.day, maxDays),
    });
  };

  const handleYearChange = (year: number) => {
    const maxDays = getDaysInMonth(filters.month, year);
    onChange({
      ...filters,
      year,
      day: Math.min(filters.day, maxDays),
    });
  };

  return (
    <div className="no-print rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-end gap-4">
        {showReportMode && (
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <CalendarRange className="h-3.5 w-3.5 text-slate-500" />
              <span>Jenis Laporan</span>
            </label>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleModeChange('harian')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  filters.reportMode === 'harian'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Harian</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('bulanan')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  filters.reportMode === 'bulanan'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Bulanan</span>
              </button>
            </div>
          </div>
        )}

        {/* Date Picker: ONLY shown in Harian mode; hidden automatically in Bulanan mode */}
        {showDateSelector && (
          <div className="relative flex flex-col gap-1.5" ref={datePickerRef}>
            <label className="text-xs font-semibold text-slate-700">
              Tanggal
            </label>
            <button
              type="button"
              onClick={() => setDateDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={dateDropdownOpen}
              className="inline-flex h-9 min-w-[164px] items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 transition-colors hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <span className="flex items-center gap-2 whitespace-nowrap tabular-nums">
                {selectedIsToday && (
                  <span className="text-xs font-bold text-blue-600">
                    Hari Ini
                  </span>
                )}
                {selectedIsToday && (
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                )}
                <span className="font-mono font-semibold text-slate-900">
                  {selectedDay}
                </span>
                {selectedIsFuture && (
                  <span className="text-[11px] font-medium text-amber-600">
                    (Belum)
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  dateDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dateDropdownOpen && (
              <div
                role="listbox"
                aria-label="Pilih tanggal"
                className="absolute left-0 top-[calc(100%+6px)] z-40 max-h-72 w-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                  (d) => {
                    const isToday = isTodayDate(filters.year, filters.month, d);
                    const isFuture = isFutureDate(
                      filters.year,
                      filters.month,
                      d
                    );
                    const isSelected = d === selectedDay;

                    return (
                      <button
                        key={d}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onChange({ ...filters, day: d });
                          setDateDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                          isSelected
                            ? 'bg-blue-600 text-white font-semibold'
                            : isToday
                            ? 'bg-blue-50 text-blue-900 font-semibold hover:bg-blue-100'
                            : isFuture
                            ? 'text-slate-400 hover:bg-slate-50'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2 whitespace-nowrap">
                          {isToday && (
                            <span
                              className={`text-[11px] font-bold ${
                                isSelected ? 'text-blue-100' : 'text-blue-600'
                              }`}
                            >
                              Hari Ini
                            </span>
                          )}
                          <span className="font-mono text-xs tabular-nums">
                            Tanggal {d}
                          </span>
                        </span>
                        {isFuture && (
                          <span
                            className={`text-[10px] ${
                              isSelected ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            Belum terlaksana
                          </span>
                        )}
                      </button>
                    );
                  }
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="filter-bulan"
            className="text-xs font-semibold text-slate-700"
          >
            Bulan
          </label>
          <select
            id="filter-bulan"
            value={filters.month}
            onChange={(e) => handleMonthChange(Number(e.target.value))}
            className="h-9 min-w-[140px] rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="filter-tahun"
            className="text-xs font-semibold text-slate-700"
          >
            Tahun
          </label>
          <select
            id="filter-tahun"
            value={filters.year}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="h-9 min-w-[104px] rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {AVAILABLE_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="ml-auto flex items-end">
          <button
            type="button"
            onClick={onApply}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Tampilkan Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
