import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';

export default function AdminInventory() {
  const [data, setData] = useState({ products: [], transactions: [] });
  const [q, setQ] = useState('');
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [qty, setQty] = useState('0');
  const [note, setNote] = useState('Manual adjustment');
  const [saving, setSaving] = useState(false);
  const load = () => api.get('/admin/inventory').then((r) => setData(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return data.products || [];
    return (data.products || []).filter((p) => [p.name, p.sku].filter(Boolean).some((v) => String(v).toLowerCase().includes(term)));
  }, [data.products, q]);
  const submitAdjust = async () => {
    const quantity = Number(qty);
    if (!adjustTarget?._id || !quantity) return toast.error('Enter a non-zero quantity');
    setSaving(true);
    try { await api.post(`/admin/inventory/${adjustTarget._id}/adjust`, { quantity, note: note || 'Manual adjustment' }); toast.success('Inventory updated'); setAdjustTarget(null); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Adjustment failed'); }
    finally { setSaving(false); }
  };

  return (
    <AdminPage title="Inventory" subtitle="Monitor stock levels and record manual adjustments.">
      <div className="space-y-6">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">{filtered.length} products</p>
            <div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product or SKU..." className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm outline-none focus:border-accent" /></div>
          </div>
          <div className="space-y-3 md:hidden">{filtered.map((p) => { const low = p.stock <= (p.lowStockThreshold || 5); const out = p.stock <= 0; return <div key={p._id} className="rounded-xl border border-line p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-medium text-ink">{p.name}</p><p className="text-xs text-muted">{p.sku || 'No SKU'}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${out ? 'bg-red-50 text-red-700' : low ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{out ? 'Out of stock' : low ? 'Low stock' : 'In stock'}</span></div><div className="mt-2 flex items-center justify-between text-sm text-muted"><span>Stock: <b className={out?'text-red-600':low?'text-amber-600':'text-ink'}>{p.stock}</b></span><span>Threshold: {p.lowStockThreshold || 5}</span></div><button onClick={() => { setAdjustTarget(p); setQty('0'); setNote('Manual adjustment'); }} className="mt-3 text-sm font-medium text-accent">Adjust stock</button></div>; })}{!filtered.length && <p className="py-8 text-center text-sm text-muted">No products found.</p>}</div>
          <div className="hidden overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0 md:block">
            <table className="w-full min-w-[680px] text-sm">
              <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">SKU</th><th className="py-2 pr-3">Stock</th><th className="py-2 pr-3">Threshold</th><th className="py-2 pr-3">Status</th><th className="py-2 text-right">Action</th></tr></thead>
              <tbody>
                {filtered.map((p) => {
                  const low = p.stock <= (p.lowStockThreshold || 5);
                  const out = p.stock <= 0;
                  return (
                    <tr key={p._id} className="border-b border-line/60 last:border-0">
                      <td className="py-3 pr-3 font-medium text-ink">{p.name}</td>
                      <td className="py-3 pr-3 text-muted">{p.sku || '-'}</td>
                      <td className={`py-3 pr-3 font-medium ${out ? 'text-red-600' : low ? 'text-amber-600' : 'text-ink'}`}>{p.stock}</td>
                      <td className="py-3 pr-3 text-muted">{p.lowStockThreshold || 5}</td>
                      <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${out ? 'bg-red-50 text-red-700' : low ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{out ? 'Out of stock' : low ? 'Low stock' : 'In stock'}</span></td>
                      <td className="py-3 text-right"><button onClick={() => { setAdjustTarget(p); setQty('0'); setNote('Manual adjustment'); }} className="text-sm font-medium text-muted hover:text-accent">Adjust</button></td>
                    </tr>
                  );
                })}
                {!filtered.length && <tr><td colSpan="6" className="py-8 text-center text-muted">No products found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <p className="font-heading text-2xl text-ink">Recent Stock Transactions</p>
          <div className="mt-4 overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[680px] text-sm">
              <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Qty</th><th className="py-2 pr-3">Before</th><th className="py-2 pr-3">After</th><th className="py-2">Note</th></tr></thead>
              <tbody>
                {(data.transactions || []).map((t) => (
                  <tr key={t._id} className="border-b border-line/60 last:border-0">
                    <td className="py-3 pr-3 text-ink">{t.product?.name || '-'}</td><td className="py-3 pr-3 capitalize text-muted">{t.type}</td><td className={`py-3 pr-3 font-medium ${t.quantity < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{t.quantity > 0 ? `+${t.quantity}` : t.quantity}</td><td className="py-3 pr-3 text-muted">{t.beforeStock}</td><td className="py-3 pr-3 text-muted">{t.afterStock}</td><td className="py-3 text-muted">{t.note || '-'}</td>
                  </tr>
                ))}
                {!data.transactions?.length && <tr><td colSpan="6" className="py-8 text-center text-muted">No transactions yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {adjustTarget && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 p-4" onClick={() => !saving && setAdjustTarget(null)}><div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" onClick={(e)=>e.stopPropagation()}><p className="text-lg font-semibold text-ink">Adjust Stock</p><p className="mt-1 text-sm text-muted">{adjustTarget.name}</p><label className="mt-4 block text-sm text-muted">Quantity change (negative to reduce)</label><input value={qty} onChange={(e)=>setQty(e.target.value)} type="number" className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /><label className="mt-3 block text-sm text-muted">Note</label><input value={note} onChange={(e)=>setNote(e.target.value)} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /><div className="mt-5 flex justify-end gap-2"><button onClick={()=>setAdjustTarget(null)} disabled={saving} className="rounded-lg border border-line px-4 py-2 text-sm text-muted">Cancel</button><button onClick={submitAdjust} disabled={saving} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving?'Saving...':'Adjust'}</button></div></div></div>}
    </AdminPage>
  );
}
