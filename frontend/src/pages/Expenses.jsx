import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import ExportButton from '../components/ExportButton';
import { expenses } from '../api';

const EXPORT_COLS = [
  { label: 'Date',         value: r => new Date(r.expense_date).toLocaleDateString('en-IN') },
  { label: 'Category',     value: r => r.category },
  { label: 'Amount (₹)',  value: r => parseFloat(r.amount).toFixed(2), align: 'right' },
  { label: 'Description',  value: r => r.description || '' },
];

const fmt = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Date().toISOString().split('T')[0];

const EXPENSE_CATEGORIES = ['Rent', 'Electricity', 'Water', 'Labour/Wages', 'Transport', 'Packaging', 'Equipment', 'Maintenance', 'Marketing', 'Taxes', 'Miscellaneous'];

const emptyForm = { category: 'Rent', amount: '', description: '', expense_date: today() };

const s = {
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 },
  title: { fontSize: 22, fontWeight: 700, color: '#dc2626' },
  addBtn: { display: 'flex', alignItems: 'center', gap: 6, background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 14, fontWeight: 600 },
  toolbar: { display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' },
  searchWrap: { display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #d1d5db', borderRadius: 8, padding: '7px 12px', flex: 1, minWidth: 200 },
  searchInput: { border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: 14 },
  dateInput: { border: '1px solid #d1d5db', borderRadius: 8, padding: '7px 12px', fontSize: 13, background: '#fff', outline: 'none' },
  card: { background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', overflow: 'hidden' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#6b7280', background: '#f9fafb', borderBottom: '1px solid #e5e7eb', textTransform: 'uppercase', letterSpacing: '0.05em' },
  td: { padding: '12px 16px', fontSize: 14, color: '#374151', borderBottom: '1px solid #f3f4f6' },
  actionBtn: { border: 'none', background: 'none', cursor: 'pointer', padding: 4, borderRadius: 6 },
  footer: { padding: '12px 16px', background: '#f9fafb', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: 24, fontSize: 14 },
  label: { display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 5 },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff' },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 },
  saveBtn: { width: '100%', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', fontSize: 15, fontWeight: 600, marginTop: 4 },
};

export default function Expenses() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;
      const res = await expenses.getAll(params);
      setRows(res.data.rows);
      setTotal(res.data.total);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [fromDate, toDate]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(emptyForm); setEditRow(null); setModalOpen(true); };
  const openEdit = (row) => {
    setForm({ category: row.category, amount: row.amount, description: row.description || '', expense_date: row.expense_date?.split('T')[0] || today() });
    setEditRow(row); setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.category || !form.amount) return alert('Fill required fields');
    try {
      if (editRow) await expenses.update(editRow.id, form);
      else await expenses.create(form);
      setModalOpen(false); load();
    } catch (e) { alert('Error: ' + e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    await expenses.delete(id); load();
  };

  const filtered = rows.filter(r =>
    r.category.toLowerCase().includes(search.toLowerCase()) ||
    (r.description || '').toLowerCase().includes(search.toLowerCase())
  );
  const totalExpense = filtered.reduce((s, r) => s + parseFloat(r.amount), 0);

  return (
    <div>
      <div style={s.header}>
        <div>
          <div style={s.title}>Expense Entry</div>
          <div style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>{total} total records</div>
        </div>
        <button style={s.addBtn} onClick={openAdd}><Plus size={16} /> New Expense</button>
      </div>

      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <Search size={15} color="#9ca3af" />
          <input style={s.searchInput} placeholder="Search category, description..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <input type="date" style={s.dateInput} value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <input type="date" style={s.dateInput} value={toDate} onChange={e => setToDate(e.target.value)} />
        <button style={{ ...s.addBtn, background: '#f1f5f9', color: '#374151' }} onClick={load}><RefreshCw size={15} /></button>
        <ExportButton
          rows={filtered}
          columns={EXPORT_COLS}
          filename={`expenses-${new Date().toISOString().split('T')[0]}`}
          title="Expense Report — Fruit Shop"
          summary={`Period: ${fromDate || 'All'} to ${toDate || 'All'} | Records: ${filtered.length} | Total: ₹${totalExpense.toFixed(2)}`}
        />
      </div>

      <div style={s.card}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['Date','Category','Amount','Description','Actions'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} style={{ ...s.td, textAlign: 'center', color: '#9ca3af', padding: '40px' }}>
                  {loading ? 'Loading...' : 'No expenses found. Add your first expense!'}
                </td></tr>
              ) : filtered.map(row => (
                <tr key={row.id}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <td style={s.td}>{new Date(row.expense_date).toLocaleDateString('en-IN')}</td>
                  <td style={s.td}><span className="badge badge-red">{row.category}</span></td>
                  <td style={{ ...s.td, fontWeight: 600, color: '#dc2626' }}>{fmt(row.amount)}</td>
                  <td style={s.td}>{row.description || '—'}</td>
                  <td style={s.td}>
                    <button style={{ ...s.actionBtn, color: '#3b82f6' }} onClick={() => openEdit(row)}><Pencil size={15} /></button>
                    <button style={{ ...s.actionBtn, color: '#ef4444' }} onClick={() => handleDelete(row.id)}><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={s.footer}>
          <span style={{ color: '#6b7280' }}>Showing {filtered.length} records</span>
          <span style={{ fontWeight: 700, color: '#dc2626' }}>Total: {fmt(totalExpense)}</span>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editRow ? 'Edit Expense' : 'New Expense Entry'}>
        <div style={s.row2}>
          <div>
            <label style={s.label}>Category *</label>
            <select style={s.input} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={s.label}>Amount *</label>
            <input style={s.input} type="number" min="0" step="0.01" placeholder="0.00"
              value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
          </div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={s.label}>Date *</label>
          <input style={s.input} type="date" value={form.expense_date} onChange={e => setForm(f => ({ ...f, expense_date: e.target.value }))} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={s.label}>Description</label>
          <textarea style={{ ...s.input, height: 70, resize: 'vertical' }} placeholder="Optional description"
            value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>
        <button style={s.saveBtn} onClick={handleSave}>{editRow ? 'Update Expense' : 'Save Expense'}</button>
      </Modal>
    </div>
  );
}
