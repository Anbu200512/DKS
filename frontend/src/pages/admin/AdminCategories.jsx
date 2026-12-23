import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import AdminPage from '../../components/admin/AdminPage';
import ConfirmModal from '../../components/admin/ConfirmModal';

const empty = { name: '', slug: '', description: '', image: '', mode: 'category', parent: '', order: 0, isActive: true };
const modeOf = (c) => c?.type === 'product' ? (c.parent ? 'subcategory' : 'category') : (c?.type || 'category');
const labelOf = (c) => c?.type === 'product' ? (c.parent ? 'Subcategory' : 'Product Category') : c?.type === 'recipient' ? 'Recipient' : c?.type === 'occasion' ? 'Occasion' : c?.type;

export default function AdminCategories() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const load = () => api.get('/admin/categories').then((r) => setItems(r.data.data.items || [])).catch(() => {});
  useEffect(() => { load(); }, []);
  const save = async () => {
    try {
      if (!form.name.trim()) return toast.error('Name is required');
      if (form.mode === 'subcategory' && !form.parent) return toast.error('Select a parent category');
      const payload = {
        name: form.name,
        slug: String(form.slug || '').trim(),
        description: form.description,
        image: form.image,
        type: form.mode === 'recipient' ? 'recipient' : form.mode === 'occasion' ? 'occasion' : 'product',
        parent: form.mode === 'subcategory' ? form.parent : null,
        order: Number(form.order || 0),
        isActive: !!form.isActive,
      };
      if (editing) await api.put(`/admin/categories/${editing}`, payload); else await api.post('/admin/categories', payload);
      toast.success('Category saved'); setForm(empty); setEditing(null); load();
    }
    catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };
  const edit = (c) => { setEditing(c._id); setForm({ name: c.name || '', slug: c.slug || '', description: c.description || '', image: c.image || '', mode: modeOf(c), parent: c.parent?._id || c.parent || '', order: c.order ?? 0, isActive: c.isActive !== false }); };
  const del = async () => { if (!confirm) return; try { await api.delete(`/admin/categories/${confirm}`); toast.success('Category deleted'); setConfirm(null); load(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); } };
  const parents = items.filter((c) => c.type === 'product' && !c.parent && c._id !== editing);

  return (
    <AdminPage title="Categories" subtitle="Organize product categories, subcategories, recipients, and occasions.">
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-5">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Parent</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Active</th><th className="py-2 text-right">Actions</th></tr></thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id} className="border-b border-line/60 last:border-0">
                  <td className="py-3 pr-3 font-medium text-ink">{c.name}</td>
                  <td className="py-3 pr-3 text-muted">{c.parent?.name || '-'}</td>
                  <td className="py-3 pr-3 text-muted">{labelOf(c)}</td><td className="py-3 pr-3 text-muted">{c.order}</td>
                  <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{c.isActive ? 'Yes' : 'No'}</span></td>
                  <td className="py-3 text-right"><div className="inline-flex gap-2"><button onClick={() => edit(c)} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-accent"><Pencil size={15} /></button><button onClick={() => setConfirm(c._id)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button></div></td>
                </tr>
              ))}
              {!items.length && <tr><td colSpan="6" className="py-8 text-center text-muted">No categories yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-3">
          <p className="font-heading text-2xl text-ink">{editing ? 'Edit' : 'Add'} Category</p>
          <input placeholder="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
          <input placeholder="Slug (optional)" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
          <select value={form.mode} onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value, parent: e.target.value !== 'subcategory' ? '' : f.parent }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent">
            <option value="category">Product Category (main)</option>
            <option value="subcategory">Subcategory (under a category)</option>
            <option value="recipient">Recipient</option>
            <option value="occasion">Occasion</option>
          </select>
          {form.mode === 'subcategory' && <select value={form.parent} onChange={(e) => setForm((f) => ({ ...f, parent: e.target.value }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="">Select parent category</option>{parents.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>}
          <input placeholder="Image URL (optional)" value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
          <input placeholder="Order" type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" rows={3} />
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />Active</label>
          <Button onClick={save} className="w-full">Save</Button>
          {editing && <Button variant="secondary" className="w-full" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>}
        </div>
      </div>
          <ConfirmModal open={!!confirm} title="Delete category" message="Delete this category?" onConfirm={del} onClose={() => setConfirm(null)} />
    </AdminPage>
  );
}
