import { PrintableReportData } from '../types/attendance';

function escapeHtml(value: string | number): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadExcelXLS(
  filename: string,
  report: PrintableReportData
): void {
  const headerCells = report.headers
    .map(
      (h) =>
        `<th style="background:#1E293B;color:#FFFFFF;font-weight:bold;border:1px solid #CBD5E1;padding:6px 8px;text-align:left;">${escapeHtml(
          h
        )}</th>`
    )
    .join('');

  const bodyRows = report.rows
    .map((row, rowIdx) => {
      const bg = rowIdx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      const cells = row
        .map(
          (cell) =>
            `<td style="background:${bg};border:1px solid #CBD5E1;padding:5px 8px;mso-number-format:'\\@';">${escapeHtml(
              cell
            )}</td>`
        )
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <style>
          body { font-family: Arial, sans-serif; font-size: 11pt; color: #0F172A; }
          table { border-collapse: collapse; width: 100%; }
        </style>
      </head>
      <body>
        <h2 style="margin:0 0 4px 0;">${escapeHtml(report.schoolName)}</h2>
        <h3 style="margin:0 0 4px 0;">${escapeHtml(report.title)}</h3>
        <p style="margin:0 0 8px 0;font-size:10pt;color:#475569;">
          ${escapeHtml(report.subtitle)} | Jenis: ${escapeHtml(
    report.modeLabel
  )} | Periode: ${escapeHtml(report.periodLabel)}
        </p>
        ${
          report.note
            ? `<p style="margin:0 0 10px 0;font-size:9.5pt;color:#334155;">Catatan: ${escapeHtml(
                report.note
              )}</p>`
            : ''
        }
        <table>
          <thead><tr>${headerCells}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF' + html], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const finalName = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  triggerBlobDownload(blob, finalName);
}

export function downloadWordDOC(
  filename: string,
  report: PrintableReportData
): void {
  const headerCells = report.headers
    .map(
      (h) =>
        `<th style="background:#1E293B;color:#FFFFFF;font-weight:bold;border:1px solid #94A3B8;padding:6px 8px;text-align:left;font-size:9.5pt;">${escapeHtml(
          h
        )}</th>`
    )
    .join('');

  const bodyRows = report.rows
    .map((row, rowIdx) => {
      const bg = rowIdx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      const cells = row
        .map(
          (cell) =>
            `<td style="background:${bg};border:1px solid #CBD5E1;padding:5px 7px;font-size:9pt;">${escapeHtml(
              cell
            )}</td>`
        )
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(report.title)}</title>
        <style>
          @page { size: A4 landscape; margin: 1.5cm; }
          body { font-family: 'Calibri', Arial, sans-serif; color: #0F172A; }
          .header-box { border-bottom: 2px solid #1E293B; padding-bottom: 8px; margin-bottom: 14px; }
          h1 { margin: 0; font-size: 16pt; color: #0F172A; }
          h2 { margin: 4px 0 2px 0; font-size: 12pt; color: #1E293B; }
          p { margin: 2px 0; font-size: 10pt; color: #475569; }
          table { border-collapse: collapse; width: 100%; margin-top: 10px; }
          .footer-sign { margin-top: 28px; text-align: right; font-size: 10pt; }
        </style>
      </head>
      <body>
        <div class="header-box">
          <h1>${escapeHtml(report.schoolName)}</h1>
          <p>Kendal, Dander, Bojonegoro · Sistem Informasi Absensi Santri</p>
        </div>
        <h2>${escapeHtml(report.title)}</h2>
        <p>${escapeHtml(report.subtitle)} · Jenis Laporan: ${escapeHtml(
    report.modeLabel
  )} · Periode: ${escapeHtml(report.periodLabel)}</p>
        ${
          report.note
            ? `<p style="margin-top:6px;color:#334155;"><strong>Catatan:</strong> ${escapeHtml(
                report.note
              )}</p>`
            : ''
        }
        <table>
          <thead><tr>${headerCells}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
        <div class="footer-sign">
          <p>Mengetahui,</p>
          <p style="margin-top:42px;"><strong>Pengurus / Administrator Pesantren</strong></p>
        </div>
      </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF' + html], {
    type: 'application/msword;charset=utf-8;',
  });
  const finalName = filename.endsWith('.doc') ? filename : `${filename}.doc`;
  triggerBlobDownload(blob, finalName);
}

export function triggerPrintDialog(): void {
  window.print();
}
