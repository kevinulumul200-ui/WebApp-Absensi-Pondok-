import { PrintableReportData } from '../types/attendance';

interface PrintReportSheetProps {
  report: PrintableReportData | null;
}

export function PrintReportSheet({ report }: PrintReportSheetProps) {
  if (!report) return null;

  return (
    <div className="print-only hidden bg-white text-slate-900">
      <div className="flex items-center gap-4 border-b-2 border-slate-900 pb-3 mb-4">
        <img
          src="/assets/aistudio/images_e3489f45.png"
          alt="Logo Pondok Pesantren Abu Dzarrin Al Ridlwan"
          className="h-16 w-12 object-contain"
        />
        <div>
          <h1 className="text-lg font-bold uppercase tracking-tight text-slate-900">
            {report.schoolName}
          </h1>
          <p className="text-xs text-slate-600">
            Kendal, Dander, Bojonegoro · Sistem Informasi Absensi Santri
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-800">
            {report.title} — {report.modeLabel} ({report.periodLabel})
          </p>
        </div>
      </div>

      {report.note && (
        <p className="mb-3 text-[11px] text-slate-700">
          <strong>Catatan:</strong> {report.note}
        </p>
      )}

      <table className="w-full border-collapse text-left text-[10px]">
        <thead>
          <tr>
            {report.headers.map((h, i) => (
              <th
                key={i}
                className="border border-slate-400 bg-slate-100 px-1.5 py-1 font-bold text-slate-900"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {report.rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className="border border-slate-300 px-1.5 py-1 text-slate-800"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-8 flex justify-end text-xs">
        <div className="text-center">
          <p>Mengetahui,</p>
          <p className="mt-12 font-bold">Pengurus / Administrator Pesantren</p>
        </div>
      </div>
    </div>
  );
}
