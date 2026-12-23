import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import AdminPage from '../../components/admin/AdminPage';
import ConfirmModal from '../../components/admin/ConfirmModal';

const empty = { code: '', type: 'percentage', value: '', minPurchase: 0, maxDiscount: 0, expiresAt: '', isActive: true };

export default function AdminCoupons() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const load = () => api.get('/admin/coupons').then((r) => setItems(r.data.data.items || [])).catch(() => {});
  useEffect(() => { load(); }, []);
  const save = async () => {
    try {
      if (!String(form.code || '').trim()) return toast.error('Coupon code is required');
      if (form.value === '' || Number.isNaN(Number(form.value))) return toast.error('Value is required');
      if (!form.expiresAt) return toast.error('Expiry date is required');
      const payload = { ...form, code: String(form.code).toUpperCase().trim(), value: Number(form.value || 0), minPurchase: Number(form.minPurchase || 0), maxDiscount: Number(form.maxDiscount || 0), usageLimit: 0 };
      if (editing) await api.put(`/admin/coupons/${editing}`, payload); else await api.post('/admin/coupons', payload);
      toast.success('Coupon saved'); setForm(empty); setEditing(null); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };
  const edit = (c) => { setEditing(c._id); setForm({ code: c.code || '', type: c.type || 'percentage', value: c.value ?? '', minPurchase: c.minPurchase ?? 0, maxDiscount: c.maxDiscount ?? 0, expiresAt: c.expiresAt ? String(c.expiresAt).slice(0, 10) : '', isActive: c.isActive !== false }); };
  const del = async () => { if (!confirm) return; try { await api.delete(`/admin/coupons/${confirm}`); toast.success('Coupon deleted'); setConfirm(null); load(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); } };

  return (
    <AdminPage title="Coupons" subtitle="Create and manage discount codes.">
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-5">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Code</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Value</th><th className="py-2 pr-3">Active</th><th className="py-2 text-right">Actions</th></tr></thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id} className="border-b border-line/60 last:border-0">
                  <td className="py-3 pr-3 font-medium text-ink">{c.code}</td><td className="py-3 pr-3 capitalize text-muted">{c.type}</td><td className="py-3 pr-3 text-muted">{c.type === 'percentage' ? `${c.value}%` : `Rs. ${c.value}`}</td>
                  <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{c.isActive ? 'Yes' : 'No'}</span></td>
                  <td className="py-3 text-right"><div className="inline-flex gap-2"><button onClick={() => edit(c)} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-accent"><Pencil size={15} /></button><button onClick={() => setConfirm(c._id)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button></div></td>
                </tr>
              ))}
              {!items.length && <tr><td colSpan="5" className="py-8 text-center text-muted">No coupons yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-3">
          <p className="font-heading text-2xl text-ink">{editing ? 'Edit' : 'Add'} Coupon</p>
          <label className="block text-sm text-muted">Coupon code<input placeholder="e.g. WELCOME10" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
          <label className="block text-sm text-muted">Discount type<select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="percentage">Percentage (%)</option><option value="fixed">Fixed amount (Rs.)</option></select></label>
          <label className="block text-sm text-muted">{form.type === 'percentage' ? 'Discount value (%)' : 'Discount value (Rs.)'}<input type="number" min="0" placeholder={form.type === 'percentage' ? 'e.g. 10' : 'e.g. 100'} value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
          <label className="block text-sm text-muted">Minimum purchase (Rs.)<input type="number" min="0" placeholder="e.g. 499" value={form.minPurchase} onChange={(e) => setForm((f) => ({ ...f, minPurchase: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
          <label className="block text-sm text-muted">Max discount (Rs., 0 = no limit)<input type="number" min="0" placeholder="e.g. 200" value={form.maxDiscount} onChange={(e) => setForm((f) => ({ ...f, maxDiscount: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
          <label className="block text-sm text-muted">Expiry date<input type="date" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />Active</label>
          <Button onClick={save} className="w-full">Save</Button>
          {editing && <Button variant="secondary" className="w-full" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>}
        </div>
      </div>
          <ConfirmModal open={!!confirm} title="Delete coupon" message="Delete this coupon?" onConfirm={del} onClose={() => setConfirm(null)} />
    </AdminPage>
  );
}
