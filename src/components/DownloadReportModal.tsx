import { useEffect, useState } from 'react';
import {
  CalendarClock,
  FileSpreadsheet,
  FileText,
  Printer,
  X,
} from 'lucide-react';
import {
  ExportFileFormat,
  PrintableReportData,
} from '../types/attendance';
import {
  downloadExcelXLS,
  downloadWordDOC,
  triggerPrintDialog,
} from '../utils/exportUtils';

interface DownloadReportModalProps {
  isOpen: boolean;
  isBlockedFuture: boolean;
  blockedMessage?: string;
  report: PrintableReportData | null;
  filenameBase: string;
  allowPdfOption?: boolean;
  defaultFormat?: ExportFileFormat;
  onClose: () => void;
  onPreparePrint: (report: PrintableReportData) => void;
  onNotify: (msg: string) => void;
}

export function DownloadReportModal({
  isOpen,
  isBlockedFuture,
  blockedMessage,
  report,
  filenameBase,
  allowPdfOption = false,
  defaultFormat = 'excel',
  onClose,
  onPreparePrint,
  onNotify,
}: DownloadReportModalProps) {
  const [selectedFormat, setSelectedFormat] =
    useState<ExportFileFormat>(defaultFormat);

  useEffect(() => {
    if (isOpen) {
      setSelectedFormat(defaultFormat);
      if (!isBlockedFuture && report) {
        onPreparePrint(report);
      }
    }
  }, [isOpen, isBlockedFuture, report, defaultFormat, onPreparePrint]);

  if (!isOpen) return null;

  if (isBlockedFuture) {
    return (
      <div
        className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-blocked-title"
      >
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-600">
              <CalendarClock className="h-6 w-6" />
            </div>
            <h3
              id="modal-blocked-title"
              className="text-lg font-bold text-slate-900"
            >
              Laporan Belum Dapat Diunduh
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {blockedMessage ||
                'Mohon maaf, laporan untuk tanggal atau periode yang dipilih belum dapat diunduh karena hari tersebut belum terlaksana. Silakan pilih tanggal hari ini atau tanggal sebelumnya yang sudah tercatat.'}
            </p>
          </div>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg bg-blue-600 px-6 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Baik, Mengerti
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const handleConfirmDownload = () => {
    onPreparePrint(report);
    // Step 1: Always invoke Print Dialog first as requested
    triggerPrintDialog();

    // Step 2: Immediately download selected format file after Print Dialog returns
    if (selectedFormat === 'excel') {
      downloadExcelXLS(filenameBase, report);
      onNotify(`File Excel "${filenameBase}.xls" berhasil diunduh.`);
    } else if (selectedFormat === 'word') {
      downloadWordDOC(filenameBase, report);
      onNotify(`File Word "${filenameBase}.doc" berhasil diunduh.`);
    } else {
      onNotify('Dialog cetak / simpan PDF telah dijalankan.');
    }
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-download-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3
              id="modal-download-title"
              className="text-base font-bold text-slate-900"
            >
              Unduh Laporan ({report.modeLabel})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {report.title} <span aria-hidden="true">·</span>{' '}
              {report.periodLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">
                Ringkasan Data Unduhan
              </span>
              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                {report.rows.length} Baris Data
              </span>
            </div>
            {report.note && (
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                {report.note}
              </p>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">
              Pilih Bentuk File yang Diinginkan
            </p>
            <div
              className={`mt-2 grid gap-2.5 ${
                allowPdfOption ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedFormat('excel')}
                className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-colors ${
                  selectedFormat === 'excel'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Excel (.xls)
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Tabel spreadsheet rapi siap olah
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedFormat('word')}
                className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-colors ${
                  selectedFormat === 'word'
                    ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Word (.doc)</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Dokumen resmi kop pesantren
                  </p>
                </div>
              </button>

              {allowPdfOption && (
                <button
                  type="button"
                  onClick={() => setSelectedFormat('pdf')}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-colors ${
                    selectedFormat === 'pdf'
                      ? 'border-slate-800 bg-slate-100 ring-1 ring-slate-800'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-200 text-slate-800">
                    <Printer className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Cetak / PDF
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Simpan PDF via Print Dialog
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2.5 text-[11px] text-blue-900">
            <Printer className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
            <span>
              Sesuai alur cetak, <strong>Print Dialog</strong> akan ditampilkan
              terlebih dahulu sebelum file{' '}
              {selectedFormat === 'excel'
                ? 'Excel (.xls)'
                : selectedFormat === 'word'
                ? 'Word (.doc)'
                : 'PDF'}{' '}
              diunduh ke perangkat Anda.
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmDownload}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>
              {selectedFormat === 'pdf'
                ? 'Buka Print Dialog (PDF)'
                : `Cetak & Unduh ${
                    selectedFormat === 'excel' ? 'Excel' : 'Word'
                  }`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
