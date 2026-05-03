import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import ExportButton from '../components/ExportButton';
import { sales, products } from '../api';

const EXPORT_COLS = [
  { label: 'Date',         value: r => new Date(r.sale_date).toLocaleDateString('en-IN') },
  { label: 'Product',      value: r => r.product_name },
  { label: 'Quantity',     value: r => r.quantity,        align: 'right' },
  { label: 'Unit',         value: r => r.unit },
  { label: 'Price/Unit',   value: r => parseFloat(r.price_per_unit).toFixed(2), align: 'right' },
  { label: 'Total (₹)',    value: r => parseFloat(r.total_amount).toFixed(2),   align: 'right' },
  { label: 'Customer',     value: r => r.customer_name || '' },
  { label: 'Notes',        value: r => r.notes || '' },
];

const fmt = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Date().toISOString().split('T')[0];

const emptyForm = {
  product_id: '', product_name: '', quantity: '',
  unit: 'kg', price_per_unit: '', customer_name: '', notes: '', sale_date: today(),
};

const s = {
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 },
  title: { fontSize: 22, fontWeight: 700, color: '#166534' },
  addBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    background: '#16a34a', color: '#fff', border: 'none',
    borderRadius: 8, padding: '9px 16px', fontSize: 14, fontWeight: 600,
  },
  toolbar: { display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' },
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#fff', border: '1px solid #d1d5db', borderRadius: 8,
    padding: '7px 12px', flex: 1, minWidth: 200,
  },
  searchInput: { border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: 14 },
  dateInput: {
    border: '1px solid #d1d5db', borderRadius: 8, padding: '7px 12px',
    fontSize: 13, background: '#fff', outline: 'none',
  },
  card: { background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#6b7280', background: '#f9fafb', borderBottom: '1px solid #e5e7eb', textTransform: 'uppercase', letterSpacing: '0.05em' },
  td: { padding: '12px 16px', fontSize: 14, color: '#374151', borderBottom: '1px solid #f3f4f6' },
  actionBtn: { border: 'none', background: 'none', cursor: 'pointer', padding: 4, borderRadius: 6 },
  total: { padding: '12px 16px', background: '#f9fafb', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: 24, fontSize: 14 },
  label: { display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 5 },
  input: {
    width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
    borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff',
  },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 },
  row3: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, marginBottom: 12 },
  saveBtn: {
    width: '100%', background: '#16a34a', color: '#fff', border: 'none',
    borderRadius: 8, padding: '11px', fontSize: 15, fontWeight: 600, marginTop: 4,
  },
  totalLine: { background: '#f0fdf4', padding: '10px 12px', borderRadius: 8, marginBottom: 12, fontSize: 14, color: '#166534', fontWeight: 600 },
};

export default function Sales() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [productList, setProductList] = useState([]);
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
      const res = await sales.getAll(params);
      setRows(res.data.rows);
      setTotal(res.data.total);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [fromDate, toDate]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    products.getAll().then(r => setProductList(r.data)).catch(() => {});
  }, []);

  const openAdd = () => { setForm(emptyForm); setEditRow(null); setModalOpen(true); };
  const openEdit = (row) => {
    setForm({
      product_id: row.product_id || '',
      product_name: row.product_name,
      quantity: row.quantity,
      unit: row.unit,
      price_per_unit: row.price_per_unit,
      customer_name: row.customer_name || '',
      notes: row.notes || '',
      sale_date: row.sale_date?.split('T')[0] || today(),
    });
    setEditRow(row);
    setModalOpen(true);
  };

  const handleProductChange = (e) => {
    const id = e.target.value;
    const product = productList.find(p => p.id === parseInt(id));
    setForm(f => ({ ...f, product_id: id, product_name: product?.name || '', unit: product?.unit || 'kg' }));
  };

  const handleSave = async () => {
    if (!form.product_name || !form.quantity || !form.price_per_unit) return alert('Fill required fields');
    try {
      if (editRow) {
        await sales.update(editRow.id, form);
      } else {
        await sales.create(form);
      }
      setModalOpen(false);
      load();
    } catch (e) { alert('Error saving: ' + e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this sale?')) return;
    await sales.delete(id);
    load();
  };

  const filtered = rows.filter(r =>
    r.product_name.toLowerCase().includes(search.toLowerCase()) ||
    (r.customer_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = filtered.reduce((s, r) => s + parseFloat(r.total_amount), 0);
  const calcTotal = parseFloat(form.quantity || 0) * parseFloat(form.price_per_unit || 0);

  return (
    <div>
      <div style={s.header}>
        <div>
          <div style={s.title}>Sales Entry</div>
          <div style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>{total} total records</div>
        </div>
        <button style={s.addBtn} onClick={openAdd}><Plus size={16} /> New Sale</button>
      </div>

      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <Search size={15} color="#9ca3af" />
          <input style={s.searchInput} placeholder="Search product, customer..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <input type="date" style={s.dateInput} value={fromDate} onChange={e => setFromDate(e.target.value)} title="From date" />
        <input type="date" style={s.dateInput} value={toDate} onChange={e => setToDate(e.target.value)} title="To date" />
        <button style={{ ...s.addBtn, background: '#f1f5f9', color: '#374151' }} onClick={load}><RefreshCw size={15} /></button>
        <ExportButton
          rows={filtered}
          columns={EXPORT_COLS}
          filename={`sales-${new Date().toISOString().split('T')[0]}`}
          title="Sales Report — Fruit Shop"
          summary={`Period: ${fromDate || 'All'} to ${toDate || 'All'} | Records: ${filtered.length} | Total: ₹${totalRevenue.toFixed(2)}`}
        />
      </div>

      <div style={s.card}>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Date</th>
                <th style={s.th}>Product</th>
                <th style={s.th}>Qty</th>
                <th style={s.th}>Price/Unit</th>
                <th style={s.th}>Total</th>
                <th style={s.th}>Customer</th>
                <th style={s.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ ...s.td, textAlign: 'center', color: '#9ca3af', padding: '40px' }}>
                  {loading ? 'Loading...' : 'No sales found. Add your first sale!'}
                </td></tr>
              ) : filtered.map(row => (
                <tr key={row.id} style={{ transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <td style={s.td}>{new Date(row.sale_date).toLocaleDateString('en-IN')}</td>
                  <td style={s.td}><strong>{row.product_name}</strong></td>
                  <td style={s.td}>{row.quantity} {row.unit}</td>
                  <td style={s.td}>{fmt(row.price_per_unit)}</td>
                  <td style={{ ...s.td, fontWeight: 600, color: '#166534' }}>{fmt(row.total_amount)}</td>
                  <td style={s.td}>{row.customer_name || '—'}</td>
                  <td style={s.td}>
                    <button style={{ ...s.actionBtn, color: '#3b82f6' }} onClick={() => openEdit(row)}><Pencil size={15} /></button>
                    <button style={{ ...s.actionBtn, color: '#ef4444' }} onClick={() => handleDelete(row.id)}><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={s.total}>
          <span style={{ color: '#6b7280' }}>Showing {filtered.length} records</span>
          <span style={{ fontWeight: 700, color: '#166534' }}>Total: {fmt(totalRevenue)}</span>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editRow ? 'Edit Sale' : 'New Sale Entry'}>
        <div style={{ marginBottom: 12 }}>
          <label style={s.label}>Product *</label>
          <select style={s.input} value={form.product_id} onChange={handleProductChange}>
            <option value="">— Select Product —</option>
            {productList.map(p => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
          </select>
          {!form.product_id && (
            <input style={{ ...s.input, marginTop: 6 }} placeholder="Or type product name manually"
              value={form.product_name} onChange={e => setForm(f => ({ ...f, product_name: e.target.value }))} />
          )}
        </div>

        <div style={s.row3}>
          <div>
            <label style={s.label}>Quantity *</label>
            <input style={s.input} type="number" min="0" step="0.01" placeholder="0"
              value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
          </div>
          <div>
            <label style={s.label}>Unit</label>
            <select style={s.input} value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}>
              {['kg','g','piece','dozen','litre','ml','box','bundle'].map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label style={s.label}>Price/Unit *</label>
            <input style={s.input} type="number" min="0" step="0.01" placeholder="0.00"
              value={form.price_per_unit} onChange={e => setForm(f => ({ ...f, price_per_unit: e.target.value }))} />
          </div>
        </div>

        {calcTotal > 0 && (
          <div style={s.totalLine}>Total Amount: {fmt(calcTotal)}</div>
        )}

        <div style={s.row2}>
          <div>
            <label style={s.label}>Date *</label>
            <input style={s.input} type="date" value={form.sale_date} onChange={e => setForm(f => ({ ...f, sale_date: e.target.value }))} />
          </div>
          <div>
            <label style={s.label}>Customer Name</label>
            <input style={s.input} placeholder="Optional" value={form.customer_name} onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))} />
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={s.label}>Notes</label>
          <textarea style={{ ...s.input, height: 60, resize: 'vertical' }} placeholder="Optional notes..."
            value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>

        <button style={s.saveBtn} onClick={handleSave}>{editRow ? 'Update Sale' : 'Save Sale'}</button>
      </Modal>
    </div>
  );
}
