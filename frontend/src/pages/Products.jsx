import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { products } from '../api';

const UNITS = ['kg', 'g', 'piece', 'dozen', 'litre', 'ml', 'box', 'bundle'];

const s = {
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 },
  title: { fontSize: 22, fontWeight: 700, color: '#374151' },
  addBtn: { display: 'flex', alignItems: 'center', gap: 6, background: '#374151', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 14, fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 },
  productCard: {
    background: '#fff', borderRadius: 12, padding: '18px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  productName: { fontSize: 15, fontWeight: 700, color: '#1a1a1a' },
  productUnit: { fontSize: 12, color: '#6b7280', background: '#f3f4f6', padding: '2px 8px', borderRadius: 12, display: 'inline-block' },
  actions: { display: 'flex', gap: 8, marginTop: 4 },
  editBtn: { flex: 1, padding: '6px', border: '1px solid #3b82f6', borderRadius: 7, color: '#3b82f6', background: 'none', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 },
  deleteBtn: { flex: 1, padding: '6px', border: '1px solid #ef4444', borderRadius: 7, color: '#ef4444', background: 'none', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 5 },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff', marginBottom: 12 },
  saveBtn: { width: '100%', background: '#374151', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', fontSize: 15, fontWeight: 600, marginTop: 4 },
  empty: { textAlign: 'center', padding: '60px 20px', color: '#9ca3af' },
};

const FRUITS = ['🍎','🍊','🍋','🍇','🍓','🫐','🍑','🍒','🥭','🍍','🍌','🍉','🥝','🍈','🍐'];
const getFruitEmoji = (name) => {
  const map = { apple:'🍎', orange:'🍊', lemon:'🍋', grape:'🍇', strawberry:'🍓', mango:'🥭', pineapple:'🍍', banana:'🍌', watermelon:'🍉', kiwi:'🥝', pear:'🍐', cherry:'🍒', papaya:'🍈', guava:'🍑' };
  const key = name.toLowerCase();
  return Object.entries(map).find(([k]) => key.includes(k))?.[1] || '🍑';
};

export default function Products() {
  const [productList, setProductList] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', unit: 'kg' });

  const load = () => products.getAll().then(r => setProductList(r.data)).catch(console.error);
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm({ name: '', unit: 'kg' }); setEditItem(null); setModalOpen(true); };
  const openEdit = (p) => { setForm({ name: p.name, unit: p.unit }); setEditItem(p); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.name.trim()) return alert('Product name is required');
    try {
      if (editItem) await products.update(editItem.id, form);
      else await products.create(form);
      setModalOpen(false); load();
    } catch (e) { alert('Error: ' + e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await products.delete(id); load();
  };

  return (
    <div>
      <div style={s.header}>
        <div>
          <div style={s.title}>Products / Items</div>
          <div style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>{productList.length} products</div>
        </div>
        <button style={s.addBtn} onClick={openAdd}><Plus size={16} /> Add Product</button>
      </div>

      {productList.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🍎</div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>No products yet</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Add your fruits and items to get started</div>
        </div>
      ) : (
        <div style={s.grid}>
          {productList.map(p => (
            <div key={p.id} style={s.productCard}>
              <div style={{ fontSize: 32 }}>{getFruitEmoji(p.name)}</div>
              <div>
                <div style={s.productName}>{p.name}</div>
                <span style={s.productUnit}>{p.unit}</span>
              </div>
              <div style={s.actions}>
                <button style={s.editBtn} onClick={() => openEdit(p)}><Pencil size={13} /> Edit</button>
                <button style={s.deleteBtn} onClick={() => handleDelete(p.id)}><Trash2 size={13} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Product' : 'Add New Product'}>
        <div>
          <label style={s.label}>Product Name *</label>
          <input style={s.input} placeholder="e.g. Apple, Mango, Banana..."
            value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
          />
          <label style={s.label}>Unit of Measurement</label>
          <select style={s.input} value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}>
            {UNITS.map(u => <option key={u}>{u}</option>)}
          </select>
          <button style={s.saveBtn} onClick={handleSave}>{editItem ? 'Update Product' : 'Add Product'}</button>
        </div>
      </Modal>
    </div>
  );
}
