import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ── CSV ──────────────────────────────────────────────────────────────────────
export function exportCSV(rows, columns, filename) {
  const header = columns.map(c => c.label).join(',');
  const body = rows.map(row =>
    columns.map(c => {
      const val = c.value(row) ?? '';
      // Wrap in quotes if contains comma/newline
      return String(val).includes(',') || String(val).includes('\n')
        ? `"${String(val).replace(/"/g, '""')}"`
        : String(val);
    }).join(',')
  ).join('\n');

  const blob = new Blob(['﻿' + header + '\n' + body], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename + '.csv');
}

// ── Excel ────────────────────────────────────────────────────────────────────
export function exportExcel(rows, columns, filename, sheetName = 'Sheet1') {
  const wsData = [
    columns.map(c => c.label),
    ...rows.map(row => columns.map(c => c.value(row) ?? '')),
  ];

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Auto-width columns
  const colWidths = columns.map((c, ci) => ({
    wch: Math.max(
      c.label.length,
      ...rows.map(row => String(c.value(row) ?? '').length)
    ) + 2,
  }));
  ws['!cols'] = colWidths;

  // Bold header row
  columns.forEach((_, ci) => {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: ci });
    if (ws[cellRef]) ws[cellRef].s = { font: { bold: true } };
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename + '.xlsx');
}

// ── PDF ──────────────────────────────────────────────────────────────────────
export function exportPDF(rows, columns, filename, title, summary) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Title
  doc.setFontSize(16);
  doc.setTextColor(22, 101, 52); // green
  doc.text(title, 14, 18);

  // Date
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text('Generated: ' + new Date().toLocaleString('en-IN'), 14, 25);

  // Summary line
  if (summary) {
    doc.setFontSize(10);
    doc.setTextColor(50);
    doc.text(summary, 14, 32);
  }

  const startY = summary ? 38 : 32;

  autoTable(doc, {
    startY,
    head: [columns.map(c => c.label)],
    body: rows.map(row => columns.map(c => c.value(row) ?? '')),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [22, 101, 52],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
    },
    alternateRowStyles: { fillColor: [240, 253, 244] },
    columnStyles: columns.reduce((acc, c, i) => {
      if (c.align) acc[i] = { halign: c.align };
      return acc;
    }, {}),
  });

  doc.save(filename + '.pdf');
}

// ── Helper ───────────────────────────────────────────────────────────────────
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
