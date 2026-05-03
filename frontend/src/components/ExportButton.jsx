import { useState, useRef, useEffect } from 'react';
import { Download, ChevronDown, FileText, FileSpreadsheet, File } from 'lucide-react';
import { exportCSV, exportExcel, exportPDF } from '../utils/export';

const s = {
  wrap: { position: 'relative', display: 'inline-block' },
  btn: {
    display: 'flex', alignItems: 'center', gap: 6,
    background: '#fff', border: '1px solid #d1d5db', color: '#374151',
    borderRadius: 8, padding: '8px 14px', fontSize: 13, fontWeight: 500,
    cursor: 'pointer', transition: 'all 0.15s',
  },
  dropdown: {
    position: 'absolute', top: 'calc(100% + 6px)', right: 0,
    background: '#fff', border: '1px solid #e5e7eb',
    borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    minWidth: 170, zIndex: 500, overflow: 'hidden',
  },
  item: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 14px', cursor: 'pointer', fontSize: 13,
    color: '#374151', transition: 'background 0.1s', userSelect: 'none',
    border: 'none', background: 'none', width: '100%', textAlign: 'left',
  },
  divider: { height: 1, background: '#f3f4f6', margin: '4px 0' },
  header: { padding: '8px 14px 4px', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' },
};

export default function ExportButton({ rows, columns, filename, title, summary }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handle = (type) => {
    setOpen(false);
    if (!rows.length) return alert('No data to export');
    if (type === 'csv') exportCSV(rows, columns, filename);
    if (type === 'excel') exportExcel(rows, columns, filename, title);
    if (type === 'pdf') exportPDF(rows, columns, filename, title, summary);
  };

  return (
    <div style={s.wrap} ref={ref}>
      <button
        style={s.btn}
        onClick={() => setOpen(o => !o)}
        onMouseEnter={e => e.currentTarget.style.borderColor = '#9ca3af'}
        onMouseLeave={e => e.currentTarget.style.borderColor = '#d1d5db'}
      >
        <Download size={15} />
        Export
        <ChevronDown size={13} style={{ opacity: 0.6, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
      </button>

      {open && (
        <div style={s.dropdown}>
          <div style={s.header}>Download as</div>
          {[
            { type: 'csv',   label: 'CSV File',          icon: FileText,        color: '#16a34a', sub: 'Open in Notepad/Excel' },
            { type: 'excel', label: 'Excel (.xlsx)',      icon: FileSpreadsheet, color: '#1d6f42', sub: 'Microsoft Excel format' },
            { type: 'pdf',   label: 'PDF Document',       icon: File,            color: '#dc2626', sub: 'Print-ready layout' },
          ].map(({ type, label, icon: Icon, color, sub }) => (
            <button
              key={type}
              style={s.item}
              onClick={() => handle(type)}
              onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <Icon size={16} color={color} />
              <div>
                <div style={{ fontWeight: 500 }}>{label}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{sub}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
