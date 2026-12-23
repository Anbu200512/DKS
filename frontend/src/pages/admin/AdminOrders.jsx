import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Eye, X, Package, MapPin, CreditCard, Truck } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/format';
import AdminPage from '../../components/admin/AdminPage';

const statuses = ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
const statusTone = (s) => {
  if (['Delivered'].includes(s)) return 'bg-emerald-50 text-emerald-700';
  if (['Cancelled', 'Refunded'].includes(s)) return 'bg-red-50 text-red-700';
  if (['Pending', 'Confirmed', 'Processing'].includes(s)) return 'bg-amber-50 text-amber-700';
  return 'bg-sky-50 text-sky-700';
};

export default function AdminOrders() {
  const [items, setItems] = useState([]);
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [qInput, setQInput] = useState(params.get('q') || '');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSaving, setDetailSaving] = useState(false);
  const [detailForm, setDetailForm] = useState({ status: 'Pending', note: '', courier: '', trackingNumber: '', trackingUrl: '' });
  useEffect(() => { const next = params.get('q') || ''; setQ(next); setQInput(next); setMeta(m=>({...m,page:1})); }, [params]);
  useEffect(() => { const t = setTimeout(() => { setQ(qInput); setMeta(m=>({...m,page:1})); }, 300); return () => clearTimeout(t); }, [qInput]);
  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(meta.page), limit: '20', sort });
    if (q.trim()) qs.set('q', q.trim());
    if (status !== 'all') qs.set('status', status);
    api.get(`/admin/orders?${qs}`).then((r) => { setItems(r.data.data.items || []); setMeta(m=>({...m,total:r.data.data.total||0,pages:r.data.data.pages||1,page:r.data.data.page||1})); }).catch(() => toast.error('Failed to load orders')).finally(() => setLoading(false));
  }, [meta.page, sort, q, status]);
  useEffect(() => {
    load();
    const refresh = () => load();
    window.addEventListener('admin:data-refresh', refresh);
    return () => window.removeEventListener('admin:data-refresh', refresh);
  }, [load]);

  const filtered = items;

  const openDetail = async (id) => {
    setSelectedId(id); setDetailLoading(true); setDetail(null);
    try { const r = await api.get(`/admin/orders/${id}`); const o = r.data.data.order; setDetail(o); setDetailForm({ status: o.status || 'Pending', note: '', courier: o.tracking?.courier || '', trackingNumber: o.tracking?.trackingNumber || '', trackingUrl: o.tracking?.url || '' }); }
    catch (e) { toast.error(e.response?.data?.message || 'Failed to load order'); setSelectedId(null); }
    finally { setDetailLoading(false); }
  };
  const update = async (id, nextStatus, extra = {}) => {
    try { await api.patch(`/admin/orders/${id}/status`, { status: nextStatus, ...extra }); toast.success('Order updated'); load(); if (selectedId === id) openDetail(id); }
    catch (e) { toast.error(e.response?.data?.message || 'Update failed'); }
  };
  const saveDetail = async () => {
    if (!detail?._id) return;
    setDetailSaving(true);
    try {
      await api.patch(`/admin/orders/${detail._id}/status`, detailForm);
      toast.success('Order updated'); load(); await openDetail(detail._id);
    } catch (e) { toast.error(e.response?.data?.message || 'Update failed'); }
    finally { setDetailSaving(false); }
  };

  return (
    <AdminPage title="Orders" subtitle="Track orders and update fulfillment statuses.">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="mb-4 grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search order, customer, email..." className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm outline-none focus:border-accent" /></div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setMeta(m=>({...m,page:1})); }} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="all">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          <select value={sort} onChange={(e) => { setSort(e.target.value); setMeta(m=>({...m,page:1})); }} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="total_desc">Total high-low</option><option value="total_asc">Total low-high</option></select>
        </div>
        <div className="space-y-3 md:hidden">{loading && <p className="py-6 text-center text-sm text-muted">Loading...</p>}{!loading && filtered.map((o) => <div key={o._id} className="rounded-xl border border-line p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-medium text-ink">{o.orderNumber}</p><p className="text-xs text-muted">{o.user?.name || o.shippingAddress?.fullName || '-'}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(o.status)}`}>{o.status}</span></div><div className="mt-2 flex items-center justify-between text-sm"><span className="text-muted">{new Date(o.createdAt).toLocaleDateString('en-IN')}</span><span className="font-medium text-ink">{formatINR(o.total)}</span></div><div className="mt-3 flex gap-2"><button onClick={() => openDetail(o._id)} className="flex-1 rounded-lg border border-line px-3 py-2 text-sm text-muted">View</button><select value={o.status} onChange={(e) => update(o._id, e.target.value)} className="flex-1 rounded-lg border border-line px-2 py-2 text-sm outline-none focus:border-accent">{statuses.map((s) => <option key={s}>{s}</option>)}</select></div></div>)}{!loading && !filtered.length && <p className="py-8 text-center text-sm text-muted">No orders found.</p>}</div>
        <div className="hidden overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0 md:block">
          <table className="w-full min-w-[680px] text-sm">
            <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Customer</th><th className="py-2 pr-3">Total</th><th className="py-2 pr-3">Status</th><th className="py-2 text-right">Actions</th></tr></thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o._id} className="border-b border-line/60 last:border-0">
                  <td className="py-3 pr-3"><div className="font-medium text-ink">{o.orderNumber}</div><div className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString('en-IN')}</div></td>
                  <td className="py-3 pr-3"><div className="text-ink">{o.user?.name || o.shippingAddress?.fullName || '-'}</div><div className="text-xs text-muted">{o.user?.email || ''}</div></td>
                  <td className="py-3 pr-3 font-medium text-ink">{formatINR(o.total)}</td>
                  <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(o.status)}`}>{o.status}</span></td>
                  <td className="py-3"><div className="flex justify-end gap-2"><button onClick={() => openDetail(o._id)} className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent"><Eye size={14}/>View</button><select value={o.status} onChange={(e) => update(o._id, e.target.value)} className="rounded-lg border border-line px-2 py-1.5 text-sm outline-none focus:border-accent">{statuses.map((s) => <option key={s}>{s}</option>)}</select></div></td>
                </tr>
              ))}
              {!loading && !filtered.length && <tr><td colSpan="5" className="py-8 text-center text-muted">No orders found.</td></tr>}
              {loading && <tr><td colSpan="5" className="py-8 text-center text-muted">Loading...</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"><p>{meta.total} orders - Page {meta.page}/{meta.pages}</p><div className="flex gap-2"><button disabled={meta.page<=1||loading} onClick={()=>setMeta(m=>({...m,page:m.page-1}))} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50">Prev</button><button disabled={meta.page>=meta.pages||loading} onClick={()=>setMeta(m=>({...m,page:m.page+1}))} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50">Next</button></div></div>
      </div>

      {selectedId && <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
        <div className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4">
            <div><p className="text-lg font-semibold text-ink">{detail?.orderNumber || 'Order details'}</p><p className="text-xs text-muted">{detail?.createdAt ? new Date(detail.createdAt).toLocaleString('en-IN') : ''}</p></div>
            <button onClick={() => { setSelectedId(null); setDetail(null); }} className="rounded-lg p-2 text-muted hover:bg-surface"><X size={18}/></button>
          </div>
          {detailLoading && <div className="p-6 text-sm text-muted">Loading order...</div>}
          {!detailLoading && detail && <div className="space-y-5 p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-muted">Status</p><p className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(detail.status)}`}>{detail.status}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-muted">Payment</p><p className="mt-1 text-sm font-medium text-ink">{detail.paymentStatus || detail.payment?.status || 'Pending'}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-muted">Total</p><p className="mt-1 text-sm font-semibold text-ink">{formatINR(detail.total)}</p></div>
            </div>

            <div className="rounded-xl border border-line p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-ink"><Package size={16} className="text-accent"/>Items</div>
              <div className="space-y-3">{(detail.items||[]).map((it,i)=><div key={i} className="flex items-start justify-between gap-3 border-b border-line/60 pb-3 last:border-0 last:pb-0"><div className="min-w-0 space-y-1.5"><p className="text-sm font-medium text-ink">{it.name}</p><p className="text-xs text-muted">Qty {it.quantity}{(it.sku || it.product?.sku) ? ` | SKU: ${it.sku || it.product?.sku}` : ''}</p>{it.color && <p><span className="inline-flex rounded-md border border-sky-200 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-800">Color selected: {it.color}</span></p>}{it.giftWrap && <p><span className="inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">Gift wrap added - {formatINR(30 * (it.quantity || 1))}</span></p>}{it.message && <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950"><p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">Personalized message</p><p className="mt-1 whitespace-pre-wrap font-medium">{it.message}</p></div>}{!it.message && it.greetingCard && <p><span className="inline-flex rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900">Greeting card included - No message entered</span></p>}</div><p className="shrink-0 text-sm font-medium text-ink">{formatINR((it.price||0)*(it.quantity||1))}</p></div>)}</div>
              <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm"><div className="flex justify-between text-muted"><span>Items subtotal</span><span>{formatINR(Math.max(0, Number(detail.subtotal || 0) - Number(detail.giftWrapFee || 0)))}</span></div>{Number(detail.giftWrapFee||0)>0 && <div className="flex justify-between text-muted"><span>Gift wrap</span><span>{formatINR(detail.giftWrapFee)}</span></div>}<div className="flex justify-between text-muted"><span>Discount</span><span>-{formatINR(detail.discount||0)}</span></div><div className="flex justify-between text-muted"><span>Shipping</span><span>{formatINR(detail.shipping||0)}</span></div><div className="flex justify-between font-semibold text-ink"><span>Total</span><span>{formatINR(detail.total)}</span></div></div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line p-4"><div className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"><MapPin size={16} className="text-accent"/>Customer / Shipping</div><p className="text-sm text-ink">{detail.shippingAddress?.fullName || detail.user?.name || '-'}</p><p className="text-xs text-muted">{detail.user?.email}</p><p className="text-xs text-muted">{detail.shippingAddress?.phone}</p><p className="mt-2 text-xs text-muted">{[detail.shippingAddress?.line1,detail.shippingAddress?.line2,detail.shippingAddress?.city,detail.shippingAddress?.state,detail.shippingAddress?.pincode].filter(Boolean).join(', ')}</p></div>
              <div className="rounded-xl border border-line p-4"><div className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"><CreditCard size={16} className="text-accent"/>Payment</div><p className="text-sm text-ink">{detail.payment?.method || detail.payment?.provider || 'N/A'}</p><p className="text-xs text-muted">Status: {detail.paymentStatus || detail.payment?.status || 'Pending'}</p>{detail.payment?.transactionId && <p className="text-xs text-muted">Txn: {detail.payment.transactionId}</p>}{detail.couponCode && <p className="text-xs text-muted">Coupon: {detail.couponCode}</p>}</div>
            </div>

            <div className="rounded-xl border border-line p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-ink"><Truck size={16} className="text-accent"/>Update Status / Tracking</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select value={detailForm.status} onChange={(e)=>setDetailForm(f=>({...f,status:e.target.value}))} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent sm:col-span-2">{statuses.map(s=><option key={s}>{s}</option>)}</select>
                <input value={detailForm.courier} onChange={(e)=>setDetailForm(f=>({...f,courier:e.target.value}))} placeholder="Courier" className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
                <input value={detailForm.trackingNumber} onChange={(e)=>setDetailForm(f=>({...f,trackingNumber:e.target.value}))} placeholder="Tracking number" className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
                <input value={detailForm.trackingUrl} onChange={(e)=>setDetailForm(f=>({...f,trackingUrl:e.target.value}))} placeholder="Tracking URL" className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent sm:col-span-2" />
                <textarea value={detailForm.note} onChange={(e)=>setDetailForm(f=>({...f,note:e.target.value}))} placeholder="Status note (optional)" rows={2} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent sm:col-span-2" />
              </div>
              <div className="mt-3 flex flex-wrap gap-2"><button disabled={detailSaving} onClick={saveDetail} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{detailSaving?'Saving...':'Save Update'}</button></div>
            </div>

            <div className="rounded-xl border border-line p-4">
              <p className="mb-3 text-sm font-medium text-ink">Status Timeline</p>
              <div className="space-y-3">{[...(detail.statusHistory||[])].reverse().map((h,i)=><div key={i} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent"/><div><p className="font-medium text-ink">{h.status}</p>{h.note && <p className="text-xs text-muted">{h.note}</p>}<p className="text-xs text-muted">{h.at ? new Date(h.at).toLocaleString('en-IN') : ''}</p></div></div>)}
              {!detail.statusHistory?.length && <p className="text-sm text-muted">No status history.</p>}</div>
            </div>
          </div>}
        </div>
      </div>}
    </AdminPage>
  );
}
